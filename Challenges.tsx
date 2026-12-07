import '../challenges.css'
import {useCallback,useEffect,useMemo,useState} from 'react'
import {simulateClimate} from '../core/climate.ts'
import {referenceUnits} from '../data/units.ts'
import type {Animal,StateId,Group} from '../index.ts'
import {Dehesa} from './Dehesa.tsx'
import {Ecosystem} from './Ecosystem.tsx'
import {AnimalControls} from './AnimalControls.tsx'
import {organisms,variation} from './view.ts'
import {WaterChart} from './WaterChart.tsx'
import {Compare} from './Compare.tsx'
import {CensusTable} from './Results.tsx'

const baseline=simulateClimate()
const titles=['Un bosque sin depredadores','¿Dónde están los conejos?','El bosque se seca','Vuelve la lluvia']
const questions=[
 '¿Qué pasará con los conejos, los ratones y su alimento si desaparecen los tres depredadores?',
 'Una enfermedad ha reducido a la mitad los conejos. ¿Cómo afectará a los linces y a los zorros?',
 'Si apenas llueve durante 30 meses, ¿qué cambiará primero en el bosque?',
 'Han pasado 30 meses de sequía. Al volver la lluvia, ¿qué se recuperará primero?'
]
const tasks=['Usa − para dejar a cero zorros, linces y lechuzas.','Usa − para pasar de 8 a 4 figuras de conejo.','Baja la lluvia al 10 %. Mantén 20 °C.','Devuelve la lluvia al 100 % desde el mes 30.']
const prompts=['¿Qué frena el crecimiento de las presas aunque ya no haya depredadores?','¿Por qué los depredadores pueden tardar más en recuperarse que los conejos?','¿Cómo pasa el efecto de la sequía del agua a los animales?','¿Por qué los consumidores siguen cambiando cuando vuelve el agua?']
const watched:Group[][]=[['C','R','P','E'],['P','C','Z','X'],['P','E','C','R'],['P','E','C','Z']]
const stops=[[12,30,60],[12,30,60],[1,12,30],[31,42,60]]
const phases=['Predice','Experimenta','Observa','Explica']
type Units=Record<Animal,number>
function key(id:number){return 'ecolab.f05c.reto.'+(id+1)}
function completed(id:number){
 try{return !!JSON.parse(localStorage.getItem(key(id))??'null')?.completed}catch{return false}
}

export function Challenges({exit}:{exit:()=>void}){
 const [index,select]=useState(-1)
 const [attempt,repeat]=useState(0)
 if(index<0)return <main className="welcome"><header><b>❧ EcoLab</b><button onClick={exit}>Menú principal</button></header>
 <h1>Retos ecológicos</h1><p>Unos cinco minutos por reto. Escribe tus ideas sin incluir datos personales.</p>
 <nav className="challenge-list">{titles.map((t,i)=><button key={t} onClick={()=>select(i)}><strong>{i+1}. {t}</strong><small>{completed(i)?'Completado · Volver a practicar':questions[i]}</small></button>)}</nav></main>
 return <Activity key={index+'-'+attempt} id={index} back={()=>select(-1)} reset={()=>{try{localStorage.removeItem(key(index))}catch{}repeat(attempt+1)}}/>
}

function Activity({id,back,reset}:{id:number;back:()=>void;reset:()=>void}){
 const start=id===3?30:0
 const [month,seek]=useState(start)
 const [phase,setPhase]=useState(0)
 const [prediction,predict]=useState('')
 const [answer,explain]=useState('')
 const [feedback,finish]=useState('')
 const [saved,setSaved]=useState(true)
 const [units,change]=useState<Units>({...referenceUnits})
 const [rain,setRain]=useState(id===3?10:100)
 const [view,setView]=useState(true)
 const [motion,setMotion]=useState(true)
 const [fault,setFault]=useState(false)
 const [playing,play]=useState(false)
 const [group,select]=useState<StateId>(watched[id][0])
 const [data,show]=useState(false)
 const [checkpoint,advance]=useState(0)
 const fallback=useCallback(()=>{setFault(true);setView(false)},[])
 const series=useMemo(()=>{
   const climate=id===3?[{from:0,until:30,temperature:20,rain:.1}]:[]
   if(id>=2)climate.push({from:start,until:60,temperature:20,rain:rain/100})
   return simulateClimate(climate,units)
 },[id,rain,start,units])
 const current=series[month]
 const target=stops[id][checkpoint]
 const ready=[units.Z+units.X+units.L===0,units.C===4,rain===10,rain===100][id]
 const allowed:Animal[]=id===0?['Z','X','L']:id===1?['C']:[]
 const editable=phase===1
 const delta=(k:Group,m:number)=>variation(series[m].biomass[k],baseline[m].biomass[k])
 const water=(m:number)=>Math.round(100*series[m].climate.water)+' %'
 useEffect(()=>{
   if(!playing)return
   if(month>=target){play(false);return}
   const timer=setTimeout(()=>seek(month+1),360)
   return ()=>clearTimeout(timer)
 },[playing,month,target])
 function record(result=''){
   try{
    localStorage.setItem(key(id),JSON.stringify({prediction,experiment:phase>0?{units,rain,from:start,temperature:20,previousDroughtMonths:start}:null,answer,feedback:result,completed:!!result}))
    setSaved(true)
   }catch{setSaved(false)}
 }
 function conclude(){
   const result=[
    'Sin depredadores, al mes 12 los conejos cambian '+delta('C',12)+' y los ratones '+delta('R',12)+'. Al mes 30 quedan menos bellotas ('+delta('E',30)+'). Cada presa encuentra menos alimento al crecer su grupo. El crecimiento se frena y puede invertirse. Esto no implica siempre un colapso.',
    'Al mes 12 hay más hierba accesible ('+delta('P',12)+') porque comen menos conejos. El lince depende del conejo. El zorro también come ratones. Al mes 60 el conejo está en '+delta('C',60)+', el lince en '+delta('X',60)+' y el zorro en '+delta('Z',60)+'. Recuperar presas tarda en traducirse en nuevos depredadores.',
    'El agua baja primero, del '+water(0)+' al '+water(1)+' en un mes. Al mes 30 las herbáceas cambian '+delta('P',30)+' y los conejos '+delta('C',30)+'. Con menos agua se produce menos alimento y después cambian los consumidores.',
    'El agua pasa del '+water(30)+' al '+water(42)+' en doce meses. Al mes 60 la hierba está en '+delta('P',60)+' y los zorros en '+delta('Z',60)+'. Las plantas necesitan tiempo para crecer. Recuperar animales también requiere alimento y reproducción.'
   ][id]
   finish(result);record(result)
 }
 function edit(k:Animal,d:number){
   if(!editable||!allowed.includes(k))return
   change({...units,[k]:units[k]+d});select(k)
 }
 const shared={baseline:baseline[month],current,selected:group,onSelect:select}
 return <main className="station guided">
 <header className="station-head"><button onClick={back}>Todos los retos</button><h1>{titles[id]}</h1>
 <div className="head-actions"><button onClick={()=>setView(!view)} disabled={fault}>{view?'Vista 2D':'Vista 3D'}</button>
 <button onClick={reset}>Repetir reto</button></div></header>
 <div className="arena">{view?<Dehesa {...shared} motion={motion} onMotion={setMotion} onFault={fallback}/>:<Ecosystem {...shared}/>}
 <aside className="journal guide">
 <small>Paso {phase+1} de 4 · Reto {id+1}</small><progress max="4" value={phase+1}/><h2>{phases[phase]}</h2>
 {fault&&<small>WebGL no disponible. Vista 2D activa.</small>}
 {!saved&&<p>Este navegador impide guardar el registro local.</p>}
 {phase===0&&<><label>{questions[id]}<textarea aria-label="Mi predicción" maxLength={600} value={prediction} onChange={e=>predict(e.target.value)}/></label>
 <button disabled={!prediction.trim()} onClick={()=>{record();setPhase(1)}}>Guardar predicción</button></>}
 {phase===1&&<><p>{tasks[id]}</p>{id>=2&&<label>Lluvia · {rain} % · 20 °C<input type="range" min="0" max="200" step="10" value={rain} onChange={e=>setRain(+e.target.value)}/></label>}
 <button disabled={!ready} onClick={()=>{record();setPhase(2);play(true)}}>Iniciar simulación</button></>}
 {phase===2&&<><p>Agua disponible y cambios frente a la referencia por mes.</p>
 <strong>Agua · {water(month)}</strong>
 <table><thead><tr><th>Grupo</th>{stops[id].map(m=><th key={m}>{m}</th>)}</tr></thead>
 <tbody><tr><th>Agua</th>{stops[id].map(m=><td key={m}>{m<=month?water(m):"·"}</td>)}</tr>{watched[id].map(k=><tr key={k}><th>{organisms[k].icon} {organisms[k].name}</th>{stops[id].map(m=><td key={m}>{m<=month?delta(k,m):'·'}</td>)}</tr>)}</tbody></table>
 {month===target&&<button onClick={()=>{play(false);if(checkpoint===2)setPhase(3);else advance(checkpoint+1)}}>{checkpoint===2?'Explicar lo observado':'Continuar al mes '+stops[id][checkpoint+1]}</button>}</>}
 {phase===3&&<><details><summary>Tu predicción</summary>{prediction}</details><label>{prompts[id]}{!feedback&&<textarea aria-label="Mi explicación" maxLength={600} readOnly={!!feedback} value={answer} onChange={e=>explain(e.target.value)}/>}</label>
 {feedback?<div role="status"><details><summary>Tu respuesta</summary>{answer}</details><strong>Reto completado</strong><p>{feedback}</p></div>:<button disabled={!answer.trim()} onClick={conclude}>Contrastar explicación</button>}</>}
 </aside></div>
 <div className="dock-title"><h2>Poblaciones</h2><p>Mes {month} · Agua {water(month)} · Herbáceas y bellotas indican alimento accesible</p></div>
 <AnimalControls current={current} baseline={baseline[month]} units={units} editable={editable} allowed={allowed} onEdit={edit}/>
 <section className="timeline card"><div className="timeline-controls"><strong>Mes {month}</strong>
 {phase===2&&month<target&&<><button onClick={()=>play(!playing)}>{playing?'Pausar':'Reanudar'}</button><button onClick={()=>{play(false);seek(target)}}>Ir al mes {target}</button></>}
 {phase===3&&<button onClick={()=>{play(false);show(true)}}>Gráficas y censos</button>}</div>
 {phase===3&&<label className="timeline-slider">Revisar mes<input type="range" min={start} max={stops[id][2]} value={month} onChange={e=>seek(+e.target.value)}/></label>}</section>
 {data&&<section className="sheet"><button onClick={()=>show(false)}>Cerrar panel</button>
 <Compare series={series.slice(0,stops[id][2]+1)} base={baseline} month={month}/>
 <WaterChart series={series.slice(0,stops[id][2]+1)} month={month}/><CensusTable baseline={baseline[month]} current={current} group={group}/></section>}
 </main>
}
