import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { acorn, mesh, oak, rock, tuft } from './models.ts'
import { groves, relief, trail } from './terrain.ts'

export function randomGenerator(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

// Bake local transforms and material colors once. The result can be instanced.
export function bake(group: T.Group) {
  const pieces: T.BufferGeometry[] = []
  group.updateMatrixWorld(true)
  group.traverse(object => {
    if (!(object instanceof T.Mesh)) return
    const geometry = object.geometry.index ? object.geometry.toNonIndexed() : object.geometry.clone()
    geometry.applyMatrix4(object.matrixWorld)
    const { r, g, b } = (object.material as T.MeshStandardMaterial).color
    const colors = new Float32Array(geometry.getAttribute('position').count * 3)
    for (let i = 0; i < colors.length; i += 3) colors.set([r, g, b], i)
    geometry.setAttribute('color', new T.BufferAttribute(colors, 3))
    pieces.push(geometry)
  })
  const geometry = mergeGeometries(pieces)
  for (const piece of pieces) piece.dispose()
  if (!geometry) throw new Error('No se pudo combinar la geometría de la escena.')
  return geometry
}

export function landscape(scene: T.Scene, palette: T.Material) {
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
    const path = Math.abs(z - trail(x)) < .63 + .23 * Math.cos(x * .35)
    color.setHex(path ? 0xb99e74 : 0x879458)
    color.multiplyScalar(.90 + rng() * .16 + Math.sin(x * .27 + z * .5) * .075)
    for (let j = 0; j < 3; j++) {
      const index = i + j
      position.setY(index, relief(position.getX(index), position.getZ(index)))
      colors.push(color.r, color.g, color.b)
    }
  }
  surface.computeVertexNormals()
  surface.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  scene.add(new T.Mesh(surface, palette))
  const base = new T.Mesh(new T.BoxGeometry(33, .85, 27), new T.MeshStandardMaterial({ color: 0x806747 }))
  base.position.y = -.43
  scene.add(base)

  const decor = new T.Group()
  for (const [x, z, scale] of groves) {
    const stand = new T.Group()
    oak(stand, 0, 0, scale)
    stand.position.set(x, relief(x, z), z)
    stand.rotation.y = rng() * 6.28
    decor.add(stand)
  }
  for (let i = 0; i < 32; i++) {
    const x = (rng() - .5) * 31
    const z = (rng() - .5) * 25
    if (Math.abs(z - trail(x)) < .8) continue
    const stand = new T.Group()
    rock(stand, 0, 0, .16 + rng() * .57, i % 2 ? 0xaa9e85 : 0x908571)
    stand.position.set(x, relief(x, z), z)
    decor.add(stand)
  }
  for (const [x,z,r] of [[-13,6,3], [13,-9,4], [-13,-9,2.4], [14,9,2.7]]) {
    for (let i = 0; i < 7; i++) {
      const a = x + (rng() - .5) * r
      const b = z + (rng() - .5) * r
      mesh(decor, i % 2 ? 0xa19257 : 0x687d4d, a, relief(a, b) + .23, b, .75,.43,.63)
    }
  }
  scene.add(new T.Mesh(bake(decor), palette))

  const grasses: T.Mesh[] = []
  for (let i = 0; i < 38; i++) {
    const patch = new T.Group()
    const x = (rng() - .5) * 29
    let z = (rng() - .5) * 22
    if (Math.abs(z - trail(x)) < 1.65) z += 2.45
    for (let j = 0; j < 5; j++) tuft(patch, (rng() - .5) * 1.8, (rng() - .5) * 1.5, .52 + rng() * 1.0,
      [0x587542, 0x939c54, 0x647942][i % 3])
    const cluster = new T.Mesh(bake(patch), palette)
    cluster.position.set(x, relief(x, z), z)
    cluster.userData.group = 'P'
    grasses.push(cluster)
    scene.add(cluster)
  }

  const acorns: T.Mesh[] = []
  const fungi: T.Mesh[] = []
  const litter: T.Mesh[] = []
  for (let i = 0; i < 16; i++) {
    const a = new T.Group()
    const [x, z] = groves[i % groves.length]
    const ax = x + .65 + rng() * 1.1
    const az = z + .45 + rng() * 1.1
    acorn(a, 0, .15, 0, 1.45)
    const acornMesh = new T.Mesh(bake(a), palette)
    acornMesh.position.set(ax, relief(ax, az), az)
    acornMesh.userData.group = 'E'
    acorns.push(acornMesh)
    scene.add(acornMesh)
    if (i >= 12) continue
    const d = new T.Group()
    const fx = i % 2 ? -10.6 + (rng() - .5) * 2.9 : 8.2 + (rng() - .5) * 2.7
    const fz = i % 2 ? 8.2 + rng() * 2.1 : 8.8 + rng() * 1.8
    mesh(d, 0xd0b27a, 0, .21, 0, .07, .22, .067)
    mesh(d, i % 2 ? 0xb1774e : 0xd4a15b, 0, .39, 0, .19, .11, .18)
    mesh(d, 0x756842, .17, .08, .24, .10,.08,.08)
    const mushroom = new T.Mesh(bake(d), palette)
    mushroom.position.set(fx, relief(fx, fz), fz)
    mushroom.userData.group = 'D'
    fungi.push(mushroom)
    scene.add(mushroom)
    const t = new T.Group()
    const tx = -1.7 + (rng() - .5) * 3.8
    const tz = 9.25 + (rng() - .5) * 2.3
    for (let n = 0; n < 3; n++) {
      const leaf = mesh(t, n % 2 ? 0xa4783f : 0x795133, (rng() - .5) * .8, .055, (rng() - .5) * .8, .23,.058,.13)
      leaf.rotation.y = rng() * 6.28
    }
    const leaves = new T.Mesh(bake(t), palette)
    leaves.position.set(tx, relief(tx, tz), tz)
    leaves.userData.group = 'T'
    litter.push(leaves)
    scene.add(leaves)
  }
  return { grasses, acorns, fungi, litter }
}
