import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { animals, type Animal, type MonthlySample, type StateId } from '../index.ts'
import { animal, disposeModelMaterials } from './models.ts'
import { bake, landscape, randomGenerator } from './landscape.ts'
import { relief, sites } from './terrain.ts'
import { MAX_MODELS, symbolicCount, coverFor, acornCount, fungiCount, detritusExtent } from './scale.ts'

const size = { C: 1.02, R: 1.20, Z: 1.10, L: 1.10, X: 1.13 }

export function mountScene(host: HTMLElement, onSelect: (id: StateId) => void, onFault: () => void) {
  const renderer = new T.WebGLRenderer({ antialias: false, powerPreference: 'low-power' })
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
  const initialPosition = new T.Vector3(20, 23, 30)
  const initialTarget = new T.Vector3(0, -.55, 0)
  const ambient = new T.HemisphereLight(0xfff5dc, 0x87906a, 2.45)
  const sun = new T.DirectionalLight(0xffe6bd, 2.35)
  sun.position.set(-11, 18, 8)
  scene.add(ambient, sun)
  const palette = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .95 })
  const { grasses, acorns, fungi, litter } = landscape(scene, palette)
  const ringMaterial = new T.MeshBasicMaterial({ color: 0xffe7a1, side: T.DoubleSide, depthWrite: false })
  const ring = new T.Mesh(new T.RingGeometry(.53, .63, 24), ringMaterial)
  ring.rotation.x = -Math.PI / 2
  ring.visible = false
  scene.add(ring)
  const rng = randomGenerator(87325)
  const transform = new T.Object3D()
  const populations = animals.map(id => {
    const models = new T.InstancedMesh(bake(animal(id)), palette, MAX_MODELS)
    models.instanceMatrix.setUsage(T.DynamicDrawUsage)
    // All instances travel in a small area around known sites; keep raycasting bounds stable.
    models.boundingSphere = new T.Sphere(new T.Vector3(), 25)
    models.userData.group = id
    models.count = 0
    scene.add(models)
    return {
      id, models, position: new T.Vector3(),
      individuals: sites[id].map(([x, z]) => ({
        x, z, yaw: rng() * 6.28, scale: size[id] * (.89 + rng() * .22),
        phase: rng() * 6.28, pace: .73 + rng() * .43,
      })),
    }
  })
  let animation = false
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
    ring.position.set(p.x, relief(p.x, p.z) + .045, p.z)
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
  function place(t?: number) {
    for (const { id, models, individuals, position } of populations) {
      for (let i = 0; i < models.count; i++) {
        const { x, z, yaw, scale, phase, pace } = individuals[i]
        const angle = t === undefined ? 0 : t * pace + phase
        const reach = id === 'L' ? .19 : id === 'R' ? .7 : id === 'C' ? .92 : 1.07
        // Smooth excursions alternate with brief stationary intervals.
        const fraction = Math.max(0, Math.min(1, (Math.sin(angle) + .38) / 1.22))
        const excursion = t === undefined ? 0 : reach * fraction * fraction * (3 - 2 * fraction)
        const heading = yaw + (t === undefined ? 0 : .46 * Math.sin(angle - .6))
        const px = x + excursion * Math.cos(yaw)
        const pz = z + excursion * Math.sin(yaw)
        const lift = t !== undefined && id === 'C' && fraction > 0 && fraction < 1
          ? .20 * Math.abs(Math.sin(t * 5 + phase)) : 0
        transform.position.set(px, relief(px, pz) + .035 + lift, pz)
        transform.rotation.y = -heading
        transform.scale.setScalar(scale)
        transform.updateMatrix()
        models.setMatrixAt(i, transform.matrix)
        if (i === 0) position.copy(transform.position)
      }
      models.instanceMatrix.needsUpdate = true
    }
    selectAnchor()
  }
  let previousMotion = 0
  function animate(time: number) {
    if (disposed || !animation) return
    if (time - previousMotion >= 30) {
      previousMotion = time
      const t = time / 1000
      place(t)
      grasses.forEach((patch, i) => { patch.rotation.z = .045 * Math.sin(t * 1.8 + i * .61) })
      draw()
      canvas.dataset.frameTime = String(performance.now())
    }
    frame = requestAnimationFrame(animate)
  }
  function setMotion(value: boolean) {
    if (value === animation) return
    animation = value
    cancelAnimationFrame(frame)
    if (animation) frame = requestAnimationFrame(animate)
    else {
      place()
      grasses.forEach(patch => { patch.rotation.z = 0 })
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
        models.count = count
      }
      canvas.dataset.counts = JSON.stringify(counts)
      const cover = coverFor(sample.biomass.P)
      grasses.forEach((item, index) => {
        item.visible = index < Math.ceil(grasses.length * cover)
        item.scale.setScalar(.52 + .67 * cover)
      })
      const acorn = acornCount(sample.biomass.E)
      const fungiVisible = fungiCount(sample.biomass.D)
      const extent = detritusExtent(sample.biomass.T)
      acorns.forEach((item, index) => { item.visible = index < acorn })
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
      ...populations.filter(({ models }) => models.count).map(({ models }) => models),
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
        if (object instanceof T.InstancedMesh) object.dispose()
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
