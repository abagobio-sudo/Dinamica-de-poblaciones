import { catalog, type Animal } from './catalog.ts'

export const referenceUnits = { C: 8, R: 10, Z: 4, L: 4, X: 2 } as const
export function unitBiomass(id: Animal) { return catalog[id].initial / referenceUnits[id] }
export function symbolicCount(id: Animal, biomass: number) { return Math.round(biomass / unitBiomass(id)) }
