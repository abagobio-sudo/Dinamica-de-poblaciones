import {animals, states, type Animal} from '../data/catalog.ts'
import {referenceUnits,unitBiomass} from '../data/units.ts'
import {derivative,offset,initialBiomass,estimateCensus,validateExperiment,type Experiment,type MonthlySample} from './model.ts'

export interface Weather { temperature:number; rain:number }
export interface ClimateEvent extends Weather { name?:string; from:number; until:number }
export const normal:Weather={temperature:20,rain:1}
export const presets:Record<string,Weather>={
  'Sequía prolongada':{temperature:20,rain:.1},
  'Ola de calor':{temperature:35,rain:1},
  'Lluvias abundantes':{temperature:20,rain:2}
}
export function weatherAt(events:readonly ClimateEvent[],month:number):Weather {
  for(let i=events.length-1;i>=0;i--) if(events[i].from<=month && month<events[i].until)return events[i]
  return normal
}
// Editing a moment preserves its history and replaces the subsequent experiment.
export function changeWeather(events:readonly ClimateEvent[],from:number,weather:Weather,until=60):ClimateEvent[] {
  const history=events.filter(e=>e.from<from).map(e=>({...e,until:Math.min(e.until,from)}))
  return from<until ? [...history,{...weather,from,until}] : history
}
export function simulateClimate(events:readonly ClimateEvent[]=[],units:Readonly<Record<Animal,number>>=referenceUnits,event?:Experiment,h:.01|.005=.01,diagnostic:{months?:60|120;removeDecomposers?:boolean}={}){
  const horizon=diagnostic.months??60
  if(h!==.01 && h!==.005)throw new RangeError('Paso temporal inválido.')
  for(const e of events) if(!Number.isFinite(e.temperature)||e.temperature<5||e.temperature>40||!Number.isFinite(e.rain)||e.rain<0||e.rain>2||!Number.isInteger(e.from)||!Number.isInteger(e.until)||e.from<0||e.until>horizon||e.until<=e.from)throw new RangeError('Condiciones ambientales fuera del dominio.')
  if(event)validateExperiment(event)
  let b={...initialBiomass()},water=.8
  for(const id of animals){
    if(!Number.isFinite(units[id])||units[id]<0||units[id]>2*referenceUnits[id])throw new RangeError('Población fuera del dominio.')
    b[id]=units[id]*unitBiomass(id)
  }
  if(diagnostic.removeDecomposers)b.D=0
  if(event?.kind==='abundance')b[event.group]=initialBiomass()[event.group]*event.factor
  const samples:(MonthlySample & {climate:Weather & {water:number}})[]=[]
  for(let month=0;month<=horizon;month++){
    const {temperature,rain}=weatherAt(events,month)
    samples.push({month,biomass:b,census:estimateCensus(b),climate:{temperature,rain,water}})
    if(month===horizon)break
    const active=event?.kind!=='abundance'&&month>=6&&month<12?event:undefined
    const decay=.08*2**((temperature-20)/15)
    const dw=(w:number)=>.32*rain*(1-w)-decay*w
    for(let i=0;i<1/h;i++){
      const w1=dw(water), w2=dw(water+h*w1/2), w3=dw(water+h*w2/2), w4=dw(water+h*w3)
      const k1=derivative(b,active,water)
      const k2=derivative(offset(b,k1,h/2),active,water+h*w1/2)
      const k3=derivative(offset(b,k2,h/2),active,water+h*w2/2)
      const k4=derivative(offset(b,k3,h),active,water+h*w3)
      const next={...b}
      for(const id of states)next[id]+=h/6*(k1[id]+2*k2[id]+2*k3[id]+k4[id])
      if(states.some(id=>!Number.isFinite(next[id])||next[id]<0))throw new RangeError("Biomasa inválida")
      b=next
      water+=h/6*(w1+2*w2+2*w3+w4)
      if(!Number.isFinite(water)||water<0||water>1)throw new RangeError('Índice hídrico inválido.')
    }
  }
  return samples
}
