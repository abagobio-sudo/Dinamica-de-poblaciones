import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { animals, type Animal, type MonthlySample, type StateId } from '../index.ts'
import { animal, owlWing, disposeModelMaterials } from './models.ts'
import { bake, landscape, randomGenerator } from './landscape.ts'
import { dryPoint } from './biome.ts'
import { movement } from './motion.ts'
import { WORLD_SCALE, waterHeight, type SceneEnvironment } from './environment.ts'
import { relief, sites } from './terrain.ts'
import { MAX_MODELS, visibleAnimals, coverFor, acornCount, fungiCount, detritusExtent } from './scale.ts'

const size = { C: 1.02, R: 1.20, Z: 1.10, L: 1.10, X: 1.13 }

export type SceneQuality = 'auto' | 'low' | 'high'

export function mountScene(host: HTMLElement, onSelect: (id: StateId) => void, onFault: () => void) {
  const renderer = new T.WebGLRenderer({ antialias: false, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min((window.devicePixelRatio || 1) * .9, 1.4))
  renderer.setClearColor(0xc3e0e5)
  const canvas = renderer.domElement
  canvas.className = 'dehesa-canvas'
  canvas.setAttribute('aria-hidden', 'true')
  host.append(canvas)
  const scene = new T.Scene()
  scene.fog = new T.Fog(0xc3e0e5, 75, 198)
  const halfHeight = 17.6
  const camera = new T.OrthographicCamera(-halfHeight, halfHeight, halfHeight, -halfHeight, .2, 345)
  const controls = new OrbitControls(camera, canvas)
  controls.minZoom = .48
  controls.maxZoom = 4.5
  controls.minPolarAngle = .18
  controls.maxPolarAngle = 1.27
  controls.minTargetRadius = 0
  controls.maxTargetRadius = 60
  controls.zoomToCursor = false
  controls.screenSpacePanning = false
  const initialPosition = new T.Vector3(29, 41, 52)
  const initialTarget = new T.Vector3(-3.2, .8, -4.8)
  const ambient = new T.HemisphereLight(0xfff9e6, 0x7d9e8c, 1.53)
  const sun = new T.DirectionalLight(0xffe9bd, 1.77)
  sun.position.set(-15, 20, -3)
  scene.add(ambient, sun)
  const palette = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true })
  const world = new T.Group()
  world.scale.set(WORLD_SCALE, 1, WORLD_SCALE)
  scene.add(world)
  const { grasses, acorns, fungi, litter, waterMesh } = landscape(world, palette)
  const ringMaterial = new T.MeshBasicMaterial({ color: 0xffe7a1, side: T.DoubleSide, depthWrite: false })
  const ring = new T.Mesh(new T.RingGeometry(.53, .63, 24), ringMaterial)
  ring.rotation.x = -Math.PI / 2
  ring.visible = false
  scene.add(ring)
  const rng = randomGenerator(87325)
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
  const populations = animals.map(id => {
    const models = new T.InstancedMesh(bake(animal(id)), palette, MAX_MODELS)
    models.instanceMatrix.setUsage(T.DynamicDrawUsage)
    // All instances travel in a small area around known sites; keep raycasting bounds stable.
    models.boundingSphere = new T.Sphere(new T.Vector3(), 73)
    models.userData.group = id
    models.count = 0
    scene.add(models)
    return {
      id, models, position: new T.Vector3(),
      individuals: sites[id].map(([x, z]) => ({
        x, z, yaw: rng() * 6.28, scale: 1.52 * size[id] * (.89 + rng() * .22),
        phase: rng() * 6.28, pace: .73 + rng() * .43,
      })),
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
      renderer.render(scene, camera)
      canvas.dataset.drawCalls = String(renderer.info.render.calls)
      canvas.dataset.triangles = String(renderer.info.render.triangles)
    } catch {
      onFault()
    }
  }
  function place(t?: number) {
    for (const { id, models, individuals, position } of populations) {
      for (let i = 0; i < models.count; i++) {
        const { x, z, yaw, scale, phase, pace } = individuals[i]
        const pose = t === undefined ? undefined : movement(id, t * pace, phase)
        const [px, pz] = dryPoint(x + (pose?.x ?? 0) * .63, z + (pose?.z ?? 0) * .63)
        transform.position.set(px * WORLD_SCALE, relief(px, pz) + .045 + (pose?.height ?? 0) * 1.35, pz * WORLD_SCALE)
        transform.rotation.set(0, -yaw - (pose?.turn ?? 0), pose?.pitch ?? 0)
        transform.scale.setScalar(scale)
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
      }
      models.instanceMatrix.needsUpdate = true
    }
    for (const { model } of wings) model.instanceMatrix.needsUpdate = true
    selectAnchor()
  }
  let previousMotion = 0
  function animate(time: number) {
    if (disposed || !animation || !onscreen || document.hidden) return
    if (time - previousMotion >= 30) {
      if (quality === 'auto' && previousMotion && time - previousMotion < 300) {
        intervalTotal += time - previousMotion
        if (++intervalCount >= 38) {
          const interval = intervalTotal / intervalCount
          const next = interval > 48 ? Math.max(.54, density - .12) : interval < 36 ? Math.min(.9, density + .08) : density
          intervalTotal = 0
          intervalCount = 0
          if (next !== density) { density = next; resize() }
        }
      }
      previousMotion = time
      const t = time / 1000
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
  function update(sample: MonthlySample, selected: StateId, edits?: Readonly<Record<Animal, number>>) {
    selection = selected
    if (activeSample !== sample) {
      activeSample = sample
      canvas.dataset.month = String(sample.month)
      const counts: Partial<Record<Animal, number>> = {}
      for (const { id, models } of populations) {
        const count = visibleAnimals(id, sample.biomass[id], edits?.[id])
        counts[id] = count
        models.count = count
        if (id === 'L') for (const { model } of wings) model.count = count
      }
      canvas.dataset.counts = JSON.stringify(counts)
      const { cover, acorn } = updateEnvironment({ herbaceousBiomass: sample.biomass.P, acornBiomass: sample.biomass.E })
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
  function restore() {
    camera.position.copy(initialPosition)
    camera.zoom = 1
    camera.updateProjectionMatrix()
    controls.target.copy(initialTarget)
    controls.update()
    draw()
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
    updateLod()
    canvas.dataset.camera = [...camera.position, ...controls.target, camera.zoom].map(value => value.toFixed(5)).join(',')
    draw()
  }
  controls.addEventListener('change', drawCamera)
  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(host)
  restore()
  resize()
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
  return { zoomBy, orbitBy, update, setMotion, setQuality, restore, updateEnvironment(state: SceneEnvironment) { updateEnvironment(state); draw() }, dispose() {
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
    disposeModelMaterials()
    renderer.dispose()
    renderer.forceContextLoss()
    canvas.remove()
  } }
}
