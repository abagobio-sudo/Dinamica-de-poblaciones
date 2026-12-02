import { useState } from 'react'
import { groups, states, type MonthlySample, type StateId } from '../index.ts'
import { formatReading, isAnimal, number, organisms, valueAt, variation, type Metric } from './view.ts'

export interface Comparison {
  reference: readonly MonthlySample[]
  experiment: readonly MonthlySample[]
  month: number
}

export function Chart({ reference, experiment, month, group, onSelect, temporary }: Comparison & {
  group: StateId
  temporary: boolean
  onSelect: (id: StateId) => void
}) {
  const [preference, setPreference] = useState<Metric>('biomass')
  const metric = isAnimal(group) ? preference : 'biomass'
  const unit = metric === 'biomass' ? 'kg/km²' : 'individuos estimados'
  const baseline = reference.map(sample => valueAt(sample, group, metric))
  const observed = experiment.map(sample => valueAt(sample, group, metric))
  const maximum = Math.max(...baseline, ...observed)
  const scale = 10 ** Math.floor(Math.log10(maximum / 4 || 1))
  const interval = Math.ceil(maximum / 4 / scale) * scale || 1
  const x = (time: number) => 78 + time * 643 / 36
  const y = (value: number) => 191 - 164 * value / (interval * 4)
  const points = (values: number[]) => values.map((value, time) => `${x(time)},${y(value)}`).join(' ')
  const ticks = [0, 6, 12, 18, 24, 30, 36]
  return <section className="card results" id="resultados" aria-labelledby="chart-title">
    <div className="chart-head">
      <div className="panel-title"><span className="eyebrow">RESULTADOS</span><h2 id="chart-title">Evolución poblacional</h2></div>
      <div className="chart-controls">
        <label>Grupo de la gráfica<select value={group} onChange={event => onSelect(event.target.value as StateId)}>
          {states.map(id => <option key={id} value={id}>{organisms[id].name}</option>)}
        </select></label>
        <label>Magnitud<select value={metric} onChange={event => setPreference(event.target.value as Metric)}>
          <option value="biomass">Biomasa</option>
          {isAnimal(group) && <option value="census">Censo estimado</option>}
        </select></label>
      </div>
    </div>
    <div className="chart-meta">
      <span>{metric === 'biomass' ? 'Biomasa seca equivalente' : 'Censo estimado'} · {unit}</span>
      <ul className="legend" aria-label="Leyenda">
        <li><i className="reference-mark" aria-hidden="true" />Referencia</li>
        <li><i className="experiment-mark" aria-hidden="true" />Experimento</li>
      </ul>
    </div>
    <svg className="chart" viewBox="0 0 744 231" role="img" aria-labelledby="plot-title plot-desc" data-month={month}>
      <title id="plot-title">{organisms[group].name} · {unit}</title>
      <desc id="plot-desc">Comparación de referencia y experimento de 0 a 36 meses. La tabla de la serie mensual contiene los valores de ambas líneas.</desc>
      {temporary && <rect className="event-band" x={x(6)} y="27" width={x(12) - x(6)} height="164" />}
      {[0, 1, 2, 3, 4].map(tick => <g key={tick}>
        <line x1={x(0)} x2={x(36)} y1={y(interval * tick)} y2={y(interval * tick)} className="gridline" />
        <text x="69" y={y(interval * tick) + 4} textAnchor="end">{number.format(interval * tick)}</text>
      </g>)}
      {ticks.map(tick => <text key={tick} x={x(tick)} y="213" textAnchor="middle">{tick}</text>)}
      <text x="399" y="229" textAnchor="middle">Mes</text>
      <line x1={x(month)} x2={x(month)} y1="27" y2="191" className="cursor-line" />
      <polyline points={points(observed)} className="series experiment-line" />
      <polyline points={points(baseline)} className="series reference-line" />
      <circle cx={x(month)} cy={y(observed[month])} r="5" className="plot-point" />
    </svg>
    {temporary && <p className="event-key small"><i aria-hidden="true" /> Perturbación activa del mes 6 al 12 (excluido)</p>}
    <p className="chart-reading" data-group={group}>Mes {month} · {organisms[group].name} <span>Referencia <b>{formatReading(baseline[month], metric)}</b> · Experimento <b>{formatReading(observed[month], metric)}</b> {unit}</span></p>
    <details className="disclosure">
      <summary>Ver tabla de la serie mensual</summary>
      <div className="table-scroll" tabIndex={0} role="region" aria-label="Serie mensual desplazable">
        <table>
          <caption>{organisms[group].name} · {unit} · meses 0–36</caption>
          <thead><tr><th scope="col">Mes</th><th scope="col">Referencia</th><th scope="col">Experimento</th><th scope="col">Variación</th></tr></thead>
          <tbody>{baseline.map((value, index) => <tr key={index} aria-current={index === month ? 'true' : undefined}>
            <th scope="row">{index}</th><td>{formatReading(value, metric)}</td><td>{formatReading(observed[index], metric)}</td><td>{variation(observed[index], value)}</td>
          </tr>)}</tbody>
        </table>
      </div>
    </details>
  </section>
}

export function CensusTable({ baseline, current, group }: {
  baseline: MonthlySample
  current: MonthlySample
  group: StateId
}) {
  return <section className="card census" aria-labelledby="census-title">
    <div className="panel-title"><span className="eyebrow">DATOS DEL MES {current.month}</span><h2 id="census-title">Censos y biomasa</h2></div>
    <div className="table-scroll" tabIndex={0} role="region" aria-label="Censos y biomasa desplazables">
      <table>
        <caption>Mes {current.month}. Censos estimados en 100 km² virtuales. Biomasa seca equivalente en kg/km².</caption>
        <thead><tr>
          <th scope="col">Grupo</th><th scope="col">Biomasa ref.</th><th scope="col">Biomasa exp.</th>
          <th scope="col">Censo ref.</th><th scope="col">Censo exp.</th><th scope="col">Variación</th>
        </tr></thead>
        <tbody>{[...groups, 'T' as const].map(id => <tr key={id} data-group={id} className={id === group ? 'selected-row' : undefined}>
          <th scope="row">{organisms[id].name}</th>
          <td>{number.format(baseline.biomass[id])}</td><td>{number.format(current.biomass[id])}</td>
          <td>{isAnimal(id) ? formatReading(baseline.census[id], 'census') : '—'}</td>
          <td>{isAnimal(id) ? formatReading(current.census[id], 'census') : '—'}</td>
          <td>{variation(current.biomass[id], baseline.biomass[id])}</td>
        </tr>)}</tbody>
      </table>
    </div>
    <p className="muted small">Variación porcentual respecto a la referencia en el mismo mes. El censo es aproximado. Menos de un individuo indica biomasa positiva.</p>
  </section>
}
