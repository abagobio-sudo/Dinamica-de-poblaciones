import {useState,useRef} from 'react'
import {student,session,change,clearProfile} from './storage'
import {start,save,option,results,status,type Attempt,type Kind} from './assessment'
import {questions} from './d09'
import {download} from './individual'
import '../learning.css'
const who=student?student+' · '+(session||'Sin sesión'):'Modo libre'
const notice='Los datos se guardan en este navegador. No se envían al profesor. Descarga tus resultados antes de dejar un ordenador compartido.'
export function Identity(){
 const ref=useRef<HTMLDialogElement>(null)
 return <><button className="profile" onClick={()=>ref.current?.showModal()}>{who} · {student?'Cambiar alumno':'Usar código'}</button>
 <dialog ref={ref} className="learn"><form onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);change(String(f.get('a')),String(f.get('s')))}}><h2>Identificación local</h2>
 <p>Usa solo códigos. No escribas datos personales. Respeta las mayúsculas.</p>
 <label>Código del alumno<input autoComplete="off" name="a" required pattern="[a-zA-Z0-9_\-]{1,30}" title="Hasta 30 letras, números, guiones o guiones bajos"/></label>
 <label>Grupo o sesión (opcional)<input autoComplete="off" name="s" pattern="[a-zA-Z0-9_\-]{1,30}" title="Hasta 30 letras, números, guiones o guiones bajos"/></label>
 <p>{notice}</p><nav><button className="go">Activar código</button><button type="button" onClick={()=>change('','')}>Modo libre</button><button type="button" onClick={()=>ref.current?.close()}>Cancelar</button></nav></form></dialog></>
}
function Chart(){
 const rows=[[0,100,100],[12,120.5,97.5],[30,149.2,87],[60,154.1,68]]
 return <figure><figcaption>Porcentaje respecto a la referencia (100 %)</figcaption>
 <svg viewBox="0 0 540 175" role="img" aria-label="Conejos en línea continua y herbáceas en línea discontinua. Datos en la tabla.">
 {[60,100,140,160].map(v=><g key={v}><text x="0" y={205-v*1.1}>{v}%</text><path d={'M53 '+(200-v*1.1)+'H440'} stroke="#b1bdb5"/></g>)}
 {[1,2].map(j=><g key={j}><polyline stroke={j===1?'#8f431b':'#196752'} strokeWidth="3" strokeDasharray={j===1?'':'7 4'} fill="none" points={rows.map(r=>(55+r[0]*6.4)+','+(200-r[j]*1.1)).join(' ')}/><text x="443" y={205-rows[3][j]*1.1}>{j===1?'Conejos':'Herbáceas'}</text></g>)}
 {rows.map(r=><text key={r[0]} x={50+r[0]*6.4} y="160">{r[0]}</text>)}<text x="475" y="160">Mes</text></svg>
 <details><summary>Ver datos</summary><table><thead><tr><th>Mes</th><th>Conejos (%)</th><th>Herbáceas (%)</th></tr></thead><tbody>{rows.map(r=><tr key={r[0]}>{r.map((v,i)=><td key={i}>{v.toLocaleString('es-ES')}</td>)}</tr>)}</tbody></table></details></figure>
}
export function Learning({back}:{back:()=>void}){
 const [a,set]=useState<Attempt|null>(null),[review,show]=useState(false),[error,warn]=useState('')
 function update(t:Attempt,submit=false){
 try{set(save(t,submit));show(false);warn('');if(!a||submit||review||a.index!==t.index)window.scrollTo(0,0)}catch{warn('No se pudo guardar. Comprueba el espacio y los permisos del navegador.')}
 }
 const {pre,post,diff,count,played,exercises}=results()
 function test(k:Kind){const t=start(k);t.end?set(t):update(t)}
 const i=a?.order[a.index]??0,q=questions[i],missing=10-Object.keys(a?.answers??{}).length
 const quit=()=>{set(null);show(false)}
 return <main className="learn"><header><b>❧ EcoLab</b><span>{who}</span><button onClick={a?quit:back}>{a?'Volver a resultados':'Menú principal'}</button></header>
 {error&&<p role="alert">{error}</p>}
 {!a?<><h1>Evaluación del aprendizaje</h1><p>Realiza la prueba inicial antes de experimentar y la final al terminar. Puedes salir y continuar con el mismo código.</p>
 <div className="twotests">{(['Pretest','Postest'] as Kind[]).map((k,j)=>{
 const t=j?post:pre
 return <section key={k}><small>{k} · {status(t)}</small><h2>Evaluación {j?'final':'inicial'}</h2>
 <p>{t?.end?t.score+' / 10 puntos':t?Object.keys(t.answers).length+' de 10 respondidas':'10 preguntas · Sin límite de tiempo'}</p>
 <button className="go" disabled={!j&&!!t?.end} onClick={()=>test(k)}>{t?.end?j?'Ver explicaciones':'Prueba entregada':(t?'Continuar ':'Iniciar ')+k}</button></section>
 })}</div>
 <section><h2>Resultados individuales</h2><p>Alumno · {student||'Anónimo'}　 Sesión · {session||'Sin sesión'}</p>
 <div className="metrics"><b>Diferencia · {diff===null?'Pendiente':(diff>0?'+':'')+diff}</b><b>Retos · {count}/11</b><b>Juegos · {played}/3</b><b>Ejercicios · {exercises}/38</b></div>
 <p>{notice}</p><nav><button className="go" onClick={()=>download(true)}>Descargar XLSX</button><button onClick={()=>download(false)}>Descargar CSV (ZIP)</button>
 <button onClick={()=>{if(confirm('¿Eliminar todos los registros de '+who+' en este navegador? Esta acción es irreversible.'))clearProfile()}}>Eliminar mis registros</button></nav></section></>:
 a.end?<><h1>{a.kind} entregado</h1>{a.kind==='Postest'&&questions.map((v,j)=><section key={v.id}><h2>{v.id} · {v.dim}</h2><p>{v.q}</p><p>Tu respuesta · {option(j,a.answers[v.id])||'Sin contestar'}</p><b>Respuesta correcta · {option(j,v.correct)}</b><p>{v.why}</p></section>)}<button onClick={quit}>Consultar resultados</button></>:
 review?<><h1>Revisar respuestas</h1><p>{missing?'Preguntas sin responder · '+missing+'. Cada una contará como cero.':'Todas las preguntas están respondidas.'}</p>
 {a.order.map((j,n)=><button className="review" key={j} onClick={()=>update({...a,index:n})}>{n+1}. {option(j,a.answers[questions[j].id])||'Sin contestar'}</button>)}
 <button className="go" onClick={()=>{if(confirm('¿Entregar definitivamente? Quedan '+missing+' sin responder. No podrás cambiar este intento.'))update(a,true)}}>Entregar prueba</button></>:
 <><h1>{a.kind} · Pregunta {a.index+1} de 10</h1><progress aria-label="Preguntas respondidas" max="10" value={10-missing}/><p>Lee atentamente cada enunciado y selecciona la única opción correcta entre las cuatro propuestas.</p>
 <section key={i} data-question={q.id}><h2 aria-live="polite">{q.q}</h2>{i===9&&<Chart/>}
 {a.options[i].map(k=><label className="answer" key={k}><input type="radio" name="answer" value={k} checked={a.answers[q.id]===k} onChange={()=>update({...a,answers:{...a.answers,[q.id]:k}})}/>{option(i,k)}</label>)}</section>
 <nav><button disabled={!a.index} onClick={()=>update({...a,index:a.index-1})}>Anterior</button>{a.index<9&&<button className="go" onClick={()=>update({...a,index:a.index+1})}>Siguiente</button>}<button onClick={()=>show(true)}>Revisar respuestas</button><button onClick={quit}>Guardar y salir</button></nav></>}
 </main>
}