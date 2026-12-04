import * as T from 'three'
import { mesh } from './models.ts'

export const pond = { x: -7.9, z: 6.05, rx: 5.65, rz: 3.65, level: .19 }

export function shore(x: number, z: number) {
  const dx = (x - pond.x) / pond.rx
  const dz = (z - pond.z) / pond.rz
  const angle = Math.atan2(dz, dx)
  return Math.hypot(dx, dz) / (1 + .11 * Math.sin(3 * angle) + .065 * Math.cos(5 * angle))
}

export function dryPoint(x: number, z: number): [number, number] {
  const limit = 1.16
  const position = shore(x, z)
  if (position >= limit || position === 0) return position === 0 ? [x + 7, z] : [x, z]
  return [pond.x + (x - pond.x) * limit / position, pond.z + (z - pond.z) * limit / position]
}

const trunk = new T.CylinderGeometry(.56, 1, 1, 6)
const foliage = new T.IcosahedronGeometry(1, 0)
const cone = new T.ConeGeometry(1, 1, 7)

export function stand(group: T.Group, kind: 'pine' | 'strawberry' | 'cypress', yaw: number) {
  if (kind === 'pine') {
    mesh(group, 0x7b5842, 0, 1.66, 0, .20, 3.32, .16, trunk).rotation.z = .07
    mesh(group, 0x315e4b, -.44, 3.06, 0, 1.27, .7, 1.11, foliage)
    mesh(group, 0x4d815a, .53, 3.31, .06, 1.41, .83, 1.33, foliage)
    mesh(group, 0x638d5a, -.28, 3.53, -.15, 1.22, .76, 1.12, foliage)
  } else if (kind === 'cypress') {
    mesh(group, 0x68523e, 0, .8, 0, .14, 1.62, .13, trunk)
    mesh(group, 0x3f7155, 0, 1.7, 0, .63, 2.5, .61, cone)
    mesh(group, 0x598962, .04, 2.38, -.03, .44, 1.85, .44, cone)
  } else {
    mesh(group, 0x8e5e49, 0, .65, 0, .14, 1.28, .12, trunk)
    for (const [x, y, z] of [[-.58,1.31,0],[.45,1.5,.14],[.04,1.92,-.13]]) {
      mesh(group, y > 1.5 ? 0x68894c : 0x476f43, x, y, z, .77, .72, .68, foliage)
      mesh(group, 0xb96348, x + .24, y + .02, z + .44, .105,.1,.095, foliage)
    }
  }
  group.rotation.y = yaw
}
