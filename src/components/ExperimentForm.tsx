import { useState, type FormEvent } from 'react'
import { animals, links, producers, type Animal, type Experiment, type LinkId, type Producer } from '../index.ts'
import { isAnimal, organisms } from './view.ts'

const controls = {
  abundance: 'Abundancia animal inicial',
  resources: 'Capacidad de recursos vegetales (K)',
  mortality: 'Mortalidad adicional animal',
  predation: 'Coeficiente de consumo por enlace (a)',
}

export function describe(event: Experiment) {
  const edge = event.kind === 'predation' && links.find(link => link.id === event.link)
  const target = event.kind === 'predation'
    ? edge && `${organisms[edge.resource].name} → ${organisms[edge.consumer].name}`
    : organisms[event.group].name
  const value = event.kind === 'mortality'
    ? `+${event.extra.toLocaleString('es-ES')} mes⁻¹`
    : (event.factor).toLocaleString('es-ES', { style: 'percent', maximumFractionDigits: 4 })
  return `${controls[event.kind]} · ${target} · ${value}`
}

export default function ExperimentForm({ onApply }: { onApply: (event: Experiment) => void }) {
  const [kind, setKind] = useState<Experiment['kind']>('abundance')
  const [target, setTarget] = useState<string>('C')
  const [value, setValue] = useState('100')
  const [error, setError] = useState('')
  const mortality = kind === 'mortality'
  const min = mortality ? 0 : 50
  const max = mortality ? 0.15 : 150
  const unit = mortality ? 'mes⁻¹' : '%'
  const parsed = Number(value.trim().replace(',', '.'))
  const targets = kind === 'predation' ? links.map(link => ({
    id: link.id, label: `${organisms[link.resource].name} → ${organisms[link.consumer].name} · ${link.resource === 'T' ? 'consumo de detrito' : isAnimal(link.resource) ? 'depredación' : 'consumo vegetal'}`,
  })) : (kind === 'resources' ? producers : animals).map(id => ({ id, label: organisms[id].name }))

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!/^(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(value.trim()) || !Number.isFinite(parsed) || parsed < min || parsed > max) {
      setError(`Introduce un valor entre ${min} y ${max.toLocaleString('es-ES')} ${unit}.`)
      return
    }
    const factor = parsed / 100
    try {
      if (kind === 'mortality') onApply({ kind, group: target as Animal, extra: parsed })
      else if (kind === 'predation') onApply({ kind, link: target as LinkId, factor })
      else if (kind === 'resources') onApply({ kind, group: target as Producer, factor })
      else onApply({ kind, group: target as Animal, factor })
      setError('')
    } catch {
      setError('El motor no pudo calcular este experimento. Revisa el parámetro y el valor.')
    }
  }

  return <section className="card experiment" aria-labelledby="experiment-title">
    <div className="panel-title"><span className="eyebrow">CONFIGURACIÓN</span><h2 id="experiment-title">Diseña un experimento</h2></div>
    <p className="muted small">Modifica una variable y observa su efecto a lo largo del tiempo.</p>
    <form onSubmit={apply}>
      <label htmlFor="variable">Parámetro</label>
      <select id="variable" value={kind} onChange={event => {
        const next = event.target.value as Experiment['kind']
        setKind(next)
        setTarget(next === 'resources' ? producers[0] : next === 'predation' ? links[0].id : animals[0])
        setValue(next === 'mortality' ? '0' : '100')
        setError('')
      }}>
        {Object.entries(controls).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
      </select>
      <label htmlFor="target">{kind === 'predation' ? 'Enlace trófico' : 'Organismo o recurso'}</label>
      <select id="target" value={target} onChange={event => setTarget(event.target.value)}>
        {targets.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
      </select>
      <div className="value-heading">
        <label htmlFor="value">Valor experimental ({unit})</label>
        <input id="value" className="number-entry" type="text" inputMode="decimal" value={value}
          aria-invalid={Boolean(error)} aria-describedby={error ? 'value-help form-error' : 'value-help'}
          onChange={event => { setValue(event.target.value); setError('') }} />
      </div>
      <input aria-label={`Ajustar valor experimental (${unit})`} aria-describedby="value-help"
        type="range" min={min} max={max} step={mortality ? 0.005 : 1}
        value={Number.isFinite(parsed) ? Math.min(max, Math.max(min, parsed)) : min}
        onChange={event => { setValue(event.target.value.replace('.', ',')); setError('') }} />
      <div className="range-labels"><span>{min} {unit}</span><span>{max.toLocaleString('es-ES')} {unit}</span></div>
      <p className="event-note" id="value-help">{kind === 'abundance'
        ? 'Se aplica al inicio, en el mes 0. El 100 % equivale al valor de referencia.'
        : mortality ? 'Se añade a la tasa de referencia desde el mes 6 hasta el 12 (excluido).'
          : 'El 100 % equivale a la referencia. Se aplica del mes 6 al 12 (excluido).'}</p>
      <p id="form-error" className="error" role="alert">{error}</p>
      <button className="primary full" type="submit">Aplicar experimento <span aria-hidden="true">→</span></button>
    </form>
  </section>
}
