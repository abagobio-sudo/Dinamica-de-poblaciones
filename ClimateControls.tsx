import {normal,presets,type Weather} from '../core/climate.ts'
import type {ActivityRules} from './Modes.tsx'
export function ClimateControls({current,month,rules,onWeather,onPreset,onClose}:{
 current:Weather;month:number;rules:ActivityRules;onWeather:(v:Weather)=>void;onPreset:(v:Weather,name:string)=>void;onClose:()=>void
}){
 return <section className="weather-controls"><div><h2>Condiciones ambientales</h2><button onClick={onClose}>Volver</button></div>
 <label>Temperatura · {current.temperature} °C<input type="range" min="5" max="40" step="1" value={current.temperature} disabled={!rules.temperature||month===60}
 onChange={e=>onWeather({...current,temperature:+e.target.value})}/></label>
 <label>Precipitaciones · {Math.round(current.rain*100)} %<input type="range" min="0" max="200" value={Math.round(current.rain*100)} disabled={!rules.rain||month===60}
 onChange={e=>onWeather({...current,rain:+e.target.value/100})}/></label>
 <div className="rain-scale"><span>Escasa</span><span>Normal</span><span>Abundante</span></div>
 <p>{month===60?'Fin de la serie. Retrocede para editar.':'Sustituye el clima desde el mes '+month+'.'}</p>
 <button aria-label="Restaurar condiciones normales" disabled={month===60} onClick={()=>onWeather(normal)}>Restaurar clima normal</button>
 <label>Sustituir clima · meses 6 a 30<select disabled={!rules.temperature||!rules.rain} aria-label="Experimento climático" value="" onChange={e=>onPreset(presets[e.target.value],e.target.value)}>
 <option value="" disabled>Elegir experimento…</option>{Object.keys(presets).map(n=><option key={n}>{n}</option>)}</select></label>
 </section>
}
