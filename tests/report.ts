import { initialBiomass, simulate, states } from '../src/index.ts'
import pilot from './pilot-reference.json' with { type: 'json' }
import { focalGroup, scenarios } from './scenarios.ts'

const base = initialBiomass()
const reference = simulate()
const drift = Object.fromEntries(states.map(id => [
  id, Math.max(...reference.map(({ biomass }) => Math.abs(biomass[id] - base[id]) / base[id])),
]))
const kinds = Object.keys(scenarios) as (keyof typeof scenarios)[]
const convergence = Object.fromEntries((['reference', ...kinds] as const).map(kind => {
  const event = kind === 'reference' ? undefined : scenarios[kind]
  const full = simulate(event)
  const half = simulate(event, 0.005)
  return [kind, Math.max(...full.flatMap(({ month, biomass }) => states.map(id => {
    const target = half[month].biomass[id]
    return Math.abs(biomass[id] - target) / Math.max(base[id] * 1e-6, Math.abs(target))
  })))]
}))
const comparison = Object.fromEntries(kinds.map(kind => {
  const { biomass } = simulate(scenarios[kind])[36]
  return [kind, {
    focal: focalGroup[kind],
    states: Object.fromEntries(states.map(id => {
      const expected = pilot.ratios[kind][id]
      const actual = biomass[id] / reference[36].biomass[id]
      return [id, { python: expected, typescript: actual, relativeDifference: Math.abs(actual - expected) / Math.abs(expected) }]
    })),
  }]
}))
console.log(JSON.stringify({ drift, convergence, comparison }, null, 2))
