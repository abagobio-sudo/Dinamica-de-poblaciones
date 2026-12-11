import {useState} from 'react'
import {Art} from './Chains.tsx'
import {label,graph,sentence} from './chainData.ts'
import type {Props} from './Workshop.tsx'
const groups=[['PE/CR/XLZ','PME/CR/ZL'],['PEM/CRSO/XZLIF/GN','PM/SOC/FIBZ/NG/AX'],['PE/CR/XLZ','P/SO/FIB/NG'],['PEM/CR/XLZ','PEM/CR/XLZ']]
export function net(m:number,n:number){
 const cols=groups[m][n].split('/')
 const ids=cols.join('')
 const goal=graph.filter(e=>ids.includes(e[0])&&ids.includes(e[1]))
 const layout:Record<string,number[]>={}
 cols.forEach((col,i)=>[...col].forEach((k,j)=>layout[k]=[85+830*i/(cols.length-1),10+490*(j+.5)/col.length]))
 return {goal,layout,ids}
}
export function initialNet(m:number,n:number){
 const {goal}=net(m,n)
 return m===3?goal:m===2?[...goal.slice(2),goal[0][1]+goal[0][0],n?'IP':'XP',n?'SN':'CL']:[]
}
export function verdict(a:string,b:string,links:string[]){
 if(links.includes(a+b))return 'Conexión duplicada. Ya existe '+label(a)+' → '+label(b)+'.'
 if(graph.includes(a+b))return 'Enlace correcto. '+sentence(a,b)
 if(graph.includes(b+a))return 'Flecha invertida. '+sentence(b,a)+' Empieza en '+label(b)+'.'
 if('PEM'.includes(b))return 'Relación incorrecta. '+label(b)+' obtiene energía de la luz y no consume '+label(a).toLowerCase()+'.'
 if('PEM'.includes(a)&&'XLNAG'.includes(b))return 'Relación incorrecta. '+label(b)+' necesita presas. Busca un consumidor de esa planta.'
 return label(a)+' → '+label(b)+': relación no documentada en este catálogo. No podemos deducirla solo porque vivan cerca.'
}
const edgeName=(e:string)=>label(e[0])+' → '+label(e[1])
function ends([x,y]:number[],[a,b]:number[]){
 const dx=a-x,dy=b-y,t=Math.min(56/Math.abs(dx),42/Math.abs(dy))
 return {x1:x+t*dx,y1:y+t*dy,x2:a-t*dx,y2:b-t*dy}
}
export function Network({m,n,r,write}:Props){
 const {goal,layout,ids}=net(m,n)
 const [selected,select]=useState(''),[edge,mark]=useState(''),[zoom,scale]=useState(1)
 const pos={...layout,...r.layout},links=r.answers
 const missing=goal.filter(e=>!links.includes(e)),wrong=links.filter(e=>!goal.includes(e))
 const complete=!missing.length&&!wrong.length
 const victim=n?'C':'R',removed=m===3&&r.step>0
 const show=[...ids].filter(k=>!removed||k!==victim)
 const [moving,move]=useState('')
 function shift(k:string,x:number,y:number){
 const point=[Math.max(60,Math.min(940,x)),Math.max(44,Math.min(466,y))]
 const other=show.find(j=>j!==k&&Math.abs(pos[j][0]-point[0])<115&&Math.abs(pos[j][1]-point[1])<87)
 if(other){write({},'Deja espacio para '+label(other)+'.');return}
 write({layout:{...r.layout,[k]:point}},'Nueva posición de '+label(k)+'.')
 }
 function choose(k:string){
 mark('')
 if(m===3||r.done||!selected||selected===k){select(selected===k?'':k);return}
 const e=selected+k
 const ok=goal.includes(e)&&!links.includes(e)
 write(ok?{answers:[...links,e]}:{},edgeName(e)+' · '+verdict(selected,k,links))
 select('')
 }
 function cut(e:string){
 mark('');select('')
 write({answers:links.filter(s=>s!==e)},'Retirada '+edgeName(e)+'. '+(goal.includes(e)?'Era válida. '+sentence(e[0],e[1]):verdict(e[0],e[1],[])))
 }
 const quiz=m===3?(n?[
 ['¿Qué especie pierde una presa directa?','Lince ibérico','Lechuza','El lince come conejos. La lechuza está conectada al ratón.'],
 ['¿Qué recurso podría consumirse menos?','Herbáceas','Zorro','Los conejos comen hierba. Su disponibilidad también depende del agua y de otros consumidores.'],
 ['¿Qué otro depredador compartía esa presa y conserva alternativas?','Zorro','Lechuza','El zorro puede comer ratones y moras. Un cambio en su dieta podría afectar indirectamente a los ratones.'],
 ['¿Qué posible efecto indirecto investigarías?','Cambio en la captura de ratones por el zorro','El ratón pierde al conejo como alimento','La red sugiere posibilidades. No permite calcular si habrá más o menos ratones.']
 ]:[
 ['¿Quién pierde una presa directa?','Lechuza','Lince ibérico','La lechuza come ratones. El lince tiene al conejo como presa en esta red.'],
 ['¿Qué alimento podría quedar más disponible?','Bellotas','Lechuzas','En este juego, los ratones y los conejos pueden comer bellotas. El simulador solo calcula el consumo de bellotas por ratones.'],
 ['¿Con quién compartía la lechuza esa presa?','Zorro','Lince ibérico','El zorro también caza ratones y puede recurrir a conejos o moras.'],
 ['¿Qué consecuencia indirecta podrías investigar?','El zorro podría cazar más conejos','El conejo se queda sin ratones para comer','La dieta del zorro podría cambiar. La red por sí sola no predice cifras ni aumentos obligatorios.']
 ]):[[n?'¿Quién puede comer frutos y cazar ratones?':'¿Qué presa comparten la lechuza y el zorro?',n?'Zorro':'Ratón de campo',n?'Lechuza':'Conejo',n?'El zorro puede comer moras y ratones. Es omnívoro.':'El ratón sirve de alimento tanto al zorro como a la lechuza.']]
 const question=quiz[m===3?r.step-1:0]
 const ask=!r.done&&(m===3?removed:complete&&m===0)
 return <><h2>{['Une el alimento con quien lo come','Organiza las tarjetas y completa la red','Repara las flechas sin perder las correctas',removed?'¿Qué podría cambiar sin '+label(victim).toLowerCase()+'?':'Selecciona y elimina '+label(victim).toLowerCase()][m]}</h2>
 <p>Alimento → consumidor · «sirve de alimento a». {m===3?'Explora conexiones posibles, sin predecir cifras.':'Pulsa el alimento y después el consumidor. Selecciona una flecha para quitarla.'}</p>
 <div className="nettools"><button onClick={()=>scale(Math.max(.75,zoom-.25))} aria-label="Reducir red">−</button><b>{Math.round(zoom*100)} %</b><button onClick={()=>scale(Math.min(2,zoom+.25))} aria-label="Ampliar red">+</button>
 <span>Arrastra para mover o usa las teclas de dirección.</span>
 {selected&&<b>{label(selected)}</b>}
 {m!==3&&!r.done&&<button className="check" onClick={()=>{const e=wrong[0];mark(e||'');write({done:complete&&m!==0},e?edgeName(e)+' · '+verdict(e[0],e[1],[]):missing.length?'Enlaces ausentes: '+missing.length+'. Busca quién come de '+label(missing[0][0]).toLowerCase()+'.':'Todas las flechas son correctas. '+(m===0?quiz[0][0]:'Compara las distintas dietas.'),e?'Enlace incorrecto':missing.length?'Faltan enlaces '+missing.join(', '):'','red')}}>Comprobar red</button>}
 {m===3&&!removed&&<button disabled={!selected} onClick={()=>{if(selected!==victim){write({},'Para este experimento elige '+label(victim)+'.','Organismo incorrecto '+label(selected),'retirar');return}select('');write({step:1,answers:links.filter(e=>!e.includes(victim))},'Retiraste '+label(victim)+'. Compara las flechas que quedan.','','retirar')}}>Eliminar organismo</button>}
 </div>
 <div className="netwrap"><div className="netboard" style={{width:zoom*100+'%',minWidth:800*zoom,aspectRatio:'1000/510'}} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const rect=e.currentTarget.getBoundingClientRect();if(moving)shift(moving,(e.clientX-rect.left)*1000/rect.width,(e.clientY-rect.top)*510/rect.height);move('')}}>
 <svg viewBox="0 0 1000 510"><defs>{['#426959','#b24920','#006f95'].map((color,i)=><marker key={i} id={'arr'+i} markerWidth="6" markerHeight="6" refX="5.8" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill={color}/></marker>)}</defs>
 {links.map(e=>{const p=ends(pos[e[0]],pos[e[1]]),tone=e===edge?1:selected&&e.includes(selected)?2:0
 return <g key={e} onClick={()=>{mark(e);select('')}}><line {...p} stroke={['#426959','#b24920','#006f95'][tone]} strokeWidth={tone?4:2.8} markerEnd={'url(#arr'+tone+')'}/><line {...p} stroke="transparent" strokeWidth="15"><title>{edgeName(e)}</title></line></g>})}</svg>
 {show.map(k=><button key={k} data-node={k} aria-pressed={selected===k} style={{left:pos[k][0]/10+'%',top:pos[k][1]/5.1+'%'}} draggable onDragStart={e=>{move(k);e.dataTransfer.setData('text/plain',k)}} onDragEnd={()=>move('')} onClick={()=>choose(k)} onKeyDown={e=>{if(e.key.startsWith('Arrow')){e.preventDefault();shift(k,pos[k][0]+(e.key==='ArrowLeft'?-18:e.key==='ArrowRight'?18:0),pos[k][1]+(e.key==='ArrowUp'?-18:e.key==='ArrowDown'?18:0))}}}><Art id={k}/>{label(k)}</button>)}
 </div></div>
 <div className="nettools"><label>Flechas ({links.length}) <select aria-label="Flechas" value={edge} onChange={e=>mark(e.target.value)}><option value="">Elegir enlace</option>{links.map(e=><option key={e} value={e}>{edgeName(e)}</option>)}</select></label>
 {edge&&<span>{verdict(edge[0],edge[1],[])}</span>}
 {edge&&m!==3&&!r.done&&<button onClick={()=>cut(edge)}>Quitar flecha</button>}</div>
 {ask&&question&&<div className="nettools"><b>{question[0]}</b>{question.slice(1,3).sort((a,b)=>r.order.indexOf(String(question.indexOf(a)))-r.order.indexOf(String(question.indexOf(b)))).map(v=><button key={v} onClick={()=>{const ok=v===question[1];write(ok?{step:r.step+1,done:m===0||r.step===quiz.length}:{},question[0]+' '+v+' · '+(ok?'Bien. ':'Revisa tu respuesta. ')+question[3],ok?'':'Interpretación de la red')}}>{v}</button>)}</div>}</>
}
