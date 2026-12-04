import { catalog, detritus } from '../index.ts'

export { symbolicCount } from '../data/units.ts'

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
