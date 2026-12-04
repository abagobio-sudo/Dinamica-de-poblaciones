import { useCallback, useEffect, useState } from 'react'
import { simulate, simulateUnits, type Animal, type Experiment, type StateId } from '../index.ts'
import { Ecosystem, FoodWeb } from './Ecosystem.tsx'
import ExperimentForm, { describe } from './ExperimentForm.tsx'
import { Dehesa } from './Dehesa.tsx'
import { formatReading, isAnimal, organisms, valueAt, variation } from './view.ts'
import { CensusTable, Chart } from './Results.tsx'

import { referenceUnits, unitBiomass } from '../data/units.ts'
import { AnimalControls } from './AnimalControls.tsx'

const reference = simulate()
const lastMonth = reference.length - 1
const speeds = [0.5, 1, 2, 4]

export default function App() {
  const [experiment, setExperiment] = useState<{ event: Experiment; series: ReturnType<typeof simulate> }>()
  const [direct, setDirect] = useState<{ units: Record<Animal,number>; series: ReturnType<typeof simulate>; id: Animal; direction: number }>()
  const [metricPreference,setMetricPreference]=useState<'census'|'biomass'>('biomass')
  const [panel,setPanel]=useState('')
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


  const focusSheet=useCallback((node:HTMLElement|null)=>node?.focus({preventScroll:true}),[])
  function closePanel(){
    setPanel('')
    document.querySelector<HTMLButtonElement>('.journal nav [aria-expanded=true]')?.focus()
  }
  const initialEvent=experiment?.event
  const units=direct?.units ?? (initialEvent?.kind==='abundance'
    ? {...referenceUnits,[initialEvent.group]:referenceUnits[initialEvent.group]*initialEvent.factor}
    : referenceUnits)
  function changeAnimal(id:Animal,direction:number){
    const changed={...units,[id]:units[id]+direction}
    setDirect({units:changed,series:simulateUnits(changed),id,direction})
    setGroup(id); setExperiment(undefined); restart()
  }
  const metric=isAnimal(group)?'census':'biomass'
  const reading=valueAt(series[month],group,metric)
  const base=valueAt(reference[month],group,metric)
  return <>
    <a className="skip" href="#contenido">Saltar al simulador</a>
    <main id="contenido" tabIndex={-1} className={'station'+(projection?' classroom':'')}>
      <header className="station-head"><div className="wordmark"><span aria-hidden="true">❧</span> EcoLab</div>
      <h1>Simulador de ecosistemas</h1>
      <div className="head-actions"><button onClick={toggleProjection}>{projection?'Salir de proyección':'Modo proyección'}</button>
      <button onClick={toggleFullscreen}>{fullscreen?'Salir de pantalla completa':'Pantalla completa'}</button></div></header>
      {graphicsFault && <p className="graphics-notice" role="status">WebGL no está disponible. EcoLab continúa en la vista 2D.</p>}
      <div className="arena">
        {view==='3d'? <Dehesa baseline={reference[month]} current={series[month]} selected={group} onSelect={setGroup} onFault={fallback} motion={motion} onMotion={setMotion}/>:
        <Ecosystem baseline={reference[month]} current={series[month]} selected={group} onSelect={setGroup}/>}
        <aside className="journal">
          <div className="view-switch"><button disabled={graphicsFault} aria-pressed={view==='3d'} onClick={()=>setView('3d')}>Vista 3D</button><button aria-pressed={view==='2d'} onClick={()=>setView('2d')}>Vista 2D</button></div>
          <div className="specimen"><span className="eyebrow">OBSERVACIÓN</span><select className="inspect-select" aria-label="Organismo observado" value={group} onChange={e=>setGroup(e.target.value as StateId)}>{(Object.keys(organisms) as StateId[]).map(id=><option key={id} value={id}>{organisms[id].name}</option>)}</select>
          <b>{formatReading(reading,metric)} <small>{metric==='census'?'ind. estimados':'kg/km²'}</small></b><p>{variation(reading,base)} respecto a la referencia</p>
          {isAnimal(group)&&<p>1 figura = {unitBiomass(group).toLocaleString('es-ES',{maximumFractionDigits:4})} kg/km² · {(100/referenceUnits[group]).toLocaleString("es-ES")} % de la biomasa inicial.</p>}<p className="event-reading">{experiment ? describe(experiment.event) : direct ? "Experimento de poblaciones" : "Escenario de referencia"}</p></div>
          <nav aria-label="Cuaderno de campo">{['Gráficas','Datos','Red trófica','Experimento avanzado','Ayuda'].map(label=><button key={label} aria-expanded={panel===label} onClick={()=>setPanel(panel===label?'':label)}>{label}<span aria-hidden="true"> ↗</span></button>)}</nav>
        </aside>
      </div>
      <div className="dock-title"><h2>Poblaciones</h2><p>{month>0?'Al editar empezarás un nuevo experimento en el mes 0.': 'Cada figura representa un grupo. Usa + y − para ajustar su biomasa inicial.'}</p></div>
      <AnimalControls units={units} current={series[month]} baseline={reference[month]} onEdit={changeAnimal}/>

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
        
        <p className="status" role="status">{direct ? 'Experimento básico · Poblaciones iniciales modificadas' : experiment
          ? `Experimento activo · ${describe(experiment.event)} · ${experiment.event.kind === 'abundance' ? 'Mes 0' : 'Meses 6 a 12 (excluido)'}`
          : 'Escenario de referencia · Sin modificación aplicada'}</p>
      </section>
      {panel && <section ref={focusSheet} onKeyDown={e=>{if(e.key==="Escape") closePanel()}} tabIndex={-1} className="sheet" aria-label={panel}><div className="sheet-title"><h2>{panel}</h2><button onClick={closePanel}>Cerrar panel</button></div>
        {panel==='Gráficas'&&<>        <Chart preference={metricPreference} setPreference={setMetricPreference} reference={reference} experiment={series} month={month} group={group} onSelect={setGroup}
          temporary={Boolean(experiment && experiment.event.kind !== 'abundance')} />
</>}
        {panel==='Datos'&&<CensusTable baseline={reference[month]} current={series[month]} group={group}/>}
        {panel==='Red trófica'&&<FoodWeb/>}
        {panel==='Experimento avanzado'&&<div className="advanced"><p>Aplicar un modo sustituye el experimento del otro.</p>
        <ExperimentForm onApply={event => {
          const calculated = simulate(event)
          setDirect(undefined)
          setExperiment({ event, series: calculated })
          restart()
        }} /></div>}
        {panel==='Ayuda'&&<div className="card"><p>Ajusta los grupos en el mes 0, pulsa Iniciar y compara sus cambios. Reiniciar conserva el experimento. Restaurar referencia recupera las poblaciones originales.</p><p>Gira con un dedo o arrastrando. Usa la rueda para acercarte y el botón derecho o dos dedos para desplazar la vista. Ver todo encuadra la plataforma desde el lado actual.</p><p>Las figuras se redondean al grupo entero más cercano. Datos conserva la biomasa y el censo estimado para los 100 km² virtuales. La animación ilustra desplazamientos habituales de cada especie.</p></div>}
      </section>}
    </main>
  </>
}
