import { useEffect, useRef, useState } from 'react'
import { animals, states, type MonthlySample, type StateId } from '../index.ts'
import { symbolicCount } from '../scene/scale.ts'
import { mountScene, type SceneQuality } from '../scene/renderer.ts'
import { formatReading, isAnimal, organisms, valueAt, variation } from './view.ts'

export function Dehesa({ current, baseline, selected, onSelect, onFault, motion, onMotion }: {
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

  useEffect(() => { scene.current?.update(current, selected) }, [current, selected])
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
    <div className="scene-host" ref={host} data-motion={animate ? 'active' : 'stopped'} />
    <div className="scene-tools">
      <button type="button" onClick={() => scene.current?.restore()}>Restaurar cámara</button>
      <label><input type="checkbox" checked={animate} disabled={reduced} onChange={event => onMotion(event.target.checked)} /> Animación decorativa</label>
      <label>Calidad <select value={quality} onChange={event => setQuality(event.target.value as SceneQuality)}>
        <option value="auto">Automática</option><option value="low">Baja</option><option value="high">Alta</option>
      </select></label>
      {reduced && <small>Movimiento reducido activo.</small>}
    </div>
    <p className="ecosystem-note">Arrastra para girar y usa la rueda para acercarte. Pulsa sobre un animal para ver sus datos. Los modelos usan una escala fija por especie. Consulta los censos estimados en la tabla.</p>
    <div className="scene-inspector">
      <label>Organismo en la escena<select value={selected} onChange={event => onSelect(event.target.value as StateId)}>
        {states.map(id => <option key={id} value={id}>{organisms[id].name}</option>)}
      </select></label>
      <p data-group={selected}><strong>{formatReading(reading, metric)}</strong> {metric === 'census' ? 'ind. estimados' : 'kg/km²'}
        <span> · {variation(reading, baselineReading)} vs. referencia</span></p>
    </div>
    <div className="symbol-key" aria-label="Modelos visibles en la escena">
      {animals.map(id => <button key={id} type="button" aria-pressed={selected === id} onClick={() => onSelect(id)}>
        {organisms[id].name} <b>{symbolicCount(id, current.biomass[id])}</b>
      </button>)}
    </div>
  </section>
}
