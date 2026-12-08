/** Inputs to the renderer. The hydrology index is optional for historical F05a samples. */
export interface SceneEnvironment {
  readonly temperatureC?: number
  readonly rainRatio?: number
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

export function skyFor(rain:number,temperature:number){
 const wet=Math.max(0,rain-1),heat=Math.max(0,(temperature-20)/20)
 return {clouds:rain<.25?0:Math.round(rain*2+wet*3),light:1.77-.54*wet,wet,heat}
}
