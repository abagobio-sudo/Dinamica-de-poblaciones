import {simulateClimate as run} from '../src/core/climate.ts'
import {referenceUnits as u} from '../src/data/units.ts'
import assert from 'node:assert/strict'
const b=run(),s=run([],{...u,Z:0,X:0,L:0})
for(const [m,c,p] of [[0,100,100],[12,120.5,97.5],[30,149.2,87],[60,154.1,68]]){
 const values=['C','P'].map(k=>100*s[m].biomass[k]/b[m].biomass[k])
 assert.deepEqual(values.map(x=>+x.toFixed(1)),[c,p])
 console.log(m,...values,'OK')
}