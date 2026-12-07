import sceneImage from '../assets/reserva.jpg?inline'
export type Mode='free'|'teacher'
export interface ActivityRules { populations:boolean; temperature:boolean; rain:boolean }
export const activities:Record<Mode,ActivityRules>={
 free:{populations:true,temperature:true,rain:true},teacher:{populations:true,temperature:true,rain:true}
}
export function Modes({onEnter,onChallenges,onGames}:{onGames:()=>void;onChallenges:()=>void;onEnter:(mode:Mode)=>void}){
 return <main className="welcome"><header><b>❧ EcoLab</b><span>Simulador de ecosistemas</span></header>
 <div className="welcome-grid"><section><div className="welcome-intro"><h1>Reserva mediterránea</h1><p>Explora cómo el agua, la vegetación y los animales cambian a lo largo de cinco años.</p></div>
 <img src={sceneImage} alt="La plataforma de EcoLab, con bosque, pradera y laguna"/></section>
 <nav aria-label="Modalidades"><h2>Elige una modalidad</h2>
 <button onClick={()=>onEnter('free')}><strong>Exploración libre</strong><small>Combina el clima y las poblaciones.</small></button>
 <button onClick={onChallenges}><strong>Retos ecológicos</strong><small>10 retos y una investigación libre · 3–5 min</small></button>
 <button onClick={onGames}><strong>Juegos educativos</strong><small>Cadenas, redes y componentes · Exportar CSV</small></button>
 <button onClick={()=>onEnter('teacher')}><strong>Modo docente</strong><small>Proyecta y compara los resultados en clase.</small></button>
 </nav></div></main>
}
