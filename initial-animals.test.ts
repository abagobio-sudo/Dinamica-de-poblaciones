import { expect, test } from 'vitest'
import { animals, area, catalog, simulate, simulateAnimals } from '../src/index.ts'

const zero = { C: 0, R: 0, Z: 0, L: 0, X: 0 }

test('La edición de cinco censos aplica la masa individual y conserva la referencia', () => {
  const reference = simulate()
  const edits = { C: -6, R: 2, Z: 1, L: -1, X: 4 }
  const changed = simulateAnimals(edits)
  expect(changed).toHaveLength(37)
  for (const id of animals) {
    expect(changed[0].biomass[id]).toBeCloseTo(reference[0].biomass[id] + edits[id] * catalog[id].mass / area, 12)
    expect(changed[0].census[id]).toBeCloseTo(reference[0].census[id] + edits[id], 8)
  }
  expect(changed[36].biomass.P).not.toEqual(reference[36].biomass.P)
  expect(simulateAnimals(zero)).toEqual(reference)
})

test('Un ajuste básico único reproduce el experimento avanzado equivalente', () => {
  expect(simulateAnimals({ ...zero, Z: 1 })).toEqual(simulate({ kind: 'abundance', group: 'Z', factor: 1.04 }))
  for (const n of [-5, 5, 1.5, NaN]) expect(() => simulateAnimals({ ...zero, X: n })).toThrow(RangeError)
})
