import { useCallback, useEffect, useState } from 'react'
import { groups, simulate, simulateAnimals, type Animal, type Experiment, type StateId } from '../index.ts'
import { Ecosystem, FoodWeb } from './Ecosystem.tsx'
import ExperimentForm, { describe } from './ExperimentForm.tsx'
import { Dehesa } from './Dehesa.tsx'
import { formatReading, isAnimal, organisms, valueAt, variation } from './view.ts'
import { CensusTable, Chart } from './Results.tsx'

import { AnimalControls, noEdits, type Edits } from './AnimalControls.tsx'

const reference = simulate()
const lastMonth = reference.length - 1
const speeds = [0.5, 1, 2, 4]

export default function App() {
  const [experiment, setExperiment] = useState<{ event: Experiment; series: ReturnType<typeof simulate> }>()
  const [direct, setDirect] = useState<{ edits: Edits; series: ReturnType<typeof simulate>; id: Animal; direction: number }>()
  const [month, setMonth] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [group, setGroup] = useState<StateId>('C')
  const [view, setView] = useState<'3d' | '2d'>('3d')
  const [graphicsFault, setGraphicsFault] = useState(false)
  const [motion, setMotion] = useState(true)
  const [projection, setProjection] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const fallback = useCallback(() => { setGraphicsFault(true); setView('2d') }, [])
  const series = direct?.series ?? experiment?.series ?? reference
  const running = playing && month < lastMonth

  useEffect(() => {
    if (!running) return
    const timer = window.setTimeout(() => setMonth(current => Math.min(current + 1, lastMonth)), 1000 / speed)
    return () => window.clearTimeout(timer)
  }, [running, month, speed])

  useEffect(() => {
    const sync = () => setFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])

  async function toggleProjection() {
    if (projection && document.fullscreenElement) await document.exitFullscreen().catch(() => undefined)
    setProjection(!projection)
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined)
    else void document.getElementById('contenido')?.requestFullscreen?.().catch(() => undefined)
  }

  function restart() {
    setPlaying(false)
    setMonth(0)
  }

  function changeAnimal(id: Animal, direction: number) {
    const edits = { ...(direct?.edits ?? noEdits) }
    edits[id] += direction
    setDirect({ edits, series: simulateAnimals(edits), id, direction })
    setExperiment(undefined)
    setGroup(id)
    restart()
  }

  return <>
    <a className="skip" href="#contenido">Saltar al simulador</a>
    <header className="masthead">
      <div className="shell header-layout">
        <a className="brand" href="#contenido"><span className="brand-icon" aria-hidden="true">◈</span> EcoLab</a>
        <nav aria-label="Secciones del simulador">
          <a href="#resultados">Resultados</a><a href="#red">Red trófica</a><a href="#ayuda">Ayuda</a>
        </nav>
      </div>
    </header>
    <main id="contenido" tabIndex={-1} className={projection ? "shell projection" : "shell"}>
      <div className="page-title">
        <div><h1>Dinámica de poblaciones</h1><p>Explora cómo responde una red trófica mediterránea a un cambio ecológico.</p></div>
        <div className="presentation-actions">
          <button type="button" onClick={toggleProjection}>{projection ? 'Salir de proyección' : 'Modo proyección'}</button>
          {projection && <button type="button" onClick={toggleFullscreen}>{fullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}</button>}
        </div>
        <div className="view-switch" role="group" aria-label="Vista del ecosistema">
          <button type="button" aria-pressed={view === '3d'} disabled={graphicsFault} onClick={() => setView('3d')}>Vista 3D</button>
          <button type="button" aria-pressed={view === '2d'} onClick={() => setView('2d')}>Vista 2D</button>
        </div>
      </div>
      {graphicsFault && <p className="graphics-notice" role="status">WebGL no está disponible. EcoLab continúa en la vista 2D.</p>}
      <div className="workspace">
        {view === '3d'
          ? <Dehesa direct={direct} baseline={reference[month]} current={series[month]} selected={group} onSelect={setGroup} onFault={fallback} motion={motion} onMotion={setMotion} />
          : <Ecosystem baseline={reference[month]} current={series[month]} selected={group} onSelect={setGroup} />}
        <aside className="edit-tools">
          <AnimalControls edits={direct?.edits ?? noEdits} reference={reference[0]} onEdit={changeAnimal} />
          <details className="advanced"><summary>Modo avanzado</summary><p>Aplicar un modo sustituye el experimento del otro.</p>
        <ExperimentForm onApply={event => {
          const calculated = simulate(event)
          setDirect(undefined)
          setExperiment({ event, series: calculated })
          restart()
        }} /></details>
        </aside>
      </div>
      <section className="card timeline" aria-labelledby="time-title">
        <div className="timeline-top">
          <h2 id="time-title">Tiempo de simulación</h2>
          <span className="month-chip">Mes {month} <span>de 36</span></span>
        </div>
        <div className="timeline-controls">
          <button type="button" className="primary" onClick={() => setPlaying(true)} disabled={running || month === lastMonth}>▶ Iniciar</button>
          <button type="button" onClick={() => setPlaying(false)} disabled={!running}>Pausar</button>
          <button type="button" disabled={month === lastMonth} onClick={() => {
            setPlaying(false)
            setMonth(current => Math.min(current + 1, lastMonth))
          }}>Avanzar un mes</button>
          <button type="button" onClick={restart}>Reiniciar</button>
          <button type="button" onClick={() => { setDirect(undefined); setExperiment(undefined); restart() }}>Restaurar referencia</button>
          <label className="speed">Velocidad<select value={speed} onChange={event => setSpeed(Number(event.target.value))}>
            {speeds.map(rate => <option key={rate} value={rate}>×{rate.toLocaleString('es-ES')}</option>)}
          </select></label>
        </div>
        <label className="timeline-slider">
          <span>Mes activo</span><input type="range" min={0} max={lastMonth} value={month} onChange={event => {
            setPlaying(false)
            setMonth(Number(event.target.value))
          }} />
        </label>
        <div className="range-labels timeline-ticks" aria-hidden="true"><span>0</span><span>6</span><span>12</span><span>18</span><span>24</span><span>30</span><span>36</span></div>
        <p className="status" role="status">{direct ? `Experimento básico · Cambios iniciales: ${Object.entries(direct.edits).filter(([,n]) => n).map(([id,n]) => organisms[id as Animal].name + " " + (n > 0 ? "+" : "") + n).join(", ") || "sin diferencias"}` : experiment
          ? `Experimento activo · ${describe(experiment.event)} · ${experiment.event.kind === 'abundance' ? 'Mes 0' : 'Meses 6 a 12 (excluido)'}`
          : 'Escenario de referencia · Sin modificación aplicada'}</p>
      </section>
      {projection && <section className="projection-summary" aria-label="Resumen de poblaciones">
        {groups.map(id => {
          const metric = isAnimal(id) ? 'census' : 'biomass'
          const actual = valueAt(series[month], id, metric)
          const base = valueAt(reference[month], id, metric)
          return <button key={id} type="button" aria-pressed={group === id} onClick={() => setGroup(id)}>
            <strong>{organisms[id].name}</strong>
            <b>{formatReading(actual, metric)} <small>{metric === 'census' ? 'ind.' : 'kg/km²'}</small></b>
            <span>{formatReading(base, metric)} ref. · {variation(actual, base)}</span>
          </button>
        })}
      </section>}
      <div className="results-layout">
        <Chart reference={reference} experiment={series} month={month} group={group} onSelect={setGroup}
          temporary={Boolean(experiment && experiment.event.kind !== 'abundance')} />
        <CensusTable baseline={reference[month]} current={series[month]} group={group} />
      </div>
      <FoodWeb />
      <section id="ayuda" className="card help" aria-labelledby="help-title">
        <h2 id="help-title">Cómo usar EcoLab</h2>
        <ol>
          <li>Usa + y − para ajustar los animales iniciales. En modo avanzado, selecciona un parámetro, el organismo o enlace y un valor. Aplica el experimento para volver al mes 0 con esa modificación.</li>
          <li>Inicia la reproducción, avanza mes a mes o usa el control de mes activo. Reiniciar conserva el experimento. Restaurar referencia elimina la modificación.</li>
          <li>Elige un grupo para comparar las curvas o consulta las tablas. La biomasa seca se mide en kg/km² y los censos animales son estimaciones para 100 km² virtuales.</li>
        </ol>
        <p>La capacidad K representa el límite del recurso en el crecimiento logístico. La mortalidad adicional se expresa por mes. El coeficiente a regula la intensidad de consumo vegetal, depredación animal o consumo de detrito, según el enlace.</p>
        <p>Los parámetros son didácticos y la red es parcial. Las simulaciones ilustran el modelo matemático.</p>
      </section>
    </main>
    <footer><div className="shell"><strong>EcoLab</strong><span>Simulador educativo de dinámica poblacional</span></div></footer>
  </>
}
