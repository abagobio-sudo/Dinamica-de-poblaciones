import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {simulateClimate} from '../src/core/climate.ts'
import {referenceUnits as u} from '../src/data/units.ts'
import {states,animals} from '../src/data/catalog.ts'
const python=JSON.parse(readFileSync('logs/f05c2-python.json'))
const changes=[{R:20},{L:0},{C:16},{Z:0},{temp:35},{rain:2},...animals.flatMap(k=>[.5,1.5].map(f=>({[k]:u[k]*f}))),{temp:15},{temp:30},{rain:.5},{rain:1.5}]
const rows=['caso,mes,'+states.join(',')+',W']
for(const [i,{temp=20,rain=1,...units}] of changes.entries()){
 const s=simulateClimate([{from:0,until:60,temperature:temp,rain}],{...u,...units})
 let err=0
 const name=i<6?'R'+(i+5):'Libre'+(i-5)
 for(const [m,b] of s.entries()){
 const a=[...states.map(k=>b.biomass[k]),b.climate.water]
 rows.push([name,m,...a].join(','))
 a.forEach((v,j)=>err=Math.max(err,Math.abs(v-python[i][m][j])/Math.max(Math.abs(python[i][m][j]),python[i][0][j]*1e-6,1e-12)))
 if(i<6&&[6,12,24,30,60].includes(m))console.log(m,a.slice(0,7).map((v,j)=>Math.round(100*(v/python[5][0][j]-1))).join(' '),Math.round(100*b.climate.water))
 }
 console.log(name,JSON.stringify(changes[i]),err)
 assert.ok(err<1e-6)
}
writeFileSync('logs/f05c2-series.csv',rows.join('\n'))
