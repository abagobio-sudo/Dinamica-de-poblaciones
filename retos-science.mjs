import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {simulateClimate} from '../src/core/climate.ts'
import {referenceUnits} from '../src/data/units.ts'
import {states} from '../src/data/catalog.ts'
const python=JSON.parse(readFileSync('logs/retos-python.json','utf8'))
const results=python.map((ref,i)=>{
 const s=simulateClimate(i<2?[]:[{from:0,until:i===2?60:30,rain:.1,temperature:20}],{...referenceUnits,...[{Z:0,L:0,X:0},{C:4},{},{}][i]})
 let err=0
 for(const [m,b] of s.entries()){
  const a=[...states.map(k=>b.biomass[k]),b.climate.water]
  a.forEach((v,j)=>err=Math.max(err,Math.abs(v-ref[m][j])/Math.max(Math.abs(ref[m][j]),ref[0][j]*1e-6,1e-12)))
 }
 console.log('Reto',i+1,'61 meses incluidos los extremos, error relativo máximo',err)
 assert.ok(err<1e-6)
 return s
})
for(let m=0;m<=30;m++){
 assert.deepEqual(results[2][m].biomass,results[3][m].biomass)
 assert.equal(results[2][m].climate.water,results[3][m].climate.water)
}
console.log('Meses 0–30 idénticos en agua y todas las biomasas de los retos 3 y 4.')
