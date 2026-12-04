import {test, expect} from 'vitest'
import {animals, simulate, simulateUnits} from '../src/index.ts'
import {referenceUnits, symbolicCount, unitBiomass} from '../src/data/units.ts'
test('Cada unidad modifica exactamente su biomasa y se dibuja por una sola regla',()=>{
  for(const id of animals)for(const n of [0,1,referenceUnits[id],referenceUnits[id]*2]){
    const series=simulateUnits({...referenceUnits,[id]:n})
    expect(series[0].biomass[id]).toBe(n*unitBiomass(id))
    expect(symbolicCount(id,series[0].biomass[id])).toBe(n)
    if(!n)expect(series.every(s=>s.biomass[id]===0 && symbolicCount(id,s.biomass[id])===0)).toBe(true)
  }
  expect(simulateUnits(referenceUnits)).toEqual(simulate())
  expect(simulateUnits({...referenceUnits,Z:5})).toEqual(simulate({kind:'abundance',group:'Z',factor:1.25}))
  expect(simulateUnits({...referenceUnits,Z:5.5})[0].biomass.Z).toBe(5.5*unitBiomass('Z'))
  for(const n of [-1,21,NaN,Infinity])expect(()=>simulateUnits({...referenceUnits,R:n})).toThrow()
})
