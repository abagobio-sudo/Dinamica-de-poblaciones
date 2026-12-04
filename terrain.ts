import type { Animal } from '../index.ts'
import { shore } from './biome.ts'

export const LAND_WIDTH = 104
export const LAND_DEPTH = 94

export function trail(x: number) {
  return -.9 + Math.sin(x * .19) * 2.35 + .045 * x
}

export function relief(x: number, z: number) {
  const shoulder = 1.23 * Math.exp(-((x + 8) ** 2 / 42 + (z + 6) ** 2 / 33))
  const knoll = 1.06 * Math.exp(-((x - 9) ** 2 / 27 + (z - 4) ** 2 / 40))
  const hollow = .33 * Math.exp(-((x + 1) ** 2 / 30 + (z - 6) ** 2 / 24))
  const ridge = (cx: number, cz: number, width: number, depth: number, height: number) =>
    height * Math.exp(-((x - cx) ** 2 / width + (z - cz) ** 2 / depth))
  const slopes = ridge(-24, -23, 218, 112, 5.4) + ridge(20, -23, 159, 134, 5.1)
    + ridge(-24, 13, 135, 120, 2.4) + ridge(25, 16, 113, 127, 3.2)
  const mountains = ridge(-31, -42, 250, 58, 12) + ridge(-9, -38, 104, 77, 9.5)
    + ridge(11, -43, 123, 108, 13.4) + ridge(30, -37, 135, 81, 10.1)
  const upland = Math.max(.05, .49 + shoulder + knoll - hollow + slopes + mountains + .26 * Math.sin(x * .38 + z * .23))
  const bank = Math.max(0, Math.min(1, (shore(x, z) - .76) / .56))
  const eased = bank * bank * (3 - 2 * bank)
  return .026 + (upland - .026) * eased
}

export const groves = [
  [-12.7,-8,1.05], [-9.9,-9.6,.86], [-8.8,-5.7,1.18], [-12.2,-4.1,.71],
  [-4.6,-10.7,.74], [6.8,-8.6,1.03], [10.55,-6.7,.93],
  [13.6,-1.7,.76], [11.4,6.6,1.2], [7.6,10.2,.92], [-12.1,7.8,1],
] as const

// Every entry is a separate resting point. Prefixes retain a spread at low counts.
export const sites = {
  C: [[-6,5], [2,6.2], [-16,-3], [-3,-5], [16,-7], [-12,13], [5.4,3.8], [5,15], [9,-2], [-11,2], [-4,1], [1,-7]],
  R: [[-11,-5.7], [-15,-10], [11,-13], [-15,8.1], [9.8,7.1], [-5,-9], [19,-.4], [6.2,14.1], [-21,4.4], [13.2,-5.5], [-8.2,2.4], [12,3]],
  Z: [[3.5,4.4], [-17,10.3], [17,1.3], [-5,-11], [5.4,-5.1], [1.1,9.4], [-11,2.8], [11.2,3.4], [-4.9,8.1], [.8,-1], [-5.7,-2.8], [10.1,-3]],
  X: [[1.8,-6.1], [19.8,5.1], [-16,-12.3], [18.4,-9.1], [-5.7,-7.1], [6.3,7.3], [-13.1,-1.7], [5,-9.7], [12.6,6.8], [-11,-9.9], [-8,10.7], [1.9,-9.5]],
  L: [[5.3,-8.25], [-16.4,-12.1], [15,10.4], [-10.7,7.1], [9.2,-6.2], [-7.6,-5.7], [6.1,10], [-10.3,-3.6], [12.2,-1.4], [-3.2,-10.5], [-8.6,-9.7], [10.9,10.8]],
} satisfies Record<Animal, [number, number][]>
