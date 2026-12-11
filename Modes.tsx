import {Learning,Identity} from './Learning'
import {useState} from 'react'
import sceneImage from '../assets/reserva.jpg'
export type Mode='free'|'teacher'
export interface ActivityRules { populations:boolean; temperature:boolean; rain:boolean }
export const activities:Record<Mode,ActivityRules>={
 free:{populations:true,temperature:true,rain:true},teacher:{populations:true,temperature:true,rain:true}
}
export function Modes({onEnter,onChallenges,onGames}:{onGames:()=>void;onChallenges:()=>void;onEnter:(mode:Mode)=>void}){
 const [open,set]=useState(false)
 if(open)return <Learning back={()=>set(false)}/>
 return <main className="welcome"><header><b>❧ EcoLab</b><span>Simulador de ecosistemas</span><Identity/></header>
 <div className="welcome-grid"><section><div className="welcome-intro"><h1>Reserva mediterránea</h1><p>Explora cómo el agua, la vegetación y los animales cambian a lo largo de cinco años.</p></div>
 <img src={sceneImage} alt="La plataforma de EcoLab, con bosque, pradera y laguna"/></section>
 <nav aria-label="Modalidades"><h2>Elige una modalidad</h2>
 <button onClick={()=>onEnter('free')}><strong>Exploración libre</strong><small>Combina el clima y las poblaciones.</small></button>
 <button onClick={onChallenges}><strong>Retos ecológicos</strong><small>10 retos y una investigación libre · 3–5 min</small></button>
 <button onClick={onGames}><strong>Juegos educativos</strong><small>Cadenas, redes y componentes · Exportar CSV</small></button>
 <button onClick={()=>set(true)}><strong>Evaluación del aprendizaje</strong><small>Pruebas, resultados y descargas</small></button>
 </nav></div></main>
}
