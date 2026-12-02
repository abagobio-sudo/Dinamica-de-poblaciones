import { catalog, type Animal } from '../index.ts'

export const MAX_MODELS = 12

export function symbolicCount(group: Animal, biomass: number) {
  return biomass <= 0 ? 0 : Math.min(MAX_MODELS, Math.ceil(6 * biomass / catalog[group].initial))
}
