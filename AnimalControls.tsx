import { animals, type Animal, type MonthlySample } from '../index.ts'
import { referenceUnits, symbolicCount } from '../data/units.ts'
import { organisms, variation } from './view.ts'

export function AnimalControls({units, current, baseline, editable, allowed=animals,onEdit}:{
  allowed?:readonly Animal[];
  editable:boolean; units:Readonly<Record<Animal,number>>; current:MonthlySample; baseline:MonthlySample
  onEdit:(id:Animal,direction:number)=>void
}){
  return <section className="population-dock" aria-label="Poblaciones animales">
    {animals.map(id=><div className="population" key={id} data-group={id}>
      <div className="population-title"><span aria-hidden="true">{organisms[id].icon}</span><strong>{organisms[id].name}</strong></div>
      <div className="stepper"><button aria-label={'Quitar '+organisms[id].name} disabled={!editable || !allowed.includes(id) || units[id]<1} onClick={()=>onEdit(id,-1)}>−</button>
      <b aria-label="Figuras visibles">{symbolicCount(id,current.biomass[id])}</b>
      <button aria-label={'Añadir '+organisms[id].name} disabled={!editable || !allowed.includes(id) || units[id]+1>2*referenceUnits[id]} onClick={()=>onEdit(id,1)}>+</button></div>
      <small>{Math.abs(current.biomass[id]/baseline.biomass[id]-1)<.01?"≈ Estable":current.biomass[id]>baseline.biomass[id]?"↑ Aumenta":"↓ Disminuye"} · {variation(current.biomass[id],baseline.biomass[id])} vs. referencia</small>
    </div>)}
  </section>
}
