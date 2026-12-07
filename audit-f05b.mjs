import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {simulateClimate} from '../src/core/climate.ts'
import {states} from '../src/data/catalog.ts'
import {referenceUnits} from '../src/data/units.ts'
const csv=readFileSync('pilot/series_auditoria.csv','utf8').trim().split(/\r?\n/).slice(1)
for(const [name,removed] of Object.entries({referencia:[],sin_lince:['X'],sin_zorro:['Z'],sin_lechuza:['L'],sin_dep:['Z','L','X']})){
 const units={...referenceUnits}
 for(const id of removed)units[id]=0
 const series=simulateClimate([],units)
 let maxError=0
 const rows=csv.filter(line=>line.startsWith(name+',')).slice(0,61)
 assert.equal(rows.length,61)
 for(const [i,line] of rows.entries()){
   const [,month,...python]=line.split(',')
   assert.equal(+month,i)
   const actual=[...states.map(id=>series[i].biomass[id]),series[i].climate.water]
   assert.equal(actual.length,python.length)
   actual.forEach((v,j)=>maxError=Math.max(maxError,Math.abs(v-python[j])/Math.max(1e-9,+python[j])))
 }
 console.log(name,rows.length,maxError)
 assert.ok(maxError<1e-6)
}
