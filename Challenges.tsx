import {store,checkGame} from './storage.ts'
import {lessons} from './lessons'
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
const titles=['Un bosque sin depredadores','¿Dónde están los conejos?','El bosque se seca','Vuelve la lluvia',"Una invasión de ratones","El bosque pierde sus lechuzas","Demasiados conejos","El misterio de los zorros","Una ola de calor","Un bosque más lluvioso","Conviértete en ecólogo"]
const questions=[
 '¿Qué pasará con los conejos, los ratones y su alimento si desaparecen los tres depredadores?',
 'Una enfermedad ha reducido a la mitad los conejos. ¿Cómo afectará a los linces y a los zorros?',
 'Si apenas llueve durante 30 meses, ¿qué cambiará primero en el bosque?',
 'Han pasado 30 meses de sequía. Al volver la lluvia, ¿qué se recuperará primero?'
,"Con el doble de ratones, ¿qué pasará con las bellotas y con quienes comen ratones?","Si desaparecen las lechuzas, ¿cómo cambiarán los ratones y los zorros?","Con el doble de conejos, ¿habrá hierba para todos al cabo de cinco años?","Sin zorros, ¿qué cambiará en las presas y en los demás depredadores?","Si hace más calor y llueve lo mismo, ¿qué pasará con el agua y los animales?","Si llueve el doble, ¿cambiarán a la vez el agua, las plantas y los animales?","Elige qué cambiarás. ¿Qué esperas observar y por qué?"]
const tasks=['Usa − para dejar a cero zorros, linces y lechuzas.','Usa − para pasar de 8 a 4 figuras de conejo.','Baja la lluvia al 10 %. Mantén 20 °C.','Devuelve la lluvia al 100 % desde el mes 30.',"Usa + para pasar de 10 a 20 figuras de ratón.","Usa − hasta dejar a cero las lechuzas.","Usa + para pasar de 8 a 16 figuras de conejo.","Usa − hasta dejar a cero los zorros.","Sube a 35 °C. La lluvia se mantiene al 100 %.","Sube la lluvia al 200 %. Se mantienen los 20 °C.","Elige un cambio para el mes 0. Todo lo demás parte de la referencia."]

const watched:Group[][]=[['C','R','P','E'],['P','C','Z','X'],['P','E','C','R'],['P','E','C','Z'],["R","E","Z","L"],["R","E","Z"],["C","P","Z","X"],["C","R","X","L"],["P","E","C","Z"],["P","E","C","Z"],["C","P","Z","X"]]
const stops=[[12,30,60],[12,30,60],[1,12,30],[31,42,60],[12,30,60],[12,30,60],[12,24,60],[12,30,60],[6,30,60],[6,30,60],[6,30,60]]
if(stops.length!==titles.length)throw new Error("Faltan paradas de observación")
const concepts=['Regulación de las presas','Dependencia alimentaria','Agua y sequía','Ritmos de recuperación','Alimento limitado','Presas compartidas','Límites del crecimiento','Efectos indirectos','Calor y agua','Tiempo de respuesta','Investigación libre']
const variables=['C','R','Z','L','X','temperatura','lluvia'] as const
const focus:Group[][]=[['C','P','Z','X'],['R','E','Z','L'],['Z','C','R','L'],['L','R','E','Z'],['X','C','P','Z'],['P','E','C','Z'],['P','E','C','Z']]
const phases=['Predice','Experimenta','Observa','Reflexiona','Aprende']
type Units=Record<Animal,number>
function key(id:number){return 'ecolab.f05c.reto.'+(id+1)}
function completed(id:number){
 try{const r=JSON.parse(store.getItem(key(id))??'null');return r?.completed||r?.history?.some((a:{completed:boolean})=>a.completed)}catch{return false}
}

export function Challenges({exit}:{exit:()=>void}){
 const [index,select]=useState(-1)
 const [attempt,repeat]=useState(0)
 if(index<0)return <main className="welcome"><header><b>❧ EcoLab</b><button onClick={exit}>Menú principal</button></header>
 <h1>Retos ecológicos</h1><p>Elige cualquier nivel. Puedes repetir cada investigación. Escribe tus ideas sin incluir datos personales.</p>
 {['Inicial','Intermedio','Avanzado'].map((level,n)=><section key={level} className="level"><h2>{level}</h2>
 <nav aria-label={level} className="challenge-list">{titles.map((t,i)=>(i<3?0:i<7?1:2)===n&&<button key={t} onClick={()=>select(i)}><strong>{i===10?'Final':i+1}. {t}</strong><small>{concepts[i]} · 3–5 min</small><small>{completed(i)?'✓ Completado · Repetir':'Pendiente'}</small></button>)}</nav></section>)}</main>
 return <Activity key={index+'-'+attempt} id={index} back={()=>select(-1)} reset={()=>{repeat(attempt+1)}}/>
}

function Activity({id,back,reset}:{id:number;back:()=>void;reset:()=>void}){
 const start=id===3?30:0
 const [month,seek]=useState(start)
 const [phase,setPhase]=useState(0)
 const [prediction,predict]=useState('')
 const [answer,explain]=useState('')
 const [attemptId]=useState(()=>crypto.randomUUID())
 const [date]=useState(()=>new Date().toISOString())
 const [locked,lock]=useState(false)
 const [rating,rate]=useState('')
 const [done,finish]=useState(false)
 const lesson=lessons[id]
 const choices=id===10?['Puedo interpretar y justificar mis resultados.','Puedo interpretarlos, pero me cuesta justificarlos.','Necesito practicar cómo interpretar mis resultados.']:['Mi explicación era correcta.','Mi explicación era parcialmente correcta.','Necesito revisar este concepto.']
 useEffect(()=>{document.querySelector('.guide')?.scrollTo(0,0)},[phase,done])
 const [saved,setSaved]=useState(true)
 const [units,change]=useState<Units>({...referenceUnits})
 const [rain,setRain]=useState(id===3?10:100)
 const [temperature,heat]=useState(20)
 const [variable,choose]=useState(0)
 const chosen=variables[variable]
 const rows=id===10?focus[variable]:watched[id]
 const [view,setView]=useState(true)
 const [motion,setMotion]=useState(true)
 const [fault,setFault]=useState(false)
 const [playing,play]=useState(false)
 const [group,select]=useState<StateId>(watched[id][0])
 const [data,show]=useState(false)
 const focusData=useCallback((el:HTMLElement|null)=>el?.focus(),[])
 function closeData(){show(false);document.getElementById('review-data')?.focus()}
 const [checkpoint,advance]=useState(0)
 const fallback=useCallback(()=>{setFault(true);setView(false)},[])
 const series=useMemo(()=>{
   const climate=id===3?[{from:0,until:30,temperature:20,rain:.1}]:[]
   if(id>=2)climate.push({from:start,until:60,temperature,rain:rain/100})
   return simulateClimate(climate,units)
 },[id,rain,start,units,temperature])
 const current=series[month]
 const target=stops[id][checkpoint]
 const ready=[units.Z+units.X+units.L===0,units.C===4,rain===10,rain===100,units.R===20,units.L===0,units.C===16,units.Z===0,temperature===35,rain===200,temperature!==20||rain!==100||Object.keys(units).some(k=>units[k as Animal]!==referenceUnits[k as Animal])][id]
 const allowed:Animal[]=id===0?['Z','X','L']:id===1?['C']:id===4?['R']:id===5?['L']:id===6?['C']:id===7?['Z']:[]
 const editable=phase===1
 const delta=(k:Group,m:number)=>variation(series[m].biomass[k],baseline[m].biomass[k])
 const water=(m:number)=>Math.round(100*series[m].climate.water)+' %'
 useEffect(()=>{
   if(!playing)return
   if(month>=target){play(false);return}
   const timer=setTimeout(()=>seek(month+1),360)
   return ()=>clearTimeout(timer)
 },[playing,month,target])
 function record(revealed=false,selfAssessment=rating,completed=false){
   const results=phase>=2?stops[id].filter(m=>m<=month||phase>2).map(m=>({
     month:m,water:series[m].climate.water,biomass:series[m].biomass,census:series[m].census,
     reference:baseline[m].biomass
   })):[]
   const entry={challengeId:id+1,attemptId,date,prediction,
     experiment:phase>0?{units,rain,from:start,temperature,variable:id===10?chosen:undefined,previousDroughtMonths:start}:null,
     results,answer,feedback:revealed?lesson.text:'',selfAssessment,completed}
   try{
     const old=JSON.parse(store.getItem(key(id))||'null')
     const {history=[],...previous}=old??{}
     if(old&&previous.attemptId!==attemptId)history.push(previous)
     store.setItem(key(id),JSON.stringify({...entry,history}))
     setSaved(true)
   }catch{setSaved(false)}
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
 <small>Paso {phase+1} de 5 · Reto {id+1}</small><progress max="5" value={phase+1}/><h2>{phases[phase]}</h2>
 {fault&&<small>WebGL no disponible. Vista 2D activa.</small>}
 {!saved&&<p>Este navegador impide guardar el registro local.</p>}
 {phase===0&&<>{id===10&&<select aria-label="Variable" value={variable} onChange={e=>{choose(+e.target.value);select(focus[+e.target.value][0]);predict('')}}>{variables.map((v,i)=><option key={v} value={i}>{v==='temperatura'?'Temperatura':v==='lluvia'?'Lluvia':organisms[v].name}</option>)}</select>}<label>{questions[id]}<textarea aria-label="Mi predicción" maxLength={600} value={prediction} onChange={e=>predict(e.target.value)}/></label>
 <button disabled={!prediction.trim()} onClick={()=>{record();setPhase(1)}}>Guardar predicción</button></>}
 {phase===1&&<><p>{tasks[id]}</p>{id===10&&<div>{[-1,1].map(sign=><button key={sign} onClick={()=>{
 if(chosen==='temperatura')heat(sign<0?15:30)
 else if(chosen==='lluvia')setRain(sign<0?50:150)
 else change({...units,[chosen]:referenceUnits[chosen]*(1+sign*.5)})
 }}>{chosen==='temperatura'?'Temperatura '+(sign<0?15:30)+' °C':(chosen==='lluvia'?'Lluvia':organisms[chosen].name)+' al '+(sign<0?50:150)+' %'}</button>)}<p>{temperature} °C · Lluvia {rain} %</p></div>}
 {id===8&&<label>Temperatura · {temperature} °C<input type="range" min="20" max="35" step="1" value={temperature} onChange={e=>heat(+e.target.value)}/></label>}
 {[2,3,9].includes(id)&&<label>Lluvia · {rain} % · 20 °C<input type="range" min="0" max="200" step="10" value={rain} onChange={e=>setRain(+e.target.value)}/></label>}
 <button disabled={!ready} onClick={()=>{record();setPhase(2);play(true)}}>Iniciar simulación</button></>}
 {phase===2&&<><p>Agua disponible y variación de biomasa frente a la referencia. Las columnas indican meses.</p>
 <strong>Agua · {water(month)}</strong>
 <table><thead><tr><th>Grupo</th>{stops[id].map(m=><th key={m}>{m}</th>)}</tr></thead>
 <tbody><tr><th>Agua</th>{stops[id].map(m=><td key={m}>{m<=month?water(m):"·"}</td>)}</tr>{rows.map(k=><tr key={k}><th>{organisms[k].icon} {organisms[k].name}</th>{stops[id].map(m=><td key={m}>{m<=month?delta(k,m):'·'}</td>)}</tr>)}</tbody></table>
 {month===target&&<button onClick={()=>{play(false);if(checkpoint===2){record();setPhase(3)}else {advance(checkpoint+1);play(true)}}}>{checkpoint===2?'Reflexionar':'Continuar al mes '+stops[id][checkpoint+1]}</button>}</>}
 {phase>=3&&<details><summary>Tu predicción</summary>{prediction}</details>}
 {phase===3&&<><label className="reflection">{lesson.question}<textarea aria-label="Mi reflexión" maxLength={600} readOnly={locked} value={answer} onChange={e=>explain(e.target.value)}/></label>
 {locked?<button onClick={()=>{record(true);setPhase(4)}}>Ver explicación</button>:<button disabled={!answer.trim()} onClick={()=>{record();lock(true)}}>Guardar reflexión</button>}</>}
 {phase===4&&<><details><summary>Tu reflexión</summary>{answer}</details>
 <p className="lesson">{lesson.text}</p>
 {done?<div role="status"><strong>Reto completado</strong><p>{rating}</p><button onClick={back}>Elegir otro reto</button></div>:<>
 <fieldset><legend>Autoevaluación · Sin nota</legend>{choices.map(option=><label key={option}><input type="radio" name="assessment" checked={rating===option} onChange={()=>{rate(option);record(true,option)}}/>{option}</label>)}</fieldset>
 <button disabled={!rating} onClick={()=>{record(true,rating,true);finish(true)}}>Finalizar reto</button></>}</>}
 </aside></div>
 <div className="dock-title"><h2>Poblaciones</h2><p>Mes {month} · Agua {water(month)} · Herbáceas y bellotas indican alimento accesible</p></div>
 <AnimalControls current={current} baseline={baseline[month]} units={units} editable={editable} allowed={allowed} onEdit={edit}/>
 <section className="timeline card"><div className="timeline-controls"><strong>Mes {month}</strong>
 {phase===2&&month<target&&<><button onClick={()=>play(!playing)}>{playing?'Pausar':'Reanudar'}</button><button onClick={()=>{play(false);seek(target)}}>Ir al mes {target}</button></>}
 {phase>=3&&<button id="review-data" aria-expanded={data} onClick={()=>{play(false);show(true)}}>Gráficas y censos</button>}</div>
 {phase>=3&&<label className="timeline-slider">Revisar mes<input type="range" min={start} max={stops[id][2]} value={month} onChange={e=>seek(+e.target.value)}/></label>}</section>
 {data&&<section aria-label="Gráficas y censos" tabIndex={-1} ref={focusData} className="sheet" onKeyDown={e=>{if(e.key==="Escape")closeData()}}><button onClick={closeData}>Cerrar panel</button>
 <Compare series={series.slice(0,stops[id][2]+1)} base={baseline} month={month}/>
 <WaterChart series={series.slice(0,stops[id][2]+1)} month={month}/><CensusTable baseline={baseline[month]} current={current} group={group}/></section>}
 </main>
}

