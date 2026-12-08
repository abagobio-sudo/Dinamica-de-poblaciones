import {Workshop} from './Workshop.tsx'
import {summary} from './workbook.ts'
import {Art} from './Chains.tsx'
import {Chains} from './Chains.tsx'
import {progress} from './chainData.ts'
import {useState} from 'react'
import {csv} from './gameData.ts'
const titles=['Construye una cadena trófica','Conecta el ecosistema','Descubre cómo funciona el ecosistema']
import '../games.css'

const intro=['Sigue el camino del alimento','Une las especies de la reserva','Explora el paisaje y descubre cómo cambia']
const icons=['C','L','F']
const duration=['3–5','5–7','2–3']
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
 if(active===0)return <Chains back={()=>{set(-1);say("")}}/>
 if(active>=0)return <Workshop book={active-1} back={()=>{set(-1);say('')}}/>
 return <main className="welcome games"><header><b>❧ EcoLab</b><button onClick={exit}>Menú principal</button></header>
 <h1>Juegos educativos</h1><p>Elige por dónde empezar. Puedes volver a los retos cuando quieras.</p>
 <nav className="game-list">{titles.map((t,i)=>{

 const history=i===0?progress():null
 return <button key={t} onClick={()=>set(i)}><span aria-hidden="true"><Art id={icons[i]}/></span><small>{duration[i]} min</small><strong>{t}</strong><small>{intro[i]}</small><b>{history?history.solved.length+' de 13 · Continuar':i?summary(i-1):'Empezar'} →</b></button>
 })}</nav>
 <section className="export"><div><h2>Revisión docente</h2><p>Respuestas y resultados guardados en este navegador.</p></div><button onClick={download}>Exportar retos y juegos en CSV</button></section><p role="status">{notice}</p></main>
}
