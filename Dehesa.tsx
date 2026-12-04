import { useEffect, useRef, useState } from 'react'
import { animals, states, type Animal, type MonthlySample, type StateId } from '../index.ts'
import { visibleAnimals } from '../scene/scale.ts'
import { mountScene, type SceneQuality } from '../scene/renderer.ts'
import { formatReading, isAnimal, organisms, valueAt, variation } from './view.ts'

export function Dehesa({ direct, current, baseline, selected, onSelect, onFault, motion, onMotion }: {
  direct?: { edits: Record<Animal, number>; id: Animal; direction: number }
  current: MonthlySample
  baseline: MonthlySample
  selected: StateId
  onSelect: (id: StateId) => void
  onFault: () => void
  motion: boolean
  onMotion: (enabled: boolean) => void
}) {
  const host = useRef<HTMLDivElement>(null)
  const scene = useRef<ReturnType<typeof mountScene> | undefined>(undefined)
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [quality, setQuality] = useState<SceneQuality>('auto')
  const animate = motion && !reduced

  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(preference.matches)
    preference.addEventListener('change', update)
    return () => preference.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!host.current) return
    try {
      const renderer = mountScene(host.current, onSelect, onFault)
      scene.current = renderer
      return () => { renderer.dispose(); scene.current = undefined }
    } catch {
      onFault()
    }
  }, [onSelect, onFault])

  useEffect(() => { scene.current?.update(current, selected, direct?.edits) }, [current, selected, direct])
  useEffect(() => { scene.current?.setMotion(animate) }, [animate])

  useEffect(() => { scene.current?.setQuality(quality) }, [quality])

  const metric = isAnimal(selected) ? 'census' : 'biomass'
  const reading = valueAt(current, selected, metric)
  const baselineReading = valueAt(baseline, selected, metric)

  return <section className="ecosystem dehesa" aria-labelledby="ecosystem-title">
    <div className="ecosystem-head">
      <div className="panel-title"><span className="eyebrow">ECOSISTEMA MEDITERRÁNEO</span><h2 id="ecosystem-title">Bosque mediterráneo</h2></div>
      <span className="month-chip">Mes {current.month} / 36</span>
    </div>
    <div className="scene-frame"><div className="scene-host" ref={host} data-motion={animate ? 'active' : 'stopped'} />
      {direct && <div className="field-note" role="status"><strong>{organisms[direct.id].name}</strong> · {formatReading(current.census[direct.id], 'census')} ind.
        <small>{current.month === 0 ? (direct.direction > 0 ? '+1 individuo' : '−1 individuo') + ' · mes inicial' : 'Censo estimado · mes ' + current.month}</small></div>}
    </div>
    <div className="scene-tools">
      <button type="button" aria-label="Girar a la izquierda" onClick={() => scene.current?.orbitBy(-Math.PI / 8)}>↶</button>
      <button type="button" aria-label="Girar a la derecha" onClick={() => scene.current?.orbitBy(Math.PI / 8)}>↷</button>
      <button type="button" aria-label="Acercar cámara" onClick={() => scene.current?.zoomBy(1.35)}>＋</button>
      <button type="button" aria-label="Alejar cámara" onClick={() => scene.current?.zoomBy(1 / 1.35)}>−</button>
      <button type="button" onClick={() => scene.current?.restore()}>Restaurar cámara</button>
      <label><input type="checkbox" checked={animate} disabled={reduced} onChange={event => onMotion(event.target.checked)} /> Animación decorativa</label>
      <label>Calidad <select value={quality} onChange={event => setQuality(event.target.value as SceneQuality)}>
        <option value="auto">Automática</option><option value="low">Baja</option><option value="high">Alta</option>
      </select></label>
      {reduced && <small>Movimiento reducido activo.</small>}
    </div>
    <p className="ecosystem-note">Arrastra para girar, usa la rueda para acercarte y el botón derecho o dos dedos para desplazarte. Pulsa sobre un animal para ver sus datos. Las figuras representan una muestra de cada especie. El visor muestra hasta 12 por grupo. Consulta los censos estimados en la tabla.</p>
    <div className="scene-inspector">
      <label>Organismo en la escena<select value={selected} onChange={event => onSelect(event.target.value as StateId)}>
        {states.map(id => <option key={id} value={id}>{organisms[id].name}</option>)}
      </select></label>
      <p data-group={selected}><strong>{formatReading(reading, metric)}</strong> {metric === 'census' ? 'ind. estimados' : 'kg/km²'}
        <span> · {variation(reading, baselineReading)} vs. referencia</span></p>
    </div>
    <div className="symbol-key" aria-label="Modelos visibles en la escena">
      {animals.map(id => <button key={id} type="button" aria-pressed={selected === id} onClick={() => onSelect(id)}>
        {organisms[id].name} <b>{visibleAnimals(id, current.biomass[id], direct?.edits[id])}</b>
      </button>)}
    </div>
  </section>
}
