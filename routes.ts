import type { Animal } from '../index.ts'
import { shore } from './biome.ts'

export interface Obstacle { x:number; z:number; radius:number }
export interface Route { x:number; z:number; dx:number; dz:number; phase:number; pace:number; scale:number }
export function makeRoute(id: Animal, obstacles: Obstacle[], rng:()=>number, nearby: Route[]): Route {
  const length = {C:4.7,R:3.8,Z:8.3,X:7.6,L:9.5}[id]
  for(let attempt=0;attempt<4000;attempt++){
    const x=(rng()-.5)*37, z=(rng()-.5)*29, angle=rng()*Math.PI*2
    const dx=Math.cos(angle)*length, dz=Math.sin(angle)*length
    if(Math.abs(x+dx)>19 || Math.abs(z+dz)>15 || nearby.some(r=>Math.hypot(r.x-x,r.z-z)<(attempt<800?2.8:.95))) continue
    let clear=true
    for(let i=0;i<=30 && clear;i++){
      const a=x+dx*i/30,b=z+dz*i/30
      clear=shore(a,b)>1.21 && !obstacles.some(o=>Math.hypot(a-o.x,b-o.z)<o.radius+.68)
    }
    if(clear)return {x,z,dx,dz,phase:rng()*6.28,pace:.8+rng()*.4,scale:.90+rng()*.18}
  }
  throw Error('No se encontró un recorrido transitable.')
}
export function travel(id:Animal,t:number,phase:number) {
  const cycle=(t/({C:13,R:9,Z:22,X:25,L:18}[id])+phase/(Math.PI*2))%1
  const forward=cycle<.5
  const leg=(cycle%0.5)*2
  const moving=Math.min(1,Math.max(0,(leg-.16)/.80))
  const progress=(1-Math.cos(moving*Math.PI))/2
  const steps=id==='R'?4:6
  const part=progress*steps
  const stridePhase=Math.min(1,(part%1)/(id==='C'?.72:.62))
  const stride=id==='C'||id==='R' ? (Math.floor(part)+(1-Math.cos(stridePhase*Math.PI))/2)/steps : progress
  const lift=id==='C' ? .31*Math.sin(stridePhase*Math.PI) : 0
  return {fraction:forward?stride:1-stride,forward,lift,walking:moving>0&&moving<1}
}
