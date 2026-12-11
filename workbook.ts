import {store,checkGame} from './storage.ts'
export const books=[['Red sencilla','Red compleja','Detective de redes','Rompe la red'],['Clasifica','Explora el paisaje','Dependencias','Causa y consecuencia','Detective ambiental']]
export const counts=[[2,2,2,2],[3,2,3,5,4]]
export const bookkey=(b:number,m:number,n:number)=>'ecolab.f05d3.'+[b,m,n].join('.')
export interface RecordBook{log:string[];done:boolean;message:string;answers:string[];step:number;layout:Record<string,number[]>;order:string[]}
export function saved(key:string):RecordBook|null{
 try{return JSON.parse(store.getItem(key)??'null')}catch{return null}
}
export function summary(b:number){
 let total=0,done=0
 counts[b].forEach((v,m)=>{for(let n=0;n<v;n++){total++;if(saved(bookkey(b,m,n))?.done)done++}})
 return done+' de '+total+' completados'
}
export function extraRows(){
 const rows:string[][]=[]
 books.forEach((list,b)=>list.forEach((name,m)=>{
 for(let n=0;n<counts[b][m];n++){
 const r=saved(bookkey(b,m,n))
 if(r)rows.push([name+' '+(n+1),r.done?'Completado':'En curso','','',r.log.join(' | '),r.message])
 }
 }))
 return rows
}
