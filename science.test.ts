import { expect, test } from 'vitest'
import {
  animals, catalog, derivative, estimateCensus, groups, initialBiomass, links, producers, rk4Step,
  simulate, states, units, unassimilated, type Experiment,
} from '../src/index.ts'
import { focalGroup, scenarios } from './scenarios.ts'
import pilot from './pilot-reference.json'

const experiments = Object.values(scenarios)
const relative = (value: number, comparator: number, floor = 0) =>
  Math.abs(value - comparator) / Math.max(floor, Math.abs(comparator))

test('SCI01 · catálogo, red, unidades y censos', () => {
  expect(groups).toEqual(['P', 'E', 'C', 'R', 'Z', 'L', 'X', 'D'])
  expect(states).toEqual(['P', 'E', 'C', 'R', 'Z', 'L', 'X', 'D', 'T'])
  expect(links.map(({ resource, consumer, a, e }) => [resource, consumer, a, e])).toEqual([
    ['P', 'C', 0.6, 0.20], ['E', 'R', 0.9375, 0.18], ['C', 'Z', 0.304, 0.25],
    ['R', 'Z', 0.57, 0.25], ['R', 'L', 0.3, 0.25], ['C', 'X', 0.24, 0.25], ['T', 'D', 0.375, 0.20],
  ])
  expect(links.every(link => link.e + unassimilated <= 1)).toBe(true)
  expect(units).toMatchObject({ biomass: 'kg/km²', rate: 'mes⁻¹', time: 'mes', mass: 'kg/ind.' })
  expect(estimateCensus(initialBiomass())).toEqual({
    C: 3000 / 0.45, R: 100000, Z: 25, L: 100, X: 25 / 3,
  })
})

test('SCI02 · referencia positiva y estacionaria dentro de 0,1 %', () => {
  const reference = simulate()
  expect(reference.map(sample => sample.month)).toEqual(Array.from({ length: 37 }, (_, i) => i))
  for (const sample of reference) for (const id of states) {
    expect(Number.isFinite(sample.biomass[id]) && sample.biomass[id] > 0).toBe(true)
    expect(relative(sample.biomass[id], reference[0].biomass[id])).toBeLessThanOrEqual(0.001)
  }
})

test('SCI03 · convergencia mensual con mitad de paso', () => {
  const base = initialBiomass()
  for (const event of [undefined, ...experiments]) {
    const full = simulate(event)
    const half = simulate(event, 0.005)
    for (const { month, biomass } of full) for (const id of states) {
      expect(relative(biomass[id], half[month].biomass[id], base[id] * 1e-6)).toBeLessThanOrEqual(0.01)
    }
  }
})

test('SCI04 · cocientes de los cinco casos contra SciPy sin redondear', () => {
  const reference = simulate()[36].biomass
  for (const kind of Object.keys(scenarios) as (keyof typeof scenarios)[]) {
    const experiment = simulate(scenarios[kind])[36].biomass
    const focal = focalGroup[kind]
    expect(relative(experiment[focal] / reference[focal], pilot.ratios[kind][focal])).toBeLessThanOrEqual(0.01)
    for (const id of states) {
      expect(relative(experiment[id] / reference[id], pilot.ratios[kind][id])).toBeLessThanOrEqual(0.01)
    }
  }
})

test('SCI05 · dominio didáctico, estados válidos y eventos en meses exactos', () => {
  const controls: Experiment[] = []
  for (const factor of [0.5, 0.75, 1, 1.25, 1.5]) {
    controls.push(...animals.map(group => ({ kind: 'abundance', group, factor } as const)))
    controls.push(...producers.map(group => ({ kind: 'resources', group, factor } as const)))
    controls.push(...links.map(({ id: link }) => ({ kind: 'predation', link, factor } as const)))
  }
  for (const extra of [0, 0.0375, 0.075, 0.1125, 0.15]) {
    controls.push(...animals.map(group => ({ kind: 'mortality', group, extra } as const)))
  }
  for (const event of controls) for (const sample of simulate(event)) for (const id of states) {
    expect(Number.isFinite(sample.biomass[id]) && sample.biomass[id] >= 0).toBe(true)
  }
  const reference = simulate()
  for (const event of experiments) {
    const series = simulate(event)
    if (event.kind === 'abundance') {
      expect(series[0].biomass[event.group]).toBe(reference[0].biomass[event.group] * event.factor)
      continue
    }
    expect(series.slice(0, 7)).toEqual(reference.slice(0, 7))
    let state = series[6].biomass
    for (let i = 0; i < 600; i++) state = rk4Step(state, 0.01, event)
    expect(series[12].biomass).toEqual(state)
    for (let i = 0; i < 100; i++) state = rk4Step(state, 0.01)
    expect(series[13].biomass).toEqual(state)
  }
  for (const factor of [0.49, 1.51, NaN, Infinity]) {
    expect(() => simulate({ kind: 'abundance', group: 'C', factor })).toThrow(RangeError)
    expect(() => simulate({ kind: 'resources', group: 'P', factor })).toThrow(RangeError)
    expect(() => simulate({ kind: 'predation', link: 'C-Z', factor })).toThrow(RangeError)
  }
  for (const extra of [-0.01, 0.16, NaN, Infinity]) {
    expect(() => simulate({ kind: 'mortality', group: 'C', extra })).toThrow(RangeError)
  }
  expect(() => derivative({ ...initialBiomass(), C: -1 })).toThrow(RangeError)
  expect(() => derivative({ ...initialBiomass(), C: NaN })).toThrow(RangeError)
}, 30000)

test('SCI06 · igualdad exacta al repetir y referencia independiente', () => {
  const reference = simulate()
  for (const event of experiments) expect(simulate(event)).toEqual(simulate({ ...event }))
  expect(simulate()).toEqual(reference)
})

test('SCI07 · flujos tróficos, mortalidad, detrito y animal ausente', () => {
  const zero = { P: 0, E: 0, C: 0, R: 0, Z: 0, L: 0, X: 0, D: 0, T: 0 }
  const base = { ...zero, C: 30, R: 8, Z: 0.5 }
  const change = derivative(base)
  expect(change.C).toBeCloseTo(-catalog.C.mortality * 30 - 0.08, 12)
  expect(change.R).toBeCloseTo(-catalog.R.mortality * 8 - 0.04, 12)
  expect(change.Z).toBeCloseTo(0.25 * (0.08 + 0.04) - catalog.Z.mortality * 0.5, 12)
  expect(change.T).toBeCloseTo(0.076 * 30 + 0.10375 * 8 + 0.06 * 0.5 + 0.45 * 0.12, 12)
  const detritusOnly = derivative({ ...zero, T: 1000, D: 100 })
  expect(detritusOnly.D).toBeCloseTo(25 * 0.2 - 5, 12)
  expect(detritusOnly.T).toBeCloseTo(5 + (0.45 - 1) * 25 - 0.362143 * 1000, 12)
  for (const animal of animals) {
    const absent = { ...initialBiomass(), [animal]: 0 }
    expect(derivative(absent)[animal] === 0).toBe(true)
    expect(rk4Step(absent, 0.01)[animal]).toBe(0)
  }
})
