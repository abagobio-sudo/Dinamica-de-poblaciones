import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {simulateClimate} from '../src/core/climate.ts'
import {simulate} from '../src/core/model.ts'
import {states,animals} from '../src/data/catalog.ts'
import {referenceUnits} from '../src/data/units.ts'
let convergence=0,minW=1,maxW=0
const normal=simulateClimate(),historical=simulate()
for(const sample of historical)assert.deepEqual(normal[sample.month].biomass,sample.biomass)
for(const s of normal){assert.equal(s.climate.water,.8);for(const id of states)assert.ok(Math.abs(s.biomass[id]/normal[0].biomass[id]-1)<1e-8)}
for(const temperature of [5,40])for(const rain of [0,2])for(let mask=0;mask<32;mask++){
 const units=Object.fromEntries(animals.map((id,i)=>[id,(mask>>i&1)*referenceUnits[id]*2]))
 const events=[{from:0,until:60,temperature,rain}]
 const run=simulateClimate(events,units), fine=simulateClimate(events,units,undefined,.005)
 for(const s of run){minW=Math.min(minW,s.climate.water);maxW=Math.max(maxW,s.climate.water)
 for(const id of states){const b=s.biomass[id];assert.ok(Number.isFinite(b)&&b>=0)
 if(units[id]===0)assert.equal(b,0)
 convergence=Math.max(convergence,Math.abs(b-fine[s.month].biomass[id])/Math.max(1,b))}
 convergence=Math.max(convergence,Math.abs(s.climate.water-fine[s.month].climate.water))
 }
}
assert.ok(convergence<1e-7 && minW>=0 && maxW<=1)
for(const [temperature,rain] of [[4,1],[41,1],[20,-.01],[20,2.01],[NaN,1]])assert.throws(()=>simulateClimate([{temperature,rain,from:6,until:30}]))
console.log(JSON.stringify({combinedExtremes:128,convergence,minW,maxW},null,2))
