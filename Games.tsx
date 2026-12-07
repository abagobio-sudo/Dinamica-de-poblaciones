import {useState} from 'react'
import {organisms} from './view.ts'
import {nodes,role,valid,names,describe,edges,items,check,titles,key,read,fresh,csv,shuffled,type Game,type Id} from './gameData.ts'
import '../games.css'

const intro=['Sigue el camino del alimento','Une las especies de la reserva','Distingue la vida y el entorno']
const icons=['🌿','🦉','💧']
const duration=['3–5','5–7','2–3']
const tasks=['Elige un alimento y luego el ser vivo que lo consume.','Crea una cadena de tres tarjetas.','Construye una cadena de tres que termine en el zorro.']
const questions=[
 {text:'¿Qué presa comparten el zorro y la lechuza?',choices:['Ratón de campo','Conejo','Bellotas'],answer:0,why:'Del ratón salen flechas hacia los dos depredadores.'},
 {text:'Si escasean las bellotas, ¿por qué podría cambiar la población de lechuzas?',choices:['Las lechuzas comen bellotas','Puede cambiar el número de ratones','Las lechuzas producen bellotas'],answer:1,why:'Las bellotas alimentan al ratón y este alimenta a la lechuza. Es un efecto indirecto.'}]
function Icon({id}:{id:Id}){
 if(id==='E')return <svg viewBox="0 0 64 64" width="1em" height="1em" aria-hidden="true">
 <g transform="rotate(28 32 32)"><path d="M31 19Q29 8 36 4" stroke="#593c26" strokeWidth="5" fill="none"/>
 <path fill="#ae6028" d="M14 24Q13 51 32 61Q51 51 50 24Z"/>
 <path d="M20 30Q20 45 29 50" stroke="#f2b65b" strokeWidth="4" fill="none" strokeLinecap="round"/>
 <path fill="#644129" d="M10 27C8 6 56 6 54 27Q32 35 10 27"/>
 <path stroke="#9c7443" strokeWidth="3" d="M18 20l4 4 5-5 5 5 5-5 5 5 4-4" fill="none"/></g></svg>
 if(id==='X')return <svg viewBox="0 0 64 64" width="1em" height="1em" aria-hidden="true">
 <path fill="#302b24" d="M9 30L4 0L16 15L24 20H40L48 15L60 0L55 30Z"/>
 <path fill="#c9853e" d="M8 12L23 20Q32 16 41 20L56 12L53 32L62 41L54 40L58 50L43 48Q32 64 21 48L6 50L10 40L2 41L11 32Z"/>
 <path fill="#fff2d7" d="M6 35L23 38L32 43L41 38L58 35L47 47L32 57L17 47Z"/>
 <path fill="#382918" d="M14 29Q28 29 26 36Q19 37 14 29M50 29Q36 29 38 36Q45 37 50 29M26 41H38L32 47ZM25 21L28 28L30 20ZM34 20L36 28L39 21Z"/>
 <path d="M32 46V49M26 50L32 49L38 50" stroke="#392b20" strokeWidth="2" fill="none"/></svg>
 return <>{organisms[id].icon}</>
}
function Badge({id}:{id:Id}){
 return <><span aria-hidden="true"><Icon id={id}/></span><b>{names(id)}</b><small>{role(id)}</small></>
}
export function Games({exit}:{exit:()=>void}){
 const [active,set]=useState(-1)
 const [notice,say]=useState('')
 function download(){
  try{
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([csv()],{type:'text/csv;charset=utf-8'}))
   a.download='EcoLab-resultados.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
   say('CSV preparado con los 11 retos y los 3 juegos de este navegador.')
  }catch{say('No se pudo acceder a los registros locales. Revisa los permisos del navegador.')}
 }
 if(active>=0)return <Play game={active} back={()=>{set(-1);say('')}}/>
 return <main className="welcome games"><header><b>❧ EcoLab</b><button onClick={exit}>Menú principal</button></header>
 <h1>Juegos educativos</h1><p>Elige por dónde empezar. Puedes volver a los retos cuando quieras.</p>
 <nav className="game-list">{titles.map((t,i)=>{
 const g=read(i)
 return <button key={t} onClick={()=>set(i)}><span aria-hidden="true">{icons[i]}</span><small>{duration[i]} min</small><strong>{t}</strong><small>{intro[i]}</small><b>{g.done?'Ver resultados':g.log.length||g.connections.length||g.path.length?'Continuar':'Empezar'} →</b></button>
 })}</nav>
 <section className="export"><div><h2>Revisión docente</h2><p>Respuestas y resultados guardados en este navegador.</p></div><button onClick={download}>Exportar retos y juegos en CSV</button></section><p role="status">{notice}</p></main>
}

function Play({game,back}:{game:number;back:()=>void}){
 const [g,set]=useState(()=>read(game))
 const [from,pick]=useState<Id>()
 const [warning,warn]=useState(false)
 function save(patch:Partial<Game>,entry?:string){
  const next={...g,...patch}
  if(entry)next.log=[...g.log,entry]
  set(next)
  try{localStorage.setItem(key(game),JSON.stringify(next));warn(false)}catch{warn(true)}
 }
 function reset(){pick(undefined);save(fresh())}
 const size=g.round===0?2:3
 function path(next:Id[]){save({path:next,message:''})}
 function verify(){
  const error=check(g.path,g.round)
  const message=error||'¡Bien! '+describe(g.path)+'. Las flechas siguen la materia y la energía del alimento a quien lo consume.'
  save({message,correct:!error,done:!error&&g.round===2},describe(g.path)+' · '+(error||'Correcta'))
 }
 function connect(id:Id){
  if(!from){pick(id);return}
  pick(undefined)
  if(id===from)return
  const edge=from+'-'+id,label=describe([from,id])
  if(g.connections.includes(edge)){save({message:'Ese enlace ya está. Puedes quitarlo en la lista.'});return}
  const good=valid(from,id)
  const message=good?'Enlace correcto. '+label+'.':valid(id,from)?'Flecha invertida. Empieza por el alimento.':'Ese enlace no aparece en la dieta de EcoLab. Prueba con otra pareja.'
  save({connections:good?[...g.connections,edge]:g.connections,message},label+' · '+message)
 }
 const missing=edges.filter(e=>!g.connections.includes(e))
 const quiz=questions[g.quiz]
 const item=items[g.deck[g.index]]
 function classify(living:boolean){
  const ok=living===item[2]
  const message=(ok?'¡Correcto! ':'Revisa tu elección. ')+item[3]
  save({correct:ok,message,done:ok&&g.index===items.length-1},item[1]+' · '+(living?'Biótico':'Abiótico')+' · '+(ok?'Correcto':'Revisar'))
 }
 return <main className="games play">
 <header><button onClick={back}>← Juegos</button><strong>❧ EcoLab</strong><button onClick={reset}>Reiniciar juego</button></header>
 <div className="game-heading"><h1>{titles[game]}</h1><b>{g.done?'✓ Completado':game===0?'Cadena '+(g.round+1)+' de 3':game===1?g.connections.length+' de '+edges.length+' enlaces':'Tarjeta '+(g.index+1)+' de '+items.length}</b></div>
 {warning&&<p role="alert">El navegador no permite guardar. El progreso solo se conserva mientras juegas.</p>}
 {game===0&&<>
 <p>{tasks[g.round]} <strong>Alimento → consumidor.</strong> La flecha sigue la materia y la energía.</p>
 <div className="chain">{Array.from({length:size},(_,i)=>{
 const id=g.path[i]
 return <div key={i} className="slot">{i>0&&<strong aria-hidden="true">→</strong>}
 {id?<div className="placed"><Badge id={id}/>{!g.correct&&<div>
 <button disabled={!i} aria-label={'Mover a la izquierda '+names(id)} onClick={()=>{const a=[...g.path];a.splice(i,1);a.splice(i-1,0,id);path(a)}}>←</button>
 <button aria-label={'Retirar '+names(id)} onClick={()=>path(g.path.filter(k=>k!==id))}>Quitar</button></div>}</div>:<div className="empty">{i+1}</div>}</div>
 })}</div>
 {!g.correct&&<div className="bank">{g.order.map(id=><button key={id} aria-label={names(id)} disabled={g.path.includes(id)||g.path.length===size} onClick={()=>path([...g.path,id])}><Badge id={id}/></button>)}</div>}
 <p className="hint">La encina es productora. Sus bellotas son alimento. Los hongos y las bacterias descomponen restos sin vida.</p>
 </>}
 {game===1&&<>
 <p>Elige el alimento y después quién lo consume. Para cancelar, pulsa de nuevo el origen.</p>
 <div className="web-layout"><div className="web">
 <svg viewBox="0 0 900 450" preserveAspectRatio="none" aria-hidden="true"><defs><marker id="tip" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#21583f"/></marker></defs>
 {g.connections.map(e=>{
 const [a,b]=e.split('-').map(k=>nodes.indexOf(k as Id))
 const y=(i:number)=>75+150*Math.floor(i/3)
 const dy=y(b)-y(a)
 return <line key={e} x1={150+a%3*300+93} y1={y(a)+dy*.31} x2={150+b%3*300-99} y2={y(b)-dy*.33} stroke="#21583f" strokeWidth="4" markerEnd="url(#tip)"/>
 })}</svg>
 {nodes.map(id=><button key={id} aria-label={names(id)} aria-pressed={from===id} disabled={g.done||!missing.length} onClick={()=>connect(id)}><Badge id={id}/></button>)}</div>
 <aside><h2>{missing.length?'Tus flechas':'Red completa'}</h2>
 {g.connections.map(e=><button className="edge" key={e} disabled={g.done} aria-label={'Quitar '+e} onClick={()=>{pick(undefined);save({connections:g.connections.filter(k=>k!==e),message:'Enlace retirado.',quiz:0,correct:false},'Retirado '+e)}}>{describe(e.split('-') as Id[])} {!g.done&&'×'}</button>)}
 {missing.length>0&&<button onClick={()=>save({message:'Faltan '+missing.length+' enlaces. Busca quién se alimenta de '+names(missing[0].split('-')[0] as Id).toLowerCase()+'.'})}>Comprobar red</button>}
 </aside></div>
 {!missing.length&&!g.done&&<section className="quiz"><h2>{quiz.text}</h2>{quiz.choices.map((c,i)=><button key={c} disabled={g.correct} onClick={()=>{
 const ok=i===quiz.answer
 save({correct:ok,done:ok&&g.quiz===1,message:ok?'¡Bien! '+quiz.why:'Revisa las flechas que salen del ratón. Vuelve a intentarlo.'},quiz.text+' '+c+' · '+(ok?'Correcto':'Revisar'))
 }}>{c}</button>)}</section>}
 <p className="hint">Los detritos son restos sin vida. Los descomponedores se alimentan de ellos. Las bellotas son frutos de la encina.</p>
 </>}
 {game===2&&<section className="sort"><p>¿Es un ser vivo o un componente físico del entorno?</p>
 <div className="spec-card"><span aria-hidden="true">{item[1]==='Lince'?<Icon id="X"/>:item[0]}</span><h2>{item[1]}</h2></div>
 <button disabled={g.correct} onClick={()=>classify(true)}>Biótico · ser vivo</button><button disabled={g.correct} onClick={()=>classify(false)}>Abiótico · medio físico</button></section>}
 <section className="game-response"><p role="status">{from?'Desde '+names(from)+'. Elige el destino.':g.message||['Selecciona las tarjetas en orden.','Empieza por una tarjeta de la red.','Elige una de las dos categorías.'][game]}</p>
 {game===0&&!g.correct&&<button onClick={verify}>Comprobar cadena</button>}
 {g.correct&&!g.done&&<button onClick={()=>save({message:'',correct:false,...(game===0?{round:g.round+1,path:[],order:shuffled(nodes)}:game===1?{quiz:g.quiz+1}:{index:g.index+1})})}>Continuar</button>}
 {g.done&&<button onClick={reset}>Volver a jugar</button>}</section>
 <details open={g.done}><summary>Mis respuestas ({g.log.length})</summary><ol>{g.log.map((line,i)=><li key={i}>{line}</li>)}</ol></details>
 </main>
}
