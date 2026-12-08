import { groups, links, type MonthlySample, type StateId } from '../index.ts'
import { formatReading, isAnimal, number, organisms, valueAt, variation } from './view.ts'

export function Ecosystem({ baseline, current, selected, onSelect }: {
  baseline: MonthlySample
  current: MonthlySample
  selected: StateId
  onSelect: (id: StateId) => void
}) {
  return <section className="ecosystem" aria-labelledby="ecosystem-title">
    <div className="ecosystem-head">
      <div className="panel-title"><span className="eyebrow">ECOSISTEMA MEDITERRÁNEO</span><h2 id="ecosystem-title">Estado del ecosistema</h2></div>
      <span className="month-chip">Mes {current.month} / 60</span>
    </div>
    <div className="organisms">
      {groups.map(id => {
        const { name, icon, role } = organisms[id]
        const metric = isAnimal(id) ? 'census' : 'biomass'
        const value = valueAt(current, id, metric)
        const reference = valueAt(baseline, id, metric)
        return <button key={id} type="button" className="organism" aria-pressed={selected === id} data-group={id}
          aria-label={`Seleccionar ${name}`} onClick={() => onSelect(id)}>
          <span className="organism-icon" aria-hidden="true">{icon}</span>
          <span className="organism-info"><strong>{name}</strong><span>{role}</span></span>
          <span className="organism-value"><b>{formatReading(value, metric)}</b><span>{metric === 'census' ? 'ind. estimados' : 'kg/km²'}</span></span>
          <span className="indicator" aria-hidden="true"><i style={{ width: `${Math.min(100, value / reference * 50)}%` }} /></span>
          <span className="change">{variation(value, reference)}</span>
        </button>
      })}
    </div>
    <div className="detritus"><span aria-hidden="true">🍂</span><span><b>Detrito</b> · {number.format(current.biomass.T)} kg/km²</span>
      <span>{variation(current.biomass.T, baseline.biomass.T)} vs. referencia</span></div>
    <p className="ecosystem-note">La marca de cada barra indica la referencia del mes. Los censos son estimados.</p>
  </section>
}

const nodes = {
  P: [106, 38], E: [106, 100], T: [106, 162],
  C: [365, 38], R: [365, 100], D: [365, 162],
  X: [624, 38], Z: [624, 100], L: [624, 162],
} as const

export function FoodWeb() {
  return <section id="red" className="card food-web" aria-labelledby="food-title">
    <details className="disclosure" open>
      <summary id="food-title">Red trófica 2D</summary>
      <p className="muted">Cada flecha va del recurso al consumidor. Se muestran los siete enlaces del simulador. La encina produce bellotas, que son alimento para el ratón. El juego incluye otras relaciones documentadas.</p>
      <svg className="network" viewBox="0 0 730 196" role="img" aria-labelledby="web-diagram-title web-diagram-description">
        <title id="web-diagram-title">Red trófica de EcoLab</title>
        <desc id="web-diagram-description">Nodos unidos por flechas del recurso al consumidor. La lista que sigue indica las siete relaciones.</desc>
        <defs>
          <marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto" markerUnits="userSpaceOnUse">
            <path d="M 0 0 L 8 4 L 0 8 z" />
          </marker>
        </defs>
        {links.map(({ id, resource, consumer }) => {
          const [sx, sy] = nodes[resource]
          const [tx, ty] = nodes[consumer]
          return <line key={id} x1={sx + 91} y1={sy} x2={tx - 94} y2={ty} markerEnd="url(#arrow)" />
        })}
        {Object.entries(nodes).map(([id, [x, y]]) => <g key={id} className={id === 'T' ? 'detritus-node' : undefined}>
          <rect x={x - 91} y={y - 19} width="182" height="38" rx="8" />
          <text x={x} y={y} textAnchor="middle" dominantBaseline="central">{organisms[id as StateId].name}</text>
        </g>)}
      </svg>
      <ul className="food-links">
        {links.map(({ id, resource, consumer }) => <li key={id}>
          <span>{organisms[resource].name}</span><b aria-label="alimenta">→</b><span>{organisms[consumer].name}</span>
        </li>)}
      </ul>
      <p className="muted small">La mortalidad y una fracción del consumo aportan materia al detrito.</p>
    </details>
  </section>
}
