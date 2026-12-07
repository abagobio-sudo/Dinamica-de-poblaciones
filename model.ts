import { referenceUnits, unitBiomass } from '../data/units.ts'
import {
  animals, area, catalog, detritus, groups, links, producers, states, unassimilated,
  type Animal, type LinkId, type Producer, type StateId,
} from '../data/catalog.ts'

export type Biomass = Readonly<Record<StateId, number>>
export type Experiment = Readonly<
  | { kind: 'abundance'; group: Animal; factor: number }
  | { kind: 'mortality'; group: Animal; extra: number }
  | { kind: 'resources'; group: Producer; factor: number }
  | { kind: 'predation'; link: LinkId; factor: number }
>
type RateEvent = Exclude<Experiment, { kind: 'abundance' }>
type Step = 0.01 | 0.005

export function initialBiomass(): Biomass {
  const values = Object.fromEntries(groups.map(group => [group, catalog[group].initial]))
  return { ...values, T: detritus.initial } as Biomass
}

export function estimateCensus(biomass: Biomass): Readonly<Record<Animal, number>> {
  return Object.fromEntries(animals.map(group => [group, area * biomass[group] / catalog[group].mass])) as Record<Animal, number>
}

export function validateExperiment(event: Experiment): void {
  if (event.kind === 'mortality') {
    if (animals.includes(event.group) && Number.isFinite(event.extra) && event.extra >= 0 && event.extra <= 0.15) return
  } else if (Number.isFinite(event.factor) && event.factor >= 0.5 && event.factor <= 1.5) {
    if (event.kind === 'abundance' && animals.includes(event.group)) return
    if (event.kind === 'resources' && producers.includes(event.group)) return
    if (event.kind === 'predation' && links.some(link => link.id === event.link)) return
  }
  throw new RangeError('Experimento fuera del dominio didáctico de D04.')
}

function assertBiomass(biomass: Biomass): void {
  for (const id of states) {
    if (!Number.isFinite(biomass[id]) || biomass[id] < 0) {
      throw new RangeError(`Biomasa negativa o no finita en ${id}: ${biomass[id]}`)
    }
  }
}

const diets = {
  C: ['P'], R: ['E'], Z: ['C', 'R'], L: ['R'], X: ['C'], D: ['T'],
} as const

export function derivative(biomass: Biomass, active?: RateEvent, water = .8): Biomass {
  if(!Number.isFinite(water)||water<0||water>1)throw new RangeError("W inválido")
  assertBiomass(biomass)
  const change = { T: -detritus.decay * biomass.T } as Record<StateId, number>
  for (const group of groups) {
    const extra = active?.kind === 'mortality' && active.group === group ? active.extra : 0
    const loss = (catalog[group].mortality + extra) * biomass[group]
    change[group] = -loss
    change.T += loss
  }
  for (const group of producers) {
    const { r, K } = catalog[group]
    const capacityFactor = group === 'P' ? .15 + .85 * (water / .8) : .35 + .65 * (water / .8)
    const capacity = K * capacityFactor * (active?.kind === 'resources' && active.group === group ? active.factor : 1)
    change[group] += r * biomass[group] * (1 - biomass[group] / capacity)
  }
  for (const { id, resource, consumer, a, e } of links) {
    const factor = active?.kind === 'predation' && active.link === id ? active.factor : 1
    let denominator: number = catalog[consumer].H
    for (const food of diets[consumer]) denominator += biomass[food]
    const flow = (a * factor) * biomass[consumer] * biomass[resource] / denominator
    change[resource] -= flow
    change[consumer] += e * flow
    change.T += unassimilated * flow
  }
  return change
}

export function offset(base: Biomass, slope: Biomass, delta: number): Biomass {
  const next = { ...base }
  for (const id of states) next[id] += delta * slope[id]
  return next
}

export function rk4Step(base: Biomass, h: Step, active?: RateEvent): Biomass {
  const k1 = derivative(base, active)
  const k2 = derivative(offset(base, k1, h / 2), active)
  const k3 = derivative(offset(base, k2, h / 2), active)
  const k4 = derivative(offset(base, k3, h), active)
  const next = { ...base }
  for (const id of states) next[id] += h / 6 * (k1[id] + 2 * k2[id] + 2 * k3[id] + k4[id])
  assertBiomass(next)
  return next
}

export interface MonthlySample {
  readonly climate?: { water:number; temperature:number; rain:number }
  readonly month: number
  readonly biomass: Biomass
  readonly census: ReturnType<typeof estimateCensus>
}

export function simulate(event?: Experiment, step: Step = 0.01): readonly MonthlySample[] {
  if (step !== 0.01 && step !== 0.005) throw new RangeError('Paso RK4 inválido.')
  if (event) validateExperiment(event)
  const initial = { ...initialBiomass() }
  if (event?.kind === 'abundance') initial[event.group] *= event.factor
  return integrate(initial, step, event)
}

export function simulateAnimals(deltas: Readonly<Record<Animal, number>>) {
  const initial = { ...initialBiomass() }
  for (const id of animals) {
    const delta = deltas[id]
    if (!Number.isSafeInteger(delta)) throw new RangeError("El cambio debe ser un número entero de individuos.")
    const factor = 1 + delta * catalog[id].mass / (area * initial[id])
    validateExperiment({ kind: "abundance", group: id, factor })
    initial[id] *= factor
  }
  return integrate(initial, 0.01)
}

export function simulateUnits(units: Readonly<Record<Animal, number>>, step: Step = .01) {
  if (step !== .01 && step !== .005) throw new RangeError('Paso RK4 inválido.')
  const initial = { ...initialBiomass() }
  for (const id of animals) {
    if (!Number.isFinite(units[id]) || units[id] < 0 || units[id] > 2 * referenceUnits[id])
      throw new RangeError('La abundancia inicial debe estar entre 0 y 200 %.')
    initial[id] = units[id] * unitBiomass(id)
  }
  return integrate(initial, step)
}

function integrate(initial: Biomass, step: Step, event?: Experiment): readonly MonthlySample[] {
  let biomass: Biomass = initial
  const samples: MonthlySample[] = [{ month: 0, biomass, census: estimateCensus(biomass) }]
  const stepsPerMonth = 1 / step

  for (let month = 0; month < 36; month++) {
    // All four stages use the same regime, including the endpoint limit at month 6 or 12.
    const active = event?.kind !== 'abundance' && month >= 6 && month < 12 ? event : undefined
    for (let index = 0; index < stepsPerMonth; index++) biomass = rk4Step(biomass, step, active)
    samples.push({ month: month + 1, biomass, census: estimateCensus(biomass) })
  }
  return samples
}
