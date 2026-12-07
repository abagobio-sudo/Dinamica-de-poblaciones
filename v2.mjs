import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {simulateClimate} from '../src/core/climate.ts'
import {states} from '../src/data/catalog.ts'
import {referenceUnits} from '../src/data/units.ts'
const cases={referencia:{},sin_lince:{X:0},sin_zorro:{Z:0},sin_lechuza:{L:0},sin_depredadores:{Z:0,L:0,X:0},doble_conejo:{C:16},doble_raton:{R:20},sin_conejo:{C:0},sin_descomponedores:{},sequia:{},recuperacion:{},perturbacion_pequena:{C:8.08,R:9.9}}
const rows=readFileSync(process.argv[2]??'pilot/v2/series.csv','utf8').trim().split(/\r?\n/).slice(1)
console.log('Caso | muestras | error relativo máximo Python/TS | diferencia de paso')
for(const [name,adjustment] of Object.entries(cases)){
 const events=['sequia','recuperacion'].includes(name)?[{from:0,until:name==='recuperacion'?24:120,rain:.1,temperature:20}]:[]
 const run=h=>simulateClimate(events,{...referenceUnits,...adjustment},undefined,h,{months:120,removeDecomposers:name==='sin_descomponedores'})
 const values=s=>[...states.map(id=>s.biomass[id]),s.climate.water]
 const series=run(.01),fine=run(.005)
 let err=0,step=0
 const data=rows.filter(row=>row.startsWith(name+','))
 assert.equal(data.length,121)
 data.forEach((row,i)=>{
   const [,month,...ref]=row.split(',').map(Number)
   assert.equal(month,i);assert.equal(ref.length,10)
   const half=values(fine[i])
   values(series[i]).forEach((v,j)=>{
     const scale=Math.max(Math.abs(ref[j]),values(series[0])[j]*1e-6,1e-12)
     err=Math.max(err,Math.abs(v-ref[j])/scale)
     step=Math.max(step,Math.abs(v-half[j])/scale)
   })
 })
 console.log(name,121,err,step)
 assert.ok(err<1e-6&&step<1e-6)
}
