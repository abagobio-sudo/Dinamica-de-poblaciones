import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { animals, catalog, detritus, type Animal, type MonthlySample, type StateId } from '../index.ts'
import { animal, disposeModelMaterials } from './models.ts'
import { batch, landscape, randomGenerator } from './landscape.ts'
import { MAX_MODELS, symbolicCount } from './scale.ts'

const anchors = {
  C: [-4.7, 3.8, .86], R: [-4.9, -3.4, .94], Z: [4.1, 4.3, 1.04],
  L: [4, -5.7, 1.06], X: [6.8, -1.1, 1.07],
} satisfies Record<Animal, [number, number, number]>

export function mountScene(host: HTMLElement, onSelect: (id: StateId) => void, onFault: () => void) {
  const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
  renderer.setClearColor(0xe4e9d8)
  const canvas = renderer.domElement
  canvas.className = 'dehesa-canvas'
  canvas.setAttribute('aria-hidden', 'true')
  host.append(canvas)
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(36, 1, .2, 145)
  const controls = new OrbitControls(camera, canvas)
  controls.minDistance = 13
  controls.maxDistance = 62
  controls.minPolarAngle = .28
  controls.maxPolarAngle = 1.40
  controls.minTargetRadius = 0
  controls.maxTargetRadius = 10
  controls.zoomToCursor = false
  controls.screenSpacePanning = true
  const initialPosition = new T.Vector3(19, 22, 28)
  const initialTarget = new T.Vector3(0, .35, 0)
  const ambient = new T.HemisphereLight(0xfff5dc, 0x87906a, 2.45)
  const sun = new T.DirectionalLight(0xffe6bd, 2.35)
  sun.position.set(-11, 18, 8)
  scene.add(ambient, sun)
  const { grasses, acorns, fungi, litter } = landscape(scene)
  const ringMaterial = new T.MeshBasicMaterial({ color: 0xffe7a1, side: T.DoubleSide, depthWrite: false })
  const ring = new T.Mesh(new T.RingGeometry(.53, .63, 24), ringMaterial)
  ring.rotation.x = -Math.PI / 2
  ring.visible = false
  scene.add(ring)
  const rng = randomGenerator(87325)
  const populations = animals.map(id => {
    const [x, z, scale] = anchors[id]
    const prototype = batch(animal(id))
    return { id, models: Array.from({ length: MAX_MODELS }, (_, i) => {
      const model = prototype.clone()
      const a = i * 2.39996
      const r = i ? .6 + .69 * Math.sqrt(i) : 0
      const home = new T.Vector3(x + Math.cos(a) * r, .02, z + Math.sin(a) * r)
      const yaw = -.48 + (rng() - .5) * 1.75
      model.position.copy(home)
      model.rotation.y = yaw
      model.scale.setScalar(scale * (.9 + rng() * .22))
      model.userData.group = id
      model.visible = false
      scene.add(model)
      return { model, home, yaw, phase: rng() * Math.PI * 2 }
    }) }
  })
  let animation = false
  let frame = 0
  let disposed = false
  let selection: StateId = 'C'
  let activeSample: MonthlySample | undefined
  const detachedCanvas = () => !canvas.isConnected
  function selectAnchor() {
    const selected = populations.find(entry => entry.id === selection)
    if (!selected?.models[0].model.visible) {
      ring.visible = false
      return
    }
    const p = selected.models[0].model.position
    ring.position.set(p.x, .035, p.z)
    ring.visible = true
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
  function animate(time: number) {
    if (disposed || !animation) return
    const t = time / 1000
    for (const { id, models } of populations) for (const { model, home, yaw, phase } of models) {
      if (!model.visible) continue
      model.position.set(home.x + .26 * Math.sin(t * .93 + phase),
        home.y + (id === 'C' ? .09 : .025) * Math.abs(Math.sin(t * 2.1 + phase)),
        home.z + .16 * Math.cos(t * .81 + phase))
      model.rotation.y = yaw + .21 * Math.sin(t * .7 + phase)
    }
    grasses.forEach((patch, i) => { patch.scale.y = 1 + .052 * Math.sin(t * 2 + i * .61) })
    selectAnchor()
    draw()
    frame = requestAnimationFrame(animate)
  }
  function setMotion(value: boolean) {
    if (value === animation) return
    animation = value
    cancelAnimationFrame(frame)
    if (animation) frame = requestAnimationFrame(animate)
    else {
      for (const { models } of populations) for (const { model, home, yaw } of models) {
        model.position.copy(home)
        model.rotation.y = yaw
      }
      grasses.forEach(patch => { patch.scale.y = 1 })
      selectAnchor()
      draw()
    }
  }
  function update(sample: MonthlySample, selected: StateId) {
    selection = selected
    if (activeSample !== sample) {
      activeSample = sample
      canvas.dataset.month = String(sample.month)
      const counts: Partial<Record<Animal, number>> = {}
      for (const { id, models } of populations) {
        const count = symbolicCount(id, sample.biomass[id])
        counts[id] = count
        models.forEach(({ model }, i) => { model.visible = i < count })
      }
      canvas.dataset.counts = JSON.stringify(counts)
      const coverage = (items: T.Group[], amount: number, base: number) => {
        const count = Math.min(items.length, Math.ceil(items.length * .55 * amount / base))
        items.forEach((item, index) => { item.visible = index < count })
      }
      coverage(grasses, sample.biomass.P, catalog.P.initial)
      coverage(acorns, sample.biomass.E, catalog.E.initial)
      coverage(fungi, sample.biomass.D, catalog.D.initial)
      coverage(litter, sample.biomass.T, detritus.initial)
    }
    selectAnchor()
    draw()
  }
  function resize() {
    const { width, height } = host.getBoundingClientRect()
    if (width < 1 || height < 1) return
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    draw()
  }
  function restore() {
    camera.position.copy(initialPosition)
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
      ...populations.flatMap(({ models }) => models.map(({ model }) => model)),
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
    canvas.dataset.camera = [...camera.position, ...controls.target].map(value => value.toFixed(5)).join(',')
    draw()
  }
  controls.addEventListener('change', drawCamera)
  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(host)
  restore()
  resize()
  return { update, setMotion, restore, dispose() {
    disposed = true
    cancelAnimationFrame(frame)
    resizeObserver.disconnect()
    controls.dispose()
    canvas.removeEventListener('pointerdown', onDown)
    canvas.removeEventListener('pointerup', onUp)
    canvas.removeEventListener('webglcontextlost', onLost)
    const geometries = new Set<T.BufferGeometry>()
    const materials = new Set<T.Material>()
    scene.traverse(object => {
      if (object instanceof T.Mesh) {
        geometries.add(object.geometry)
        materials.add(object.material)
      }
    })
    geometries.forEach(geometry => geometry.dispose())
    materials.forEach(material => material.dispose())
    disposeModelMaterials()
    renderer.dispose()
    renderer.forceContextLoss()
    canvas.remove()
  } }
}
