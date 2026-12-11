import {store,checkGame} from './storage.ts'
import {useState} from 'react'
import atlas from '../assets/guia.png'
import {cards,base,modes,levels,tasks,exercise,inspect,label,tr,storage,progress,type Progress} from './chainData.ts'
import {shuffled} from './gameData.ts'
import '../chains.css'

export function Art({id}:{id:string}){
 const i=cards[id][4]
 if(i<16)return <span className="plate" aria-hidden="true" style={{backgroundImage:'url('+atlas+')',backgroundPosition:(i%4*100/3)+'% '+(Math.floor(i/4)*100/3)+'%'}}/>
 return <svg className="plate" viewBox="0 0 100 100" aria-hidden="true">{id==='W'?<>
 <ellipse cx="50" cy="86" rx="40" ry="7" fill="#c5e7ec"/><path d="M50 5C40 28 19 41 19 60a31 29 0 0 0 62 0C81 41 59 27 50 5" fill="#268eb6"/><path d="M43 34Q20 61 39 72" stroke="#bdeef9" strokeWidth="7" fill="none"/></>:id==='D'?<>
 <path d="M35 45L30 90H62L54 40" fill="#e3cc9f"/><path d="M5 50Q41 -29 87 50Q47 61 5 50" fill="#ad582b"/><path d="M69 73L67 93H80L78 71" fill="#ccb386"/><path d="M51 74Q71 28 96 74" fill="#935028"/></>:<>
 {[0,60,130].map((v,i)=><g key={v} transform={'rotate('+v+' 50 50)'}><path d="M50 90Q4 41 50 7Q86 53 50 90" fill={['#926337','#ba8025','#aa5029'][i]}/><path d="M50 95V20M50 55L34 39M50 65L65 48" stroke="#f3d294" fill="none" strokeWidth="2"/></g>)}</>}</svg>
}
function start(mode=0,num=0):Progress{
 const e=exercise(mode,num)
 let bank=shuffled(e.bank)
 if(bank.join('')===e.bank.join(''))bank=bank.reverse()
 return {mode,num,bank,path:e.start,checked:false,solved:[],log:[]}
}
const goals=['Ordena las tres tarjetas.','Elige solo las tarjetas que necesites.','Completa los huecos sin mover las tarjetas fijas.','Busca una ruta desde una planta hasta el último depredador.','Descubre qué falla y repara la cadena.']
const tips=['¿Qué ser vivo puede fabricar su alimento con luz?','Mira la dieta del último animal. ¿Qué presa podría ir delante?','Piensa en las dos flechas que tocan el hueco.','Empieza por una planta y busca un animal pequeño que se la coma.','Lee cada pareja en voz alta. ¿Quién se come a quién?']
export function Chains({back}:{back:()=>void}){
 const [g,set]=useState(()=>progress()??start())
 const [selected,pick]=useState('')
 const [hint,toggle]=useState(false)
 const [fail,warn]=useState(false)
 const {mode:m,num:n,path,bank}=g
 const ex=exercise(m,n)
 const report=inspect(path,m,n)
 const done=g.checked&&report.ok
 function save(next:Progress){
  set(next);pick('');try{store.setItem(storage,JSON.stringify(next));warn(false)}catch{warn(true)}
 }
 function change(mode:number,num:number){
  toggle(false)
  save({...start(mode,num),solved:g.solved,log:[...g.log,'Abrir '+modes[mode]+' '+(num+1)]})
 }
 const entry=(line:string)=>[...g.log,'ABCDE'[m]+(n+1)+' · '+line]
 function place(id:string,to:number){
  const from=path.indexOf(id)
  if(!bank.includes(id)||ex.locked[to]||ex.locked[from])return
  const next=[...path]
  if(from>=0)next[from]=path[to]
  next[to]=id
  save({...g,path:next,checked:false,log:entry((from>=0?'Intercambiar '+(from+1)+' con ':path[to]?'Sustituir '+label(path[to])+' en ':'Colocar en ')+(to+1)+' · '+label(id))})
 }
 function verify(){
  const title=modes[m]+' '+(n+1)
  const result=[...report.errors,...report.pairs.map(p=>p.text)].join(' ')
  checkGame('C',m,n,modes[m],report.ok,report.ok,report.ok?'':report.errors.join(' / ')||'Enlace incorrecto',path.map(label).join(' → ')+' · '+result)
  save({...g,checked:true,solved:report.ok?[...new Set([...g.solved,title])]:g.solved,log:entry(path.map(label).join(' → ')+' · '+(report.ok?'Resuelta':'Revisar')+' · '+result)})
 }
 return <main className="foodlab">
 <header><button onClick={back}>← Juegos</button><h1>Cadenas tróficas</h1><button onClick={()=>change(m,n)}>Reiniciar ejercicio</button></header>
 <nav aria-label="Modalidades de cadenas">{modes.map((name,i)=><button key={name} aria-pressed={i===m} onClick={()=>{if(m!==i)change(i,0)}}><small>{'ABCDE'[i]} · {levels[i]}</small>{name}</button>)}</nav>
 <section className="lesson"><div><h2>{goals[m]}</h2><p>Empieza por una planta. Cada flecha lleva materia y energía del alimento al consumidor.</p></div>
 <div className="variants">{tasks[m].map((_,i)=><button key={i} aria-label={'Ejercicio '+(i+1)} aria-pressed={n===i} onClick={()=>{if(i!==n)change(m,i)}}>{i+1}{g.solved.includes(modes[m]+' '+(i+1))?' ✓':''}</button>)}</div></section>
 {fail&&<p role="alert">No se ha podido guardar el progreso en este navegador.</p>}
 <section className="chain-space" aria-label="Cadena en construcción">
 <div className="track">{path.map((id,i)=><div className="segment" key={i}>
 {i>0&&<div className={'transfer '+(g.checked?report.pairs[i-1].ok?'pass':'wrong':'')}><strong>→</strong><span>sirve de alimento a</span>{g.checked&&<b>{report.pairs[i-1].ok?'✓':'!'} {i}</b>}</div>}
 <div className={'position '+(g.checked&&report.positions.includes(i)?'problem':'')}>
 <button className="target" data-pos={i} aria-label={'Posición '+(i+1)+' · '+label(id)} disabled={ex.locked[i]} aria-pressed={!!id&&selected===id}
 draggable={!!id&&!ex.locked[i]} onDragStart={e=>e.dataTransfer.setData('text/plain',id)}
 onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();place(e.dataTransfer.getData('text/plain'),i)}}
 onClick={()=>selected?selected===id?pick(''):place(selected,i):pick(id)}>
 {id?<><Art id={id}/><b>{label(id)}</b></>:<><strong>{i+1}</strong><span>Colocar aquí</span></>}</button>
 {done?<small>{tr[i]}</small>:ex.locked[i]?<small>Fija</small>:id?<button className="remove" aria-label={'Retirar '+label(id)} onClick={()=>save({...g,path:path.map((k,j)=>i===j?'':k),checked:false,log:entry('Retirar '+label(id)+' de '+(i+1))})}>× Quitar</button>:null}
 </div></div>)}</div>
 <div className="actions"><p role="status">{selected?label(selected)+' · Elige su posición o intercambia con otra tarjeta.':done?'¡Cadena resuelta! Los niveles corresponden a esta cadena.':g.checked?'Revisa las marcas y lee cada flecha.':'Arrastra o pulsa una tarjeta y después su destino.'}</p>
 <button onClick={()=>toggle(!hint)} aria-expanded={hint}>Pista</button>
 {done?<button className="check" onClick={()=>change(n+1<tasks[m].length?m:(m+1)%5,n+1<tasks[m].length?n+1:0)}>Siguiente ejercicio →</button>:<button className="check" onClick={verify}>Comprobar cadena</button>}</div>
 {hint&&<p className="tip">{tips[m]}</p>}
 {g.checked&&<div className="diagnosis" aria-live="polite">{report.errors.map((s,i)=><p className="bad" key={i}>{s}</p>)}{report.pairs.map((r,i)=><p className={r.ok?'good':'bad'} key={i}><b>{r.ok?'✓':'!'} Flecha {i+1}</b> · {r.text}</p>)}</div>}
 </section>
 <h2 className="banktitle">Banco de tarjetas <small>· {ex.size} eslabones</small></h2>
 <section className="deck" data-total={bank.length}>{bank.map(id=><button key={id} data-id={id} aria-pressed={selected===id} aria-label={label(id)} disabled={ex.locked[path.indexOf(id)]} draggable onDragStart={e=>e.dataTransfer.setData('text/plain',id)} onClick={()=>pick(selected===id?'':id)}><Art id={id}/><b>{label(id)}</b>{path.includes(id)&&<small>{path.indexOf(id)+1}</small>}</button>)}</section>
 <p className="scope">Catálogo del juego · Las especies adicionales no cambian las poblaciones del simulador.</p>
 <details><summary>Guía de campo · consulta las dietas</summary><div className="field">{Object.entries(cards).map(([k,c])=><article key={k}><Art id={k}/><div><b>{c[0]}</b> · <i>{c[1]}</i><p>{base.includes(k)?'EcoLab':'Juego'} · {c[2]}. {c[3]}</p></div></article>)}</div></details>
 <details><summary>Mis pasos · {g.solved.length} de 13 ejercicios resueltos</summary><ol>{g.log.map((line,i)=><li key={i}>{line}</li>)}</ol></details>
 </main>
}
