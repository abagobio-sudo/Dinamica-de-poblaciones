/** Inputs to the renderer. The hydrology index is optional until F04b is connected. */
export interface SceneEnvironment {
  readonly temperatureC?: number
  readonly precipitationMm?: number
  readonly waterAvailability?: number
  readonly herbaceousBiomass: number
  readonly acornBiomass: number
}

export const WORLD_SCALE = 1.38

export function waterHeight(index?: number) {
  if (index === undefined) return .19
  if (!Number.isFinite(index) || index < 0 || index > 1) throw new RangeError('W debe estar entre 0 y 1.')
  return .025 + index * .20625
}
