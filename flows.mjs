import assert from 'node:assert/strict'
import {derivative,initialBiomass} from '../src/core/model.ts'
import {states,links} from '../src/data/catalog.ts'
const b=initialBiomass(),base=derivative(b)
for(const k of states)assert.ok(Math.abs(base[k])<1e-12)
for(const [i,l] of links.entries()){
 const d=derivative(b,{kind:'predation',link:l.id,factor:1.5})
 const extra=[24,10,.32,.16,.12,.16,25][i]/2
 for(const k of states){
  const expected=extra*((k===l.resource?-1:0)+(k===l.consumer?l.e:0)+(k==='T'?.45:0))
  assert.ok(Math.abs(d[k]-base[k]-expected)<1e-12)
 }
 assert.ok(Math.abs(Object.values(d).reduce((a,v)=>a+v,0)+extra*(1-l.e-.45))<1e-12)
 console.log(l.id,'flujo de referencia',2*extra,'signos y balance incremental correctos')
}
