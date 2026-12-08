import { symbolicCount } from '../data/units.ts'
import { useEffect, useRef, useState } from 'react'
import { states, type MonthlySample, type StateId } from '../index.ts'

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
      <div className="panel-title"><span className="eyebrow">VISTA DEL ECOSISTEMA</span><h2 id="ecosystem-title">Reserva mediterránea</h2></div>
      <span className="month-chip">Mes {current.month} / 60{current.climate&&<small style={{display:"block"}}>{current.climate.temperature} °C · Lluvia {Math.round(current.climate.rain*100)} %</small>}</span>
    </div>
    <div className="scene-frame"><div className="scene-host" ref={host} data-motion={animate ? 'active' : 'stopped'} />

    </div>
    <div className="scene-tools">
      <button type="button" aria-label="Girar a la izquierda" onClick={() => scene.current?.orbitBy(-Math.PI / 8)}>↶</button>
      <button type="button" aria-label="Girar a la derecha" onClick={() => scene.current?.orbitBy(Math.PI / 8)}>↷</button>
      <button type="button" aria-label="Acercar cámara" onClick={() => scene.current?.zoomBy(1.35)}>＋</button>
      <button type="button" aria-label="Alejar cámara" onClick={() => scene.current?.zoomBy(1 / 1.35)}>−</button>
      <button type="button" onClick={() => scene.current?.fitPlatform()}>Ver todo</button>
      <button type="button" disabled={!isAnimal(selected)||symbolicCount(selected,current.biomass[selected])===0} onClick={() => scene.current?.focusAnimal()}>Ver animal</button>
      <button type="button" onClick={() => scene.current?.restore()}>Vista inicial</button>
      <label><input type="checkbox" checked={animate} disabled={reduced} onChange={event => onMotion(event.target.checked)} /> Animación decorativa</label>
      <label>Calidad <select value={quality} onChange={event => setQuality(event.target.value as SceneQuality)}>
        <option value="auto">Automática</option><option value="low">Baja</option><option value="high">Alta</option>
      </select></label>
      {reduced && <small>Movimiento reducido activo.</small>}
    </div>

    <div className="scene-inspector">
      <label>Organismo en la escena<select value={selected} onChange={event => onSelect(event.target.value as StateId)}>
        {states.map(id => <option key={id} value={id}>{organisms[id].name}</option>)}
      </select></label>
      <p data-group={selected}><strong>{formatReading(reading, metric)}</strong> {metric === 'census' ? 'ind. estimados' : 'kg/km²'}
        <span> · {variation(reading, baselineReading)} vs. referencia</span></p>
    </div>

  </section>
}
