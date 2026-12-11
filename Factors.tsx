import {Art} from './Chains.tsx'
import {label} from './chainData.ts'
import type {Props} from './Workshop.tsx'
const symbols:Record<string,string>={s:'Luz solar',r:'Rocas',o:'Oxígeno disuelto',h:'Temperatura',p:'Precipitaciones',v:'Salinidad'}
const name=(k:string)=>symbols[k]||label(k)
function Picture({k}:{k:string}){
 if(!symbols[k])return <Art id={k}/>
 return <svg viewBox="0 0 100 100" className="plate" aria-hidden="true">
 {k==='r'?<><path d="M5 78L22 38L47 21L78 30L95 79Z" fill="#948b76"/><path d="M22 38L57 48L78 30L47 21" fill="#d1c9b6"/><path d="M57 48L95 79H42" fill="#68695e"/></>:k==='s'?<><circle cx="50" cy="50" r="27" fill="#f4b531"/>{Array.from({length:12},(_,i)=><path key={i} transform={'rotate('+i*30+' 50 50)'} d="M50 6V16" stroke="#eb8d1f" strokeWidth="6" strokeLinecap="round"/>)}</>:k==='h'?<><rect x="42" y="8" width="16" height="66" rx="8" fill="#fff" stroke="#4c656e" strokeWidth="4"/><circle cx="50" cy="76" r="15" fill="#c64826"/><path d="M50 76V31" stroke="#c64826" strokeWidth="8"/></>:k==='p'?<><path d="M16 55Q-3 28 27 27Q44 -8 69 26Q99 26 88 55Z" fill="#819cae"/><path d="M30 62L20 84M53 62L43 84M76 62L66 84" stroke="#2776ad" strokeWidth="6"/></>:<><path d="M5 37Q25 22 50 37T95 37V88H5Z" fill="#b3e6ed"/><text x="50" y="69" textAnchor="middle" fill="#185064" fontSize="29">{k==='o'?'O₂':'NaCl'}</text></>}
 </svg>
}
const category=(k:string)=>k==='T'?3:'ov'.includes(k)?2:'Wrsph'.includes(k)?1:0
const categories=['Ser vivo','Componente físico','Factor químico','Resto orgánico']
const classes=['PCWr','FDsThp','EoTvRW']
const notes:Record<string,string>={P:'Las plantas crecen y fabrican alimento.',C:'El conejo nace, se alimenta y se reproduce.',W:'Clasificamos aquí la presencia de agua como parte física del hábitat.',r:'Las rocas son materiales minerales sin vida.',F:'La rana es un anfibio.',D:'Los hongos y las bacterias son seres vivos.',s:'La luz es energía del entorno.',T:'Los detritos proceden de seres vivos pero ya no están vivos.',h:'Mide una condición física del ambiente.',p:'La lluvia es un fenómeno físico.',E:'La tarjeta representa al árbol que produce bellotas.',o:'La concentración de oxígeno cambia la composición química del agua.',v:'Indica cuántas sales hay disueltas.',R:'El ratón es un mamífero.'}
const factors=[
 ['P','sW','La luz aporta energía para la fotosíntesis. El agua es una materia prima de ese proceso.'],
 ['F','Who','El hábitat acuático permite la puesta. La temperatura influye en la actividad y los renacuajos respiran oxígeno disuelto.'],
 ['C','Wh','El conejo necesita agua para hidratarse y ajusta su actividad según la temperatura.']
]
const sequences=[
 ['Menos precipitaciones','Puede bajar el agua disponible','Podría crecer menos hierba','Podría faltar alimento al conejo','Todos los conejos desaparecen','Una sequía no determina por sí sola la extinción.'],
 ['Más precipitaciones','Puede subir el agua disponible','Podría crecer más hierba','Puede haber más comida para los conejos','La lluvia alimenta directamente al lince','La lluvia cambia el agua disponible. El lince obtiene energía de sus presas.'],
 ['Mayor temperatura','Puede perderse agua más rápido','Podría reducirse el crecimiento vegetal','Podría faltar alimento a los herbívoros','El calor elimina directamente a los zorros','El modelo representa la pérdida de agua, sin mortalidad térmica directa.'],
 ['Menos alimento vegetal','Los conejos podrían obtener menos energía','Podría haber menos conejos','El lince podría encontrar menos presas','El lince empieza a comer hierba','El lince es carnívoro y depende de sus presas.'],
 ['Menos ratones','El zorro podría encontrar menos ratones','Podría cazar más conejos','Podría cambiar la disponibilidad de presas del lince','El lince desaparece con seguridad','Compartir presa no garantiza un resultado concreto.']
]
const claims=[
 ['Los hongos son factores abióticos.','Son organismos vivos.','Son restos sin vida.','Crecen y obtienen nutrientes al descomponer materia.','No se desplazan como los animales.'],
 ['El agua da energía alimentaria a los animales.','El agua ayuda a hidratarse.','Beber sustituye a comer.','El agua no aporta las calorías que se obtienen de los alimentos.','El agua es líquida.'],
 ['Los depredadores no dependen del ambiente.','También dependen del ambiente.','Solo necesitan presas.','El agua y la temperatura pueden cambiar la disponibilidad de sus presas.','Los depredadores fabrican su alimento con luz.'],
 ['Al volver la lluvia todas las poblaciones se recuperan al instante.','Pueden recuperarse a ritmos distintos.','La recuperación siempre es inmediata.','Las poblaciones necesitan alimento y tiempo para reproducirse.','La lluvia crea animales nuevos.']
]
const scenes=[['P','C','D','W','s','r'],['E','F','D','W','s','r']]
const targets=['un productor','un consumidor','los descomponedores','el agua','la fuente de luz','las rocas']
const locations=[[18,64],[43,74],[83,74],[66,62],[80,15],[30,41]]
export function Factors({m,n,r,write}:Props){
 const {answers:a,done,step}=r
 const order=(arr:string[])=>r.order.map(Number).filter(i=>i<arr.length).map(i=>arr[i])
 if(m===0){
 const ids=[...classes[n]]
 return <><h2>Clasifica todas las tarjetas</h2><p>Elige una categoría por tarjeta. Puedes cambiarla antes y después de comprobar.</p>
 <div className="tiles">{order(ids).map(k=>{
 const i=ids.indexOf(k),correct=category(k)
 return <label key={k}><Picture k={k}/><b>{name(k)}</b><select aria-label={name(k)} value={a[i]??''} onChange={e=>{const next=[...a];next[i]=e.target.value;write({answers:next,step:0,done:false},name(k)+' · '+categories[+e.target.value])}}>
 <option disabled value="">Elige…</option>{categories.map((v,j)=><option key={v} value={j}>{v}</option>)}</select>{!!step&&<small className={a[i]===String(correct)?'good':'bad'}>{a[i]===String(correct)?'Bien. ':'Revisa. '}{notes[k]}</small>}</label>
 })}</div><button className="check" onClick={()=>{
 const errors=ids.filter((k,i)=>a[i]!==String(category(k)))
 write({done:!errors.length,step:1},errors.length?'Revisa '+errors.map(name).join(', ')+'. Lee la pista de cada tarjeta marcada con «Revisa».':'Todas correctas. Un resto orgánico se distingue de un ser vivo y de una condición del medio.',errors.length?'Clasificación incorrecta':'','clasificación')
 }}>Comprobar clasificación</button></>
 }
 if(m===1)return <><h2>{done?'Has identificado los seis elementos':'Señala '+targets[step]}</h2><p>Observa el paisaje. Selecciona la ilustración que corresponde a la pista.</p>
 <div className="valley"><svg viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true"><path fill="#87b6a0" d="M0 170L110 55L250 140L400 60L600 170L790 88L1000 170V400H0Z"/><path fill="#b2ce72" d="M0 170Q220 90 490 190T1000 130V400H0Z"/><path fill="#6ba454" d="M0 218Q350 150 560 270T1000 212V400H0Z"/><ellipse cx="661" cy="278" rx="178" ry="63" fill="#a9d9c9"/><ellipse cx="661" cy="272" rx="160" ry="54" fill="#4fa5bd"/></svg>
 {scenes[n].map((k,i)=><button key={k} style={{left:locations[i][0]+'%',top:locations[i][1]+'%'}} aria-label={name(k)} disabled={done} className={i<step?'found':''} onClick={()=>write(i===step?{step:step+1,done:step===5}:{},name(k)+' · '+(i===step?'Bien. ':'Busca '+targets[step]+'. ')+notes[k],i===step?'':'Elemento distinto del solicitado')}><Picture k={k}/>{i<step&&name(k)}</button>)}</div></>
 if(m===2){
 const [who,right,why]=factors[n]
 return <><h2>{['¿Qué necesita la planta para la fotosíntesis entre estas opciones?','¿Qué interviene en la puesta, la respiración de renacuajos y la actividad de la rana?','¿Qué influye en la hidratación y el confort térmico del conejo?'][n]}</h2><p>Elige todas las relaciones directas que responden a la pregunta. Una condición ambiental no es una comida.</p>
 <div className="tiles"><div><Picture k={who}/><b>{name(who)}</b></div>{order([...['sWrv','Whosr','Whov'][n]]).map(k=><button key={k} aria-pressed={a.includes(k)} onClick={()=>write({done:false,answers:a.includes(k)?a.filter(v=>v!==k):[...a,k]},(a.includes(k)?'Retirado ':'Elegido ')+name(k))}><Picture k={k}/>{name(k)}</button>)}</div>
 <button className="check" onClick={()=>{
 const extra=a.filter(k=>!right.includes(k)),miss=[...right].filter(k=>!a.includes(k))
 write({done:!extra.length&&!miss.length},(extra.length?extra.map(name).join(', ')+': no responde directamente a esta pregunta. ':'')+(miss.length?'Faltan '+miss.map(name).join(', ')+'. ':'')+why,extra.length?'Selección no pertinente':miss.length?'Dependencia omitida':'')
 }}>Comprobar relaciones</button></>
 }
 if(m===3){
 const q=sequences[n]
 return <><h2>Construye una posible secuencia</h2><p>Elige tres consecuencias en orden. Pulsa una ya colocada para retirarla.</p>
 <div className="sequence"><b>{q[0]}</b>{a.map((k,i)=><button key={k} onClick={()=>write({done:false,answers:a.filter(v=>v!==k)},'Retirada posición '+(i+1)+' · '+q[+k])}>→ {q[+k]} ×</button>)}</div>
 <div className="tiles">{order(['1','2','3','4']).map(k=><button key={k} disabled={a.includes(k)||a.length===3} onClick={()=>write({answers:[...a,k]},'Añadida · '+q[+k])}>{q[+k]}</button>)}</div>
 <button className="check" onClick={()=>{
 const bad=['1','2','3'].findIndex((v,i)=>a[i]!==v)
 write({done:bad<0},bad<0?'Ruta plausible. Otros factores pueden cambiar el resultado.':a.includes('4')?q[5]:'Después de «'+q[bad]+'» piensa en el paso intermedio «'+q[bad+1]+'».',bad<0?'':'Secuencia incorrecta')
 }}>Comprobar secuencia</button></>
 }
 const q=claims[n]
 return <><h2>«{q[0]}»</h2><p>{step?'Ahora elige la razón que justifica la corrección.':'Elige la corrección y después explica por qué.'}</p>
 <div className="tiles">{order(step?['3','4']:['1','2']).map(k=><button disabled={done} key={k} onClick={()=>{
 const ok=k==='1'||k==='3'
 write({answers:[...a,q[+k]],step:ok?1:step,done:k==='3'},q[+k]+' · '+(ok?(step?'Bien razonado.':'Ahora justifica tu elección.'):'Revisa esa idea. '+q[3]),ok?'':step?'Justificación incorrecta':'Elección incorrecta')
 }}>{q[+k]}</button>)}</div></>
}
