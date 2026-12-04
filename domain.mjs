import assert from 'node:assert/strict'
import { animals, states } from '../src/data/catalog.ts'
import { simulateUnits } from '../src/core/model.ts'
import { referenceUnits, symbolicCount } from '../src/data/units.ts'
let error = 0, maximumFigures = 0
const ranges = Object.fromEntries(states.map(id => [id, [Infinity, 0]]))
for (let mask = 0; mask < 32; mask++) {
  const units = Object.fromEntries(animals.map((id,i)=>[id,(mask >> i & 1)*2*referenceUnits[id]]))
  const series = simulateUnits(units), half = simulateUnits(units,.005)
  for(const sample of series) for(const id of states){
    const value = sample.biomass[id]
    assert.ok(Number.isFinite(value) && value >= 0)
    if(units[id] === 0) assert.equal(value,0)
    ranges[id][0] = Math.min(ranges[id][0],value)
    ranges[id][1] = Math.max(ranges[id][1],value)
    error = Math.max(error,Math.abs(value-half[sample.month].biomass[id])/Math.max(1,value))
    if(id in units) maximumFigures = Math.max(maximumFigures,symbolicCount(id,value))
  }
}
assert.ok(error < 1e-8)
console.log(JSON.stringify({scenarios:32,months:37,error,maximumFigures,ranges},null,2))
