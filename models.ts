import * as T from 'three'
import type { Animal } from '../index.ts'

const sphere = new T.IcosahedronGeometry(1, 1)
const rough = new T.IcosahedronGeometry(1, 0)
const cone = new T.ConeGeometry(1, 1, 6)
const materials = new Map<number, T.MeshLambertMaterial>()

export function mesh(parent: T.Object3D, color: number, x: number, y: number, z: number,
  sx: number, sy: number, sz: number, geometry: T.BufferGeometry = sphere) {
  let material = materials.get(color)
  if (!material) {
    material = new T.MeshLambertMaterial({ color, flatShading: true })
    materials.set(color, material)
  }
  const part = new T.Mesh(geometry, material)
  part.position.set(x, y, z)
  part.scale.set(sx, sy, sz)
  parent.add(part)
  return part
}

export function disposeModelMaterials() {
  for (const material of materials.values()) material.dispose()
}

export function acorn(parent: T.Object3D, x: number, y: number, z: number, scale = 1) {
  mesh(parent, 0xae6633, x, y, z, .17 * scale, .24 * scale, .16 * scale)
  mesh(parent, 0x564532, x, y + .11 * scale, z, .2 * scale, .12 * scale, .19 * scale)
}

export function tuft(parent: T.Object3D, x: number, z: number, scale: number, color: number, height = 0) {
  const size = .56 * scale
  for (let i = -1; i <= 1; i++) {
    const blade = mesh(parent, color, x + i * .12 * scale, height + size / 2, z, .12 * scale, size, .11 * scale, cone)
    blade.rotation.z = -i * .34
  }
}

export function oak(parent: T.Object3D, x: number, z: number, scale: number) {
  const g = new T.Group()
  g.position.set(x, 0, z)
  g.scale.setScalar(scale)
  parent.add(g)
  mesh(g, 0x73513a, 0, 1.15, 0, .24, 2.3, .22, new T.CylinderGeometry(.74, 1, 1, 7))
  for (const dir of [-1, 1]) {
    const branch = mesh(g, 0x73513a, dir * .46, 1.95, .04, .16, 1.36, .15)
    branch.rotation.z = dir * -.65
  }
  mesh(g, 0x528044, 0, 2.8, 0, 1.46, 1.19, 1.38)
  mesh(g, 0x35664c, -1.02, 2.55, .1, 1.1, .83, 1.12)
  mesh(g, 0x627443, .99, 2.71, -.12, 1.2, .92, 1.14)
  mesh(g, 0x83a44c, -.29, 3.32, -.21, 1.06, .79, .98)
  mesh(g, 0x4c653d, .17, 2.57, .81, 1.06, .69, .86)
}

export function rock(parent: T.Object3D, x: number, z: number, size: number, tone: number) {
  mesh(parent, tone, x, size * .15, z, size, size * .57, size * .75, rough).rotation.y = x * 2
}

export function animal(id: Animal) {
  const g = new T.Group()
  const part = (c: number, x: number, y: number, z: number, a: number, b: number, d: number) =>
    mesh(g, c, x, y, z, a, b, d, Math.max(a, b, d) < .20 ? rough : sphere)
  const tip = (c: number, x: number, y: number, z: number, a: number, b: number, d: number, tilt: number) => {
    mesh(g, c, x, y, z, a, b, d, cone).rotation.z = tilt
  }
  const dark = 0x231e19
  if (id === 'L') {
    part(0x9c6d45, 0, .67, 0, .38, .56, .39)
    part(0xe4cf9e, .19, .62, 0, .29, .46, .32)
    part(0xb78f59, .08, 1.12, 0, .34, .34, .4)
    for (const side of [-1, 1]) {
      part(0xffedc8, .31, 1.11, side * .155, .13, .235, .21)
      part(dark, .408, 1.14, side * .17, .044, .049, .043)
      part(0x644d34, .08, .15, side * .16, .18, .066, .098)
    }
    tip(0xc89144, .45, 1.015, 0, .07, .19, .07, -1.75)
    return g
  }
  const small = id === 'C' || id === 'R'
  const mouse = id === 'R'
  const fox = id === 'Z'
  const coat = mouse ? 0x8c7862 : id === 'C' ? 0xae9273 : fox ? 0xca5822 : 0xc29963
  const cream = mouse ? 0xcbb398 : fox ? 0xf4ddbe : 0xe7d0ac
  const bodyY = mouse ? .24 : small ? .43 : fox ? .58 : .78
  const bodyX = mouse ? .40 : small ? .54 : fox ? .84 : .60
  const headY = mouse ? .31 : small ? .61 : fox ? .75 : 1.03
  const width = mouse ? .22 : small ? .33 : fox ? .255 : .39
  part(coat, -.08, bodyY, 0, bodyX, bodyY * .73, width)
  part(cream, .035, bodyY * .72, 0, bodyX * .85, bodyY * .43, width * .88)
  part(coat, bodyX * .87, headY, 0, small ? .26 : .32, small ? .23 : .28, width * .82)
  part(cream, bodyX * 1.17, headY - .06, 0, small ? .16 : .245, .12, .16)
  part(dark, bodyX * 1.17 + (small ? .135 : .21), headY - .031, 0, .055, .046, .056)
  for (const side of [-1, 1]) {
    part(dark, bodyX * 1.06, headY + .057, side * width * .78, .041, .044, .035)
    if (small) {
      const earHeight = mouse ? .14 : .34
      const earX = bodyX * .73
      part(coat, earX, headY + .16 + earHeight * .5, side * .135, mouse ? .145 : .089, earHeight, .098).rotation.z = .13
      part(0xd6a28e, earX + .053, headY + .16 + earHeight * .5, side * .147, .042, earHeight * .75, .071).rotation.z = .13
      part(coat, -.31, bodyY * .57, side * width * .72, .237, bodyY * .51, .159)
      part(cream, .25, .085, side * width * .63, .18, .089, .096)
    } else {
      tip(coat, .47, headY + .29, side * .20, fox ? .12 : .15, .29, .13, .09)
      if (fox) tip(0x56352a, .455, headY + .37, side * .20, .061, .12, .060, .11)
      else tip(dark, .447, headY + .52, side * .204, .041, .275, .046, .14)
      for (const x of [-.42, .34]) {
        part(coat, x, .37, side * .205, .139, .34, .126)
        part(fox ? 0x553629 : coat, x + .055, .1, side * .21, .17, .102, .13)
      }
    }
  }
  if (mouse) {
    const tail = new T.CatmullRomCurve3([[-.38,.22,0],[-.65,.14,.08],[-.87,.11,.25],[-1.02,.08,.23]]
      .map(([x,y,z]) => new T.Vector3(x,y,z)))
    mesh(g, 0xb99484, 0, 0, 0, 1, 1, 1, new T.TubeGeometry(tail, 6, .035, 5))
  } else if (fox) {
    part(0xb45425, -1.02, .54, 0, .63, .18, .20).rotation.z = .28
    part(0xffe6c6, -1.57, .39, 0, .26, .12, .15).rotation.z = .28
  } else if (id === 'X') {
    part(dark, -.697, .78, 0, .19, .11, .13).rotation.z = -.27
    for (const side of [-1, 1]) {
      part(cream, .54, .91, side * .27, .23, .19, .12)
      for (const [x, y] of [[-.35, .76], [-.02, .87], [.23, .64], [-.27, .59]]) {
        part(0x6a4834, x, y, side * .355, .078, .051, .059)
      }
    }
  } else {
    part(cream, -.57, .54, 0, .2, .19, .17)
  }
  return g
}

export function owlWing(side: number) {
  const wing = new T.Group()
  mesh(wing, 0x876044, -.06, 0, .36 * side, .39, .085, .45, rough)
  mesh(wing, 0xaa8060, -.26, -.018, .80 * side, .34, .067, .41, rough)
  mesh(wing, 0x634732, -.46, -.036, 1.07 * side, .27, .061, .31, rough)
  return wing
}
