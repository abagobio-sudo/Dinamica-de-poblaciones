import { area, catalog, detritus, type Animal } from '../index.ts'

export const MAX_MODELS = 12

// Visual calibration at D02's initial biomass. These coefficients belong only to the view.
const animalScales = {
  C: { models: 8, exponent: 1.15 }, R: { models: 10, exponent: 1.38 },
  Z: { models: 4, exponent: 1.12 }, L: { models: 3, exponent: 1.6 },
  X: { models: 2, exponent: 1.7 },
} satisfies Record<Animal, { models: number; exponent: number }>

export function symbolicCount(group: Animal, biomass: number) {
  const scale = animalScales[group]
  const relative = biomass / catalog[group].initial
  return biomass <= 0 ? 0 : Math.min(MAX_MODELS, Math.max(1, Math.round(scale.models * relative ** scale.exponent)))
}

export function coverFor(biomass: number) {
  return Math.min(1, biomass / catalog.P.initial * .63)
}

export function acornCount(biomass: number) {
  return biomass > 0 ? Math.min(16, Math.ceil(8 * biomass / catalog.E.initial)) : 0
}

export function fungiCount(biomass: number) {
  return biomass > 0 ? Math.min(12, Math.ceil(5 * Math.sqrt(biomass / catalog.D.initial))) : 0
}

export function detritusExtent(biomass: number) {
  return Math.min(1.42, .94 * Math.cbrt(biomass / detritus.initial))
}

/** Figures near an edited population show individual changes. The wider landscape uses grouped figures. */
export function visibleAnimals(group: Animal, biomass: number, delta = 0) {
  if (!delta || biomass <= 0) return symbolicCount(group, biomass)
  const initial = catalog[group].initial + delta * catalog[group].mass / area
  const figuresAtStart = Math.max(1, Math.min(MAX_MODELS, symbolicCount(group, catalog[group].initial) + delta))
  return Math.max(1, Math.min(MAX_MODELS, Math.round(figuresAtStart * (biomass / initial) ** animalScales[group].exponent)))
}
