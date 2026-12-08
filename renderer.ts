import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { catalog, animals, type Animal, type MonthlySample, type StateId } from '../index.ts'
import { animal, owlWing, disposeModelMaterials } from './models.ts'
import { bake, landscape, randomGenerator } from './landscape.ts'
import { makeRoute, travel, type Route } from './routes.ts'
import { movement } from './motion.ts'
import { WORLD_SCALE, skyFor, waterHeight, type SceneEnvironment } from './environment.ts'
import { LAND_DEPTH, LAND_WIDTH, relief } from './terrain.ts'
import { symbolicCount, coverFor, acornCount, fungiCount, detritusExtent } from './scale.ts'

// 256 exceeds the 36-month upper bound from maximal per-capita ingestion.
const MAX_MODELS = 256
const size = { C: 1.02, R: 1.20, Z: 1.10, L: 1.10, X: 1.13 }

export type SceneQuality = 'auto' | 'low' | 'high'

export function mountScene(host: HTMLElement, onSelect: (id: StateId) => void, onFault: () => void) {
  const renderer = new T.WebGLRenderer({ antialias: false, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min((window.devicePixelRatio || 1) * .9, 1.4))
  renderer.setClearColor(0xcce7df)
  const canvas = renderer.domElement
  canvas.className = 'dehesa-canvas'
  canvas.setAttribute('aria-hidden', 'true')
  host.append(canvas)
  const scene = new T.Scene()
  scene.fog = new T.Fog(0xcce7df, 146, 230)
  const halfHeight = 20
  const camera = new T.OrthographicCamera(-halfHeight, halfHeight, halfHeight, -halfHeight, .2, 345)
  const controls = new OrbitControls(camera, canvas)
  controls.minZoom = .22
  controls.maxZoom = 7
  controls.minPolarAngle = .055
  controls.maxPolarAngle = 1.37
  controls.minTargetRadius = 0
  controls.maxTargetRadius = 16
  controls.zoomToCursor = false
  controls.screenSpacePanning = false
  const initialPosition = new T.Vector3(36, 44, 58)
  const initialTarget = new T.Vector3(0, 1, 0)
  const ambient = new T.HemisphereLight(0xfff9e6, 0x7d9e8c, 1.53)
  const sun = new T.DirectionalLight(0xffe9bd, 1.77)
  sun.position.set(-15, 20, -3)
  scene.add(ambient, sun)
  // A single instanced cloud layer, anchored to the upper edge of the orbital view.
  const vapour=new T.MeshLambertMaterial({flatShading:true,transparent:true,opacity:.85,depthWrite:false})
  const clouds=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),vapour,35)
  clouds.frustumCulled=false
  scene.add(clouds)
  let sky=skyFor(1,20),brightness=1.77,heatTint=0,prevSky=0
  const clear=new T.Color(),puff=new T.Object3D()
  const centers=[.04,.48,-.18,.70,-.38,.26,-.61]
  function paintSky(){
    const now=performance.now(),alpha=animation?1-Math.exp(-(now-prevSky)/260):1
    prevSky=now
    brightness+=(sky.light-brightness)*alpha
    heatTint+=(sky.heat-heatTint)*alpha
    const wet=(1.77-brightness)/.54
    sun.intensity=brightness
    ambient.intensity=1.53-.18*wet
    sun.color.setRGB(1,.88-.13*heatTint,.70-.16*heatTint)
    clear.setRGB(.604-.25*wet+.12*heatTint,.80-.26*wet,.74-.13*wet-.1*heatTint)
    renderer.setClearColor(clear);scene.fog?.color.copy(clear)
    vapour.color.setRGB(1.05-.51*wet,1.10-.45*wet,1.22-.40*wet)
    clouds.count=sky.clouds*5
    if(!clouds.count)return
    const h=camera.top/camera.zoom,w=camera.right/camera.zoom
    clouds.quaternion.copy(camera.quaternion)
    clouds.position.set(0,0,-54).applyQuaternion(camera.quaternion).add(camera.position)
    for(let c=0;c<sky.clouds;c++){
      const scale=Math.min(h*.075,w*.069)*(1+wet*.21)*(c%2?.85:1)
      const x=w*(centers[c]+.045*Math.sin((animation?previousMotion:0)*.00017+c*2))
      for(let j=0;j<5;j++){
        puff.position.set(x+(j-2)*scale*.72,h*(.82+.045*(c%2))+scale*[0,.29,.54,.18,0][j],j*.04)
        puff.scale.set(1.1*scale,scale*[.45,.68,.89,.58,.37][j],.8*scale)
        puff.rotation.y=j*.33+c
        puff.updateMatrix();clouds.setMatrixAt(c*5+j,puff.matrix)
      }
    }
    clouds.instanceMatrix.needsUpdate=true
  }
  const palette = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true })
  const world = new T.Group()
  world.scale.set(WORLD_SCALE, 1, WORLD_SCALE)
  scene.add(world)
  const { tintMeadow, obstacles, grasses, acorns, fungi, litter, waterMesh } = landscape(world, palette)
  const shadeCanvas=document.createElement('canvas')
  shadeCanvas.width=shadeCanvas.height=128
  const ctx=shadeCanvas.getContext('2d')!
  const gradient=ctx.createRadialGradient(64,64,12,64,64,64)
  gradient.addColorStop(0,'rgba(39,70,53,.42)')
  gradient.addColorStop(.68,'rgba(39,70,53,.24)')
  gradient.addColorStop(1,'rgba(39,70,53,0)')
  ctx.fillStyle=gradient; ctx.fillRect(0,0,128,128)
  const shadowMap=new T.CanvasTexture(shadeCanvas)
  const shadow=new T.Mesh(new T.PlaneGeometry(90,74),new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false}))
  shadow.rotation.x=-Math.PI/2; shadow.position.y=-2.72; scene.add(shadow)
  // A single batched shower conveys above-normal precipitation; it never drives the model.
  const drops=new Float32Array(220*6), stormRng=randomGenerator(7731)
  for(let i=0;i<drops.length;i+=6){
    const x=(stormRng()-.5)*LAND_WIDTH*WORLD_SCALE,z=(stormRng()-.5)*LAND_DEPTH*WORLD_SCALE,y=4+stormRng()*9
    drops.set([x,y,z,x+.09,y-.52,z+.05],i)
  }
  const rainGeometry=new T.BufferGeometry()
  rainGeometry.setAttribute('position',new T.BufferAttribute(drops,3))
  const shower=new T.LineSegments(rainGeometry,new T.LineBasicMaterial({color:0x5d94b0,transparent:true,opacity:.66,depthWrite:false}))
  shower.visible=false; scene.add(shower)
  const grassMaterial=palette.clone()
  for(const patch of grasses)patch.material=grassMaterial
  const ringMaterial = new T.MeshBasicMaterial({ color: 0xffe7a1, side: T.DoubleSide, depthWrite: false })
  const ring = new T.Mesh(new T.RingGeometry(.53, .63, 24), ringMaterial)
  ring.rotation.x = -Math.PI / 2
  ring.visible = false
  scene.add(ring)
  const transform = new T.Object3D()
  const wingPivot = new T.Object3D()
  const wingMatrix = new T.Matrix4()
  const wings = [-1, 1].map(side => {
    const model = new T.InstancedMesh(bake(owlWing(side)), palette, MAX_MODELS)
    model.instanceMatrix.setUsage(T.DynamicDrawUsage)
    model.boundingSphere = new T.Sphere(new T.Vector3(), 73)
    model.userData.group = 'L'
    model.count = 0
    scene.add(model)
    return { side, model }
  })
  const footGeometry=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)
  const footMaterial=new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})
  const populations = animals.map((id,index) => {
    const models = new T.InstancedMesh(bake(animal(id)), palette, MAX_MODELS)
    models.instanceMatrix.setUsage(T.DynamicDrawUsage)
    // All instances travel in a small area around known sites; keep raycasting bounds stable.
    models.boundingSphere = new T.Sphere(new T.Vector3(), 73)
    const shadows=new T.InstancedMesh(footGeometry,footMaterial,MAX_MODELS)
    shadows.count=0; shadows.boundingSphere=new T.Sphere(new T.Vector3(),73); scene.add(shadows)
    models.userData.group = id
    models.count = 0
    scene.add(models)
    return {
      id, models, shadows, rng:randomGenerator(87325+index*979), position: new T.Vector3(),
      individuals: [] as Route[],
    }
  })
  let animation = false
  let onscreen = true
  let quality: SceneQuality = 'auto'
  let density = .8
  let intervalTotal = 0
  let intervalCount = 0
  let frame = 0
  let disposed = false
  let selection: StateId = 'C'
  let activeSample: MonthlySample | undefined
  const detachedCanvas = () => !canvas.isConnected
  function selectAnchor() {
    const selected = populations.find(entry => entry.id === selection)
    if (!selected?.models.count) {
      ring.visible = false
      return
    }
    const p = selected.position
    ring.position.set(p.x, relief(p.x / WORLD_SCALE, p.z / WORLD_SCALE) + .055, p.z)
    ring.visible = true
  }
  function updateLod() {
    const detailed = quality === 'high' || (quality === 'auto' && camera.zoom >= 1.42)
    for (const patch of grasses) patch.geometry = detailed ? patch.userData.detail : patch.userData.simplified
  }
  function draw() {
    if (disposed || detachedCanvas()) return
    try {
      paintSky()
      renderer.render(scene, camera)
      canvas.dataset.drawCalls = String(renderer.info.render.calls)
      canvas.dataset.triangles = String(renderer.info.render.triangles)
    } catch {
      onFault()
    }
  }
  function place(t?: number) {
    for (const { id, models, shadows, individuals, position } of populations) {
      for (let i = 0; i < models.count; i++) {
        const r = individuals[i]
        const time=(t ?? 0)*r.pace
        const pose = t === undefined ? undefined : movement(id,time,r.phase)
        const leg=travel(id,time,r.phase)
        let fraction=leg.fraction
        if(id==='L'){
          const cycle=((time+r.phase*2.8)%18+18)%18
          fraction=t===undefined || cycle<4 ? 0 : (1-Math.cos((cycle-4)/14*Math.PI*2))/2
        }
        const px=r.x+r.dx*fraction, pz=r.z+r.dz*fraction
        const ground=relief(px,pz)
        const lift=id==='C' && pose ? leg.lift : (pose?.height ?? 0)
        transform.position.set(px*WORLD_SCALE,ground+.035+(id==='L'||leg.walking ? lift:0),pz*WORLD_SCALE)
        const forward=id==='L'?((time+r.phase*2.8)%18)<11:leg.forward
        transform.rotation.set(0,-Math.atan2(r.dz,r.dx)+(forward?0:Math.PI),pose?.pitch ?? 0)
        transform.scale.setScalar(size[id]*r.scale)
        transform.updateMatrix()
        models.setMatrixAt(i, transform.matrix)
        if (id === 'L') {
          if (i === 0) canvas.dataset.owlPose = pose?.mode ?? 'posada'
          for (const { side, model } of wings) {
            wingPivot.position.set(-.05, .86, .21 * side)
            wingPivot.rotation.x = (pose?.wing ?? 1.24) * side
            wingPivot.updateMatrix()
            wingMatrix.multiplyMatrices(transform.matrix, wingPivot.matrix)
            model.setMatrixAt(i, wingMatrix)
          }
        }
        if (i === 0) position.copy(transform.position)
        transform.position.y=ground+.065
        transform.rotation.set(0,0,0); transform.scale.set(2*size[id],1,1.2*size[id]); transform.updateMatrix()
        shadows.setMatrixAt(i,transform.matrix)
      }
      shadows.count=models.count; shadows.instanceMatrix.needsUpdate=true
      models.instanceMatrix.needsUpdate = true
    }
    for (const { model } of wings) model.instanceMatrix.needsUpdate = true
    selectAnchor()
  }
  let previousMotion = 0
  function animate(time: number) {
    if (disposed || !animation || !onscreen || document.hidden) return
    if (time - previousMotion >= 16) {
      if (quality === 'auto' && previousMotion && time - previousMotion < 300) {
        intervalTotal += time - previousMotion
        if (++intervalCount >= 18) {
          const interval = intervalTotal / intervalCount
          const next = interval > 48 ? Math.max(.54, density - .12) : interval < 36 ? Math.min(.9, density + .08) : density
          intervalTotal = 0
          intervalCount = 0
          if (next !== density) { density = next; resize() }
        }
      }
      previousMotion = time
      const t = time / 1000
      if(shower.visible)shower.position.y=-(t*4%3)
      place(t)
      if (quality !== 'low') grasses.forEach((patch, i) => { if (patch.visible) patch.rotation.z = .045 * Math.sin(t * 1.8 + i * .61) })
      draw()
      canvas.dataset.frameTime = String(performance.now())
    }
    frame = requestAnimationFrame(animate)
  }
  function wake() {
    cancelAnimationFrame(frame)
    previousMotion = 0
    if (animation && onscreen && !document.hidden) frame = requestAnimationFrame(animate)
  }
  const visibility = new IntersectionObserver(([entry]) => {
    onscreen = entry.isIntersecting
    wake()
  })
  visibility.observe(host)
  document.addEventListener('visibilitychange', wake)
  function setQuality(value: SceneQuality) {
    quality = value
    density = value === 'low' ? .59 : value === 'high' ? 1 : .80
    intervalCount = 0
    intervalTotal = 0
    updateLod()
    resize()
  }
  function setMotion(value: boolean) {
    if (value === animation) return
    animation = value
    cancelAnimationFrame(frame)
    if (animation) wake()
    else {
      place()
      grasses.forEach(patch => { patch.rotation.z = 0 })
      draw()
    }
  }
  function updateEnvironment(state: SceneEnvironment) {
    const water=state.waterAvailability ?? .8
    const waterScale=Math.sqrt(water/.8)
    waterMesh.visible=water>.001
    const grassRatio=state.herbaceousBiomass/catalog.P.initial
    const dryness=Math.min(1,Math.max(0,(1-grassRatio)*2))
    tintMeadow(dryness)
    grassMaterial.color.setRGB(1,1-dryness*.32,1-dryness*.56)
    const rain=state.rainRatio??1
    sky=skyFor(rain,state.temperatureC??20)
    shower.visible=rain>1.05
    rainGeometry.setDrawRange(0,2*Math.round(220*Math.max(0,rain-1)))
    canvas.dataset.climate=JSON.stringify({clouds:sky.clouds,light:sky.light,water,waterScale,dryness,rain,temperature:state.temperatureC,shower:shower.visible})
    waterMesh.scale.set(waterScale,1,waterScale)
    waterMesh.position.x = -7.9*(1-waterScale)
    waterMesh.position.z = 6.05*(1-waterScale)
    waterMesh.position.y = waterHeight(state.waterAvailability) - .19
    const cover = coverFor(state.herbaceousBiomass)
    const acorn = acornCount(state.acornBiomass)
    grasses.forEach((item, index) => {
      item.visible = index < Math.ceil(grasses.length * cover)
      item.scale.setScalar(.52 + .67 * cover)
    })
    acorns.forEach((item, index) => { item.visible = index < acorn })
    return { cover, acorn }
  }
  function update(sample: MonthlySample, selected: StateId) {
    selection = selected
    if (activeSample !== sample) {
      activeSample = sample
      canvas.dataset.month = String(sample.month)
      const counts: Partial<Record<Animal, number>> = {}
      for (const { id, models, individuals, rng } of populations) {
        const count = symbolicCount(id, sample.biomass[id])
        while(individuals.length<count) individuals.push(makeRoute(id,obstacles,rng,individuals))
        counts[id] = count
        models.count = count
        if (id === 'L') for (const { model } of wings) model.count = count
      }
      canvas.dataset.counts = JSON.stringify(counts)
      const { cover, acorn } = updateEnvironment({ waterAvailability:sample.climate?.water,temperatureC:sample.climate?.temperature,rainRatio:sample.climate?.rain,herbaceousBiomass: sample.biomass.P, acornBiomass: sample.biomass.E })
      const fungiVisible = fungiCount(sample.biomass.D)
      const extent = detritusExtent(sample.biomass.T)
      fungi.forEach((item, index) => { item.visible = index < fungiVisible })
      litter.forEach(item => {
        item.visible = extent > 0
        item.scale.set(extent, Math.min(1.11, extent), extent)
      })
      canvas.dataset.resources = JSON.stringify({ cover, acorn, fungi: fungiVisible, detritus: extent })
      place(animation ? previousMotion / 1000 : undefined)
    }
    selectAnchor()
    draw()
  }
  function resize() {
    const { width, height } = host.getBoundingClientRect()
    if (width < 1 || height < 1) return
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35) * density)
    renderer.setSize(width, height, false)
    const aspect = width / height
    const framing = halfHeight * Math.max(1, 1.15 / aspect)
    camera.left = -framing * aspect
    camera.right = framing * aspect
    camera.top = framing
    camera.bottom = -framing
    camera.updateProjectionMatrix()
    draw()
  }
  function fitPlatform() {
    controls.cursor.set(0,0,0)
    controls.target.copy(initialTarget)
    camera.position.copy(initialTarget).addScaledVector(camera.getWorldDirection(new T.Vector3()),-82)
    controls.update()
    camera.updateMatrixWorld()
    let x=0,y=0
    for(const a of [-1,1]) for(const b of [-1,1]) for(const h of [-2.7,7.8]){
      const corner=new T.Vector3(a*LAND_WIDTH*WORLD_SCALE/2,h,b*LAND_DEPTH*WORLD_SCALE/2).applyMatrix4(camera.matrixWorldInverse)
      x=Math.max(x,Math.abs(corner.x)); y=Math.max(y,Math.abs(corner.y))
    }
    camera.zoom=Math.min(camera.right/x,camera.top/y)*.92
    camera.updateProjectionMatrix(); drawCamera()
  }
  function focusAnimal(){
    const population=populations.find(p=>p.id===selection && p.models.count)
    if(!population)return
    const offset=camera.position.clone().sub(controls.target)
    controls.target.copy(population.position); controls.cursor.copy(controls.target)
    camera.position.copy(controls.target).add(offset); camera.zoom=3.6
    camera.updateProjectionMatrix(); controls.update(); drawCamera()
  }
  function restore() {
    controls.cursor.set(0,0,0)
    camera.position.copy(initialPosition)
    camera.zoom = 1
    camera.updateProjectionMatrix()
    controls.target.copy(initialTarget)
    controls.update()
    fitPlatform()
    zoomBy(1.20)
  }

  const raycaster = new T.Raycaster()
  let start: { x: number; y: number } | undefined
  const onDown = (event: PointerEvent) => { start = event.button === 0 ? { x: event.clientX, y: event.clientY } : undefined }
  const onUp = (event: PointerEvent) => {
    if (!start || Math.hypot(event.clientX - start.x, event.clientY - start.y) > 5) return
    const bounds = canvas.getBoundingClientRect()
    raycaster.setFromCamera(new T.Vector2(
      2 * (event.clientX - bounds.left) / bounds.width - 1,
      1 - 2 * (event.clientY - bounds.top) / bounds.height,
    ), camera)
    const targets = [
      ...populations.filter(({ models }) => models.count).map(({ models }) => models),
      ...wings.filter(({ model }) => model.count).map(({ model }) => model),
      ...grasses, ...acorns, ...fungi, ...litter,
    ].filter(object => object.visible)
    const hit = raycaster.intersectObjects(targets, true)[0]
    for (let object: T.Object3D | null = hit?.object ?? null; object; object = object.parent) {
      if (object.userData.group) {
        onSelect(object.userData.group as StateId)
        break
      }
    }
  }
  const onLost = (event: Event) => { event.preventDefault(); onFault() }
  canvas.addEventListener('pointerdown', onDown)
  canvas.addEventListener('pointerup', onUp)
  canvas.addEventListener('webglcontextlost', onLost)
  const drawCamera = () => {
    const x=T.MathUtils.clamp(controls.target.x,-LAND_WIDTH*WORLD_SCALE*.45,LAND_WIDTH*WORLD_SCALE*.45)
    const z=T.MathUtils.clamp(controls.target.z,-LAND_DEPTH*WORLD_SCALE*.45,LAND_DEPTH*WORLD_SCALE*.45)
    camera.position.x+=x-controls.target.x; camera.position.z+=z-controls.target.z
    controls.target.x=x; controls.target.z=z
    updateLod()
    canvas.dataset.camera = [...camera.position, ...controls.target, camera.zoom].map(value => value.toFixed(5)).join(',')
    draw()
  }
  controls.addEventListener('change', drawCamera)
  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(host)
  resize()
  restore()
  function zoomBy(factor: number) {
    camera.zoom = Math.max(controls.minZoom, Math.min(controls.maxZoom, camera.zoom * factor))
    camera.updateProjectionMatrix()
    drawCamera()
  }
  function orbitBy(angle: number) {
    const offset = camera.position.clone().sub(controls.target).applyAxisAngle(new T.Vector3(0, 1, 0), angle)
    camera.position.copy(controls.target).add(offset)
    controls.update()
  }
  return { fitPlatform, focusAnimal, zoomBy, orbitBy, update, setMotion, setQuality, restore, updateEnvironment(state: SceneEnvironment) { updateEnvironment(state); draw() }, dispose() {
    disposed = true
    cancelAnimationFrame(frame)
    resizeObserver.disconnect()
    visibility.disconnect()
    document.removeEventListener('visibilitychange', wake)
    controls.dispose()
    canvas.removeEventListener('pointerdown', onDown)
    canvas.removeEventListener('pointerup', onUp)
    canvas.removeEventListener('webglcontextlost', onLost)
    const geometries = new Set<T.BufferGeometry>()
    const materials = new Set<T.Material>()
    scene.traverse(object => {
      if (object instanceof T.Mesh) {
        if (object instanceof T.InstancedMesh) object.dispose()
        geometries.add(object.geometry)
        materials.add(object.material)
      }
    })
    for (const patch of grasses) { geometries.add(patch.userData.detail); geometries.add(patch.userData.simplified) }
    geometries.forEach(geometry => geometry.dispose())
    materials.forEach(material => material.dispose())
    rainGeometry.dispose(); shower.material.dispose()
    shadowMap.dispose()
    disposeModelMaterials()
    renderer.dispose()
    renderer.forceContextLoss()
    canvas.remove()
  } }
}
