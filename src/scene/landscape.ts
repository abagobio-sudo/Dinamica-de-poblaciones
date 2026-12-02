import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { acorn, mesh, oak, rock, tuft } from './models.ts'

export const groves = [[-10,-5], [-7,-9], [4,-10], [10,-6], [-12,3], [12,2], [-10,9], [10,8]] as const

export function randomGenerator(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

export function batch(group: T.Group) {
  const gathered = new Map<T.Material, T.BufferGeometry[]>()
  group.updateMatrixWorld(true)
  group.traverse(object => {
    if (!(object instanceof T.Mesh)) return
    const geometry = object.geometry.index ? object.geometry.toNonIndexed() : object.geometry.clone()
    geometry.applyMatrix4(object.matrixWorld)
    const list = gathered.get(object.material) ?? []
    list.push(geometry)
    gathered.set(object.material, list)
  })
  const result = new T.Group()
  for (const [material, list] of gathered) {
    const geometry = mergeGeometries(list)
    for (const piece of list) piece.dispose()
    if (geometry) result.add(new T.Mesh(geometry, material))
  }
  return result
}

export function landscape(scene: T.Scene) {
  const rng = randomGenerator(395819)
  const ground = new T.PlaneGeometry(33, 27, 38, 32)
  ground.rotateX(-Math.PI / 2)
  const surface = ground.toNonIndexed()
  ground.dispose()
  const color = new T.Color()
  const position = surface.getAttribute('position')
  const colors: number[] = []
  for (let i = 0; i < position.count; i += 3) {
    const x = position.getX(i)
    const z = position.getZ(i)
    const path = Math.abs(z - (Math.sin(x * .24) * 2.45 + .6)) < 1.15
    color.setHex(path ? 0xb69b6b : 0x87935b)
    color.multiplyScalar(.83 + rng() * .28 + Math.sin(x * .35 + z * .5) * .055)
    for (let j = 0; j < 3; j++) colors.push(color.r, color.g, color.b)
  }
  surface.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  scene.add(new T.Mesh(surface, new T.MeshStandardMaterial({ vertexColors: true, flatShading: true })))
  const base = new T.Mesh(new T.BoxGeometry(33, .85, 27), new T.MeshStandardMaterial({ color: 0x826b4c }))
  base.position.y = -.43
  scene.add(base)

  const decor = new T.Group()
  const shadow = new T.CircleGeometry(1, 16)
  shadow.rotateX(-Math.PI / 2)
  for (const [x, z] of groves) {
    oak(decor, x, z, .85 + rng() * .48)
    mesh(decor, 0x666d42, x + .8, .019, z + .3, 1.85, 1, 1.45, shadow)
  }
  for (let i = 0; i < 29; i++) {
    const x = (rng() - .5) * 31
    const z = (rng() - .5) * 25
    rock(decor, x, z, .17 + rng() * .58, i % 2 ? 0xa39d86 : 0x88816a)
  }
  for (const [x,z,r] of [[-13,6,3], [13,-9,4], [-13,-9,2.4], [14,9,2.7]]) {
    for (let i = 0; i < 9; i++) {
      mesh(decor, i % 2 ? 0xa19257 : 0x687d4d, x + (rng() - .5) * r, .23, z + (rng() - .5) * r, .75,.43,.63)
    }
  }
  scene.add(batch(decor))

  const grasses: T.Group[] = []
  for (let i = 0; i < 38; i++) {
    const patch = new T.Group()
    const x = (rng() - .5) * 29
    let z = (rng() - .5) * 22
    const path = Math.sin(x * .24) * 2.45 + .6
    if (Math.abs(z - path) < 1.4) z += 2.8
    for (let j = 0; j < 4; j++) tuft(patch, x + rng() - .5, z + rng() - .5, .47 + rng() * .83,
      [0x587542, 0x8e9a4f, 0x586938][i % 3])
    const cluster = batch(patch)
    cluster.userData.group = 'P'
    grasses.push(cluster)
    scene.add(cluster)
  }

  const acorns: T.Group[] = []
  const fungi: T.Group[] = []
  const litter: T.Group[] = []
  for (let i = 0; i < 12; i++) {
    const a = new T.Group()
    const [x, z] = groves[i % groves.length]
    acorn(a, x + .9 + rng() * .9, .18, z + rng() * 1.25, 1.4)
    a.userData.group = 'E'
    acorns.push(a)
    scene.add(a)
    const d = new T.Group()
    const pos = (i - 5.5) * .43
    const depth = 8.5 + rng() * 1.4
    mesh(d, 0xd0b27a, pos, .24, depth, .072, .25, .067)
    mesh(d, i % 2 ? 0xa7613e : 0xd4a15b, pos, .44, depth, .19, .11, .18)
    mesh(d, 0x756842, pos + .13, .09, depth + .25, .10,.08,.08)
    d.userData.group = 'D'
    fungi.push(d)
    scene.add(d)
    const t = new T.Group()
    mesh(t, i % 2 ? 0xa4783f : 0x795133, pos + 4.7, .07, depth - .1, .22,.072,.15)
    t.userData.group = 'T'
    litter.push(t)
    scene.add(t)
  }
  return { grasses, acorns, fungi, litter }
}
