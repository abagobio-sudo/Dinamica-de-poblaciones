import {useState} from 'react'
import {groups,type Group,type MonthlySample} from '../index.ts'
import {organisms,number,variation} from './view.ts'
const colors=['#48743c','#855420','#135779','#872662','#c54f21','#3b4697','#6b4c29','#505d55']
export function Compare({series,base,month}:{series:readonly MonthlySample[];base:readonly MonthlySample[];month:number}){
 const end=series.length-1
 const [ids,setIds]=useState<Group[]>(['P','C','Z'])
 const [earlier,setEarlier]=useState(0)
 const delta=(i:number,id:Group)=>100*(series[i].biomass[id]/base[i].biomass[id]-1)
 const values=ids.flatMap(id=>series.map((_,i)=>delta(i,id)))
 const lo=Math.min(-1,...values),hi=Math.max(1,...values)
 const y=(v:number)=>155-135*(v-lo)/(hi-lo)
 const ordered=[...ids].sort((a,b)=>delta(end,b)-delta(end,a))
 const labels=new Map<Group,number>()
 let last=0
 ordered.forEach((id,i)=>{
   const at=Math.min(155-(ordered.length-i-1)*17,Math.max(last+17,y(delta(end,id))))
   labels.set(id,at);last=at
 })
 const x=(i:number)=>46+i*600/end
 return <section className="card"><h3>Cambio respecto a la referencia</h3><fieldset className="compare-picks"><legend>Poblaciones que quieres comparar</legend>
 {groups.map((id,k)=><label key={id} style={{borderBottom:'3px solid '+colors[k]}}><input type="checkbox" checked={ids.includes(id)} onChange={()=>setIds(ids.includes(id)?ids.filter(i=>i!==id):[...ids,id])}/>{organisms[id].name}</label>)}</fieldset>
 <svg viewBox="0 0 720 190" role="img" aria-label="Variación porcentual de las poblaciones seleccionadas por mes">
 <path d={'M46 15V155H646 M46 '+y(0)+'H646'} stroke="#76877d" fill="none"/>
 <text x="0" y="23">{Math.ceil(hi)} %</text><text x="0" y="156">{Math.floor(lo)} %</text><text x="46" y="178">Mes 0</text><text x="600" y="178">Mes {end}</text>
 {ids.map(id=><g key={id}><polyline stroke={colors[groups.indexOf(id)]} strokeWidth="2" strokeDasharray={["","8 3","2 3","10 3 2 3","5 4","12 4","3 2 8 2","1 2"][groups.indexOf(id)]} fill="none" points={series.map((_,i)=>x(i)+','+y(delta(i,id))).join(' ')}/><line x1="646" x2="673" y1={y(delta(end,id))} y2={labels.get(id)} stroke={colors[groups.indexOf(id)]}/><text x="676" y={labels.get(id)!+4}>{id}</text></g>)}
 <path d={'M'+x(month)+' 15V155'} stroke="black" strokeDasharray="3 4"/></svg>
 <label>Mes de comparación <input type="number" min={0} max={end} value={earlier} onChange={e=>setEarlier(Math.min(end,Math.max(0,Math.round(+e.target.value)||0)))}/></label>
 <table><caption>Biomasa (kg/km²) y diferencia con la referencia del mes activo</caption><thead><tr><th>Grupo</th><th>Mes {earlier}</th><th>Mes {month}</th><th>Variación</th></tr></thead><tbody>
 {ids.map(id=><tr key={id}><th>{organisms[id].name} ({id})</th><td>{number.format(series[earlier].biomass[id])}</td><td>{number.format(series[month].biomass[id])}</td><td>{variation(series[month].biomass[id],base[month].biomass[id])}</td></tr>)}</tbody></table>
 </section>
}
