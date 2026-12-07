import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { acorn, mesh, oak, rock, tuft } from './models.ts'
import { dryPoint, pond, shore, stand } from './biome.ts'
import { groves, LAND_DEPTH, LAND_WIDTH, relief, trail } from './terrain.ts'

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
    const { r, g, b } = (object.material as T.MeshLambertMaterial).color
    const colors = new Float32Array(geometry.getAttribute('position').count * 3)
    for (let i = 0; i < colors.length; i += 3) { colors[i] = r; colors[i + 1] = g; colors[i + 2] = b }
    geometry.setAttribute('color', new T.BufferAttribute(colors, 3))
    pieces.push(geometry)
  })
  const geometry = mergeGeometries(pieces)
  for (const piece of pieces) piece.dispose()
  if (!geometry) throw new Error('No se pudo combinar la geometría de la escena.')
  return geometry
}

export function landscape(scene: T.Group, palette: T.Material) {
  const obstacles: { x: number; z: number; radius: number }[] = []
  const rng = randomGenerator(395819)
  const ground = new T.PlaneGeometry(LAND_WIDTH, LAND_DEPTH, 80, 68)
  ground.rotateX(-Math.PI / 2)
  const surface = ground.toNonIndexed()
  ground.dispose()
  const color = new T.Color()
  const position = surface.getAttribute('position')
  const colors: number[] = []
  const meadow=new T.Color(0xb5c96b), sand=new T.Color(0xd2c388)
  const outside = new T.Color(0x879a68)
  for (let i = 0; i < position.count; i += 3) {
    for (let j = 0; j < 3; j++) {
      const index=i+j, x=position.getX(index), z=position.getZ(index), bank=shore(x,z), y=relief(x,z)
      const woodland=Math.sin(x*.22+z*.13)+.55*Math.cos(z*.31-x*.14)
      color.setHex(0x63945c).lerp(meadow,T.MathUtils.smoothstep(woodland,-.65,.62))
      color.lerp(sand,1-T.MathUtils.smoothstep(bank,.98,1.42))
      color.multiplyScalar(.98+.055*Math.sin(x*.94+z*.5))
      position.setY(index,y)
      const margin = Math.min(LAND_WIDTH / 2 - Math.abs(position.getX(index)), LAND_DEPTH / 2 - Math.abs(position.getZ(index)))
      const blend = Math.max(0, Math.min(1, margin / 2.8))
      colors.push(outside.r + (color.r - outside.r) * blend,
        outside.g + (color.g - outside.g) * blend, outside.b + (color.b - outside.b) * blend)
    }
  }
  surface.computeVertexNormals()
  surface.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  const terrain=new T.Mesh(surface,palette)
  const originalColors=new Float32Array(surface.getAttribute('color').array)
  const ochre=new T.Color(0xc9a26b)
  function tintMeadow(dryness:number){
    const target=surface.getAttribute('color')
    for(let i=0;i<target.count;i++){
      const n=i*3, t=dryness*.92
      target.setXYZ(i,originalColors[n]*(1-t)+ochre.r*t,originalColors[n+1]*(1-t)+ochre.g*t,originalColors[n+2]*(1-t)+ochre.b*t)
    }
    target.needsUpdate=true
  }
  scene.add(terrain)
  // Three exposed soil horizons follow the same heights as the land mesh at its edges.
  const sides: number[] = [], tones: number[] = []
  const corners = [[-21,-17],[21,-17],[21,17],[-21,17]]
  for (let edge = 0; edge < 4; edge++) {
    const [x,z] = corners[edge], [tx,tz] = corners[(edge+1)%4]
    const divisions = edge%2 ? 68 : 80
    for (let i=0; i<divisions; i++) {
      const a=i/divisions, b=(i+1)/divisions
      const ax=x+(tx-x)*a, az=z+(tz-z)*a, bx=x+(tx-x)*b, bz=z+(tz-z)*b
      const levels=(x:number,z:number)=>[relief(x,z),relief(x,z)-.35,-1.15+.22*Math.sin(x*.48+z*.25),-2.65]
      const la=levels(ax,az), lb=levels(bx,bz)
      for(let j=0;j<3;j++){
        sides.push(ax,la[j],az,bx,lb[j],bz,ax,la[j+1],az, bx,lb[j],bz,bx,lb[j+1],bz,ax,la[j+1],az)
        color.setHex([0x789244,0xc99468,0x986c51][j])
        for(let v=0;v<6;v++) tones.push(color.r,color.g,color.b)
      }
    }
  }
  const bankMesh=new T.BufferGeometry()
  bankMesh.setAttribute('position',new T.Float32BufferAttribute(sides,3))
  bankMesh.setAttribute('color',new T.Float32BufferAttribute(tones,3))
  bankMesh.computeVertexNormals()
  scene.add(new T.Mesh(bankMesh,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})))
  const lakeVertices: number[] = []
  const lakeColors: number[] = []
  const lakeSegments = 48
  const waterPoint = (i: number, radius: number) => {
    const angle = i * 2 * Math.PI / lakeSegments
    const irregularity = 1 + .11 * Math.sin(3 * angle) + .065 * Math.cos(5 * angle)
    return [pond.x + pond.rx * radius * irregularity * Math.cos(angle), pond.level,
      pond.z + pond.rz * radius * irregularity * Math.sin(angle)]
  }
  for (let i = 0; i < lakeSegments; i++) {
    lakeVertices.push(...waterPoint(i, 0), ...waterPoint(i + 1, .77), ...waterPoint(i, .77))
    lakeVertices.push(...waterPoint(i, .77), ...waterPoint(i + 1, .77), ...waterPoint(i, 1.12))
    lakeVertices.push(...waterPoint(i, 1.12), ...waterPoint(i + 1, .77), ...waterPoint(i + 1, 1.12))
    for (const tint of [0x19759b, 0x249eb6, 0x249eb6, 0x249eb6, 0x249eb6, 0x58b8bd, 0x58b8bd, 0x249eb6, 0x58b8bd]) {
      color.setHex(tint)
      lakeColors.push(color.r, color.g, color.b)
    }
  }
  const water = new T.BufferGeometry()
  water.setAttribute('position', new T.Float32BufferAttribute(lakeVertices, 3))
  water.setAttribute('color', new T.Float32BufferAttribute(lakeColors, 3))
  const waterMesh = new T.Mesh(water, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }))
  scene.add(waterMesh)

  const decor = new T.Group()
  const path = new T.PlaneGeometry(LAND_WIDTH, 2, 100, 2)
  const pathPoints = path.getAttribute('position')
  for (let i = 0; i < pathPoints.count; i++) {
    const x = pathPoints.getX(i)
    const width = .61 + .13 * Math.sin(x * .46) + .08 * Math.cos(x * 1.75)
    const z = trail(x) - pathPoints.getY(i) * width
    pathPoints.setXYZ(i, x, relief(x, z) + .046, z)
  }
  path.computeVertexNormals()
  mesh(decor, 0xc9ab7a, 0, 0, 0, 1, 1, 1, path)
  for (const [x, z, size] of [[12.2,3.8,1.3],[11.3,4.52,.98],[13.2,4.5,.87],[12.25,5.25,.62],[10.45,3.53,.61]]) {
    const boulder = new T.Group()
    rock(boulder, 0, 0, size, size > .9 ? 0x9d9a83 : 0xb0a38c)
    boulder.position.set(x, relief(x,z), z)
    boulder.rotation.y = z
    obstacles.push({x: x as number,z:z as number,radius:size as number})
    decor.add(boulder)
  }
  const shadow = new T.CircleGeometry(1, 11)
  shadow.rotateX(-Math.PI / 2)
  const addShade = (x: number, z: number, scale: number) => {
    const patch = shadow.clone()
    const vertices = patch.getAttribute('position')
    for (let i = 0; i < vertices.count; i++) {
      const px = x + .56 * scale + vertices.getX(i) * 1.54 * scale
      const pz = z + .30 * scale + vertices.getZ(i) * 1.03 * scale
      vertices.setXYZ(i, px, relief(px, pz) + .038, pz)
    }
    patch.computeVertexNormals()
    mesh(decor, 0x6a8454, 0, 0, 0, 1, 1, 1, patch)
  }
  for (const [gx, gz, scale] of groves) {
    const [x, z] = dryPoint(gx, gz)
    const stand = new T.Group()
    oak(stand, 0, 0, scale)
    stand.scale.set(.74, 1.13, .74)
    stand.position.set(x, relief(x, z), z)
    stand.rotation.y = rng() * 6.28
    decor.add(stand)
    obstacles.push({x,z,radius:scale*.72})
    addShade(x, z, scale)
  }
  for (const [x, z, scale, kind] of [
    [-15,-5,.93,'pine'], [-14,-9,1.18,'pine'], [-10,-11,1.07,'pine'], [-4.3,-8.4,.91,'pine'],
    [-2.8,-11.3,1.34,'pine'], [2.4,-9.6,.96,'pine'], [8.7,-10.7,.98,'pine'], [12.4,-8.6,1.08,'pine'],
    [14.2,-4.2,1.05,'cypress'], [10.8,-3.3,.91,'cypress'], [14.4,1.8,.93,'strawberry'],
    [11.2,8.35,1,'strawberry'], [-11.6,1.2,.91,'strawberry'], [-13.65,7.7,.84,'strawberry'],
    [-2.2,8.9,.72,'strawberry'], [-1.6,-7.2,.64,'strawberry'],
  ] as const) {
    const tree = new T.Group()
    stand(tree, kind, rng() * 6.28)
    tree.scale.set(scale * .74, scale * 1.13, scale * .74)
    tree.position.set(x, relief(x, z), z)
    obstacles.push({x,z,radius:scale*.72})
    decor.add(tree)
    addShade(x, z, scale)
  }
  for (let i = 0; i < 36; i++) {
    const x = (rng() - .5) * 31
    const z = (rng() - .5) * 25
    if (Math.abs(z - trail(x)) < .8 || shore(x, z) < 1.02) continue
    const stand = new T.Group()
    rock(stand, 0, 0, .16 + rng() * .57, i % 2 ? 0xaa9e85 : 0x908571)
    stand.position.set(x, relief(x, z), z)
    obstacles.push({x,z,radius:.65})
    stand.scale.set(.8, 1, .8)
    decor.add(stand)
  }
  for (const [x,z,r] of [[-13,6,3], [13,-9,4], [-13,-9,2.4], [14,9,2.7]]) {
    for (let i = 0; i < 7; i++) {
      const a = x + (rng() - .5) * r
      const b = z + (rng() - .5) * r
      obstacles.push({x:a,z:b,radius:.72})
      mesh(decor, i % 2 ? 0xa19257 : 0x687d4d, a, relief(a, b) + .23, b, .75,.43,.63)
    }
  }
  for (let i = 0; i < 36; i++) {
    const x = 1.3 + rng() * 8.6
    const z = 2.8 + rng() * 5.2
    const y = relief(x, z)
    tuft(decor, x, z, .47, 0x668555, y)
    mesh(decor, i % 2 ? 0xf3cb72 : 0xe9dfbf, x, y + .24, z, .114,.072,.100)
  }
  for (let i = 0; i < 25; i++) {
    const angle = .9 + rng() * 5.4
    const [x, z] = dryPoint(pond.x + Math.cos(angle) * 2, pond.z + Math.sin(angle) * 2)
    tuft(decor, x, z, .84 + rng() * .58, 0x6e8f4e, relief(x,z))
  }
  // Flowering meadows, shoreline reeds and pale ripples are baked with the terrain props.
  for (let i=0;i<195;i++) {
    const x=(rng()-.5)*40,z=(rng()-.5)*32
    if(shore(x,z)<1.15 || Math.abs(z-trail(x))<1) continue
    const y=relief(x,z)
    tuft(decor,x,z,.45+rng()*.7,[0x58874b,0x8eac45,0x77994c][i%3],y)
    if(i%3===0) for(let j=0;j<3;j++)
      mesh(decor,[0xffd457,0xf1b7a3,0xf8f2cd][i%7%3],x+j*.13,y+.22,z+Math.sin(j)*.18,.09,.08,.09)
  }
  const ripples=new T.Group()
  for(let i=0;i<24;i++){
    const x=pond.x+(rng()-.5)*9, z=pond.z+(rng()-.5)*5
    if(shore(x,z)<.83) mesh(ripples, i%3 ? 0x78cad0 : 0x97dbcc,x,pond.level+.02,z,.17+rng()*.4,.014,.032)
  }
  waterMesh.add(new T.Mesh(bake(ripples),palette))
  scene.add(new T.Mesh(bake(decor), palette))
  // Batch by sector so areas outside the camera can be culled as a unit.
  const outskirts = [[-17,-12,3,4],[-3,-14,10,2],[17,-10,3,5],[-17,8,2,7],[17,9,3,6],[1,14,14,2]]
  outskirts.forEach(([cx, cz, width, depth], zone) => {
    const sector = new T.Group()
    for (let i = 0; i < 13; i++) {
      const x = cx + (rng() - .5) * 2 * width
      const z = cz + (rng() - .5) * 2 * depth
      if (Math.abs(x) < 14 && Math.abs(z) < 12 || Math.abs(z - trail(x)) < 1.2 || shore(x,z) < 1.2) continue
      const y = relief(x,z)
      const plant = new T.Group()
      if (i % 3 === 0) {
        stand(plant, zone < 3 || zone > 5 ? 'pine' : 'strawberry', rng() * 6.28)
        const height = .7 + rng() * .57
        plant.scale.set(.73 * height, height, .73 * height)
      } else if (i % 3 === 1) {
        rock(plant, 0, 0, .35 + rng() * .69, 0x9d9a83)
      } else {
        mesh(plant, 0x72885a, 0, .29, 0, .64, .44, .54)
        tuft(plant, .65, .25, .75, 0x829557)
        tuft(plant, -.60, -.22, .58, 0x6d874f)
      }
      obstacles.push({x,z,radius:.7})
      plant.position.set(x,y,z)
      sector.add(plant)
    }
    if (sector.children.length) scene.add(new T.Mesh(bake(sector), palette))
  })

  const grasses: T.Mesh[] = []
  for (let i = 0; i < 38; i++) {
    const patch = new T.Group()
    let x = (rng() - .5) * 29
    let z = (rng() - .5) * 22
    if (Math.abs(z - trail(x)) < 1.65) z += 2.45
    ;[x, z] = dryPoint(x, z)
    for (let j = 0; j < 4; j++) tuft(patch, (rng() - .5) * 1.8, (rng() - .5) * 1.5, .52 + rng() * 1.0,
      [0x40764b, 0x8aa843, 0x647942][i % 3])
    const detail = bake(patch)
    const silhouette = new T.Group()
    tuft(silhouette, -.35, 0, .84, 0x647942)
    tuft(silhouette, .42, .24, .69, 0x7d8f4c)
    const simplified = bake(silhouette)
    const cluster = new T.Mesh(simplified, palette)
    cluster.userData.detail = detail
    cluster.userData.simplified = simplified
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
    const [ax, az] = dryPoint(x + .65 + rng() * 1.1, z + .45 + rng() * 1.1)
    acorn(a, 0, .15, 0, 1.45)
    const acornMesh = new T.Mesh(bake(a), palette)
    acornMesh.position.set(ax, relief(ax, az), az)
    acornMesh.userData.group = 'E'
    acorns.push(acornMesh)
    scene.add(acornMesh)
    if (i >= 12) continue
    const d = new T.Group()
    const [fx, fz] = dryPoint(i % 2 ? -10.6 + (rng() - .5) * 2.9 : 8.2 + (rng() - .5) * 2.7, 9.1 + rng() * 1.8)
    mesh(d, 0xd0b27a, 0, .21, 0, .07, .22, .067)
    mesh(d, i % 2 ? 0xb1774e : 0xd4a15b, 0, .39, 0, .19, .11, .18)
    mesh(d, 0x756842, .17, .08, .24, .10,.08,.08)
    const mushroom = new T.Mesh(bake(d), palette)
    mushroom.position.set(fx, relief(fx, fz), fz)
    mushroom.userData.group = 'D'
    fungi.push(mushroom)
    scene.add(mushroom)
    const t = new T.Group()
    const [tx, tz] = dryPoint(-1.7 + (rng() - .5) * 3.8, 9.25 + (rng() - .5) * 2.3)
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
  return { tintMeadow, obstacles, grasses, acorns, fungi, litter, waterMesh }
}
