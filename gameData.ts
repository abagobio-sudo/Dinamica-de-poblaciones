import {store,checkGame} from './storage.ts'
import {extraRows} from './workbook.ts'
import {progress,label} from './chainData.ts'
import {links,states,type StateId} from '../data/catalog.ts'
import {organisms} from './view.ts'
export type Id=StateId
export const nodes:Id[]=['P','C','X','E','R','Z','T','D','L']
export const names=(k:Id)=>k==='T'?'Detritos':organisms[k].name
export const role=(k:Id)=>k==='P'?'Productores':k==='E'?'Recurso de la encina':k==='T'?'Materia no viva':k==='D'?'Descomponedores':'Consumidor'
export const valid=(a:Id,b:Id)=>links.some(l=>l.resource===a&&l.consumer===b)
export const edges=links.map(l=>l.id as string)
export const describe=(path:Id[])=>path.map(names).join(' → ')
export function shuffled<T>(input:readonly T[]):T[]{
 const a=[...input]
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
export function check(path:Id[],round:number){
 if(path.length!==(round===0?2:3))return 'Completa todos los huecos antes de comprobar.'
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i]
  if(!valid(a,b))return valid(b,a)?'Invierte la flecha entre '+names(a)+' y '+names(b)+'. Primero va el alimento.':describe([a,b])+' no es un enlace de EcoLab. '+names(b)+' no recibe alimento de esa tarjeta. Prueba con otra.'
 }
 if(round===2&&path[2]!=='Z')return 'La cadena es válida. Busca ahora una que termine en el zorro.'
 return ''
}
export const items:[string,string,boolean,string][]=[
 ['🐇','Conejo',true,'Es un animal que se alimenta de hierba.'],
 ['🐾','Lince',true,'Es un felino que caza conejos.'],
 ['🦉','Lechuza',true,'Es un ave que se alimenta de ratones.'],
 ['🌳','Encina',true,'Es un árbol que hace la fotosíntesis y produce bellotas.'],
 ['🍄','Hongos',true,'Son seres vivos. Muchos descomponen restos orgánicos.'],
 ['🦠','Bacterias',true,'Son seres vivos microscópicos. Algunas descomponen restos.'],
 ['💧','Agua',false,'Es una sustancia que necesitan los seres vivos.'],
 ['🌡️','Temperatura',false,'Indica lo caliente o frío que está el ambiente.'],
 ['🌧️','Precipitaciones',false,'La lluvia y la nieve son fenómenos físicos.'],
 ['☀️','Luz solar',false,'Es energía que las plantas aprovechan para hacer la fotosíntesis.'],
 ['🪨','Rocas',false,'Están formadas por minerales y pueden servir de refugio.']]
export const titles=['Construye una cadena trófica','Conecta el ecosistema','¿Biótico o abiótico?']
export const key=(i:number)=>'ecolab.f05d.juego.'+(i+1)
export function fresh(){
 return {order:shuffled(states),path:[] as Id[],round:0,connections:[] as string[],quiz:0,deck:shuffled(items.map((_,i)=>i)),index:0,log:[] as string[],done:false,correct:false,message:''}
}
export type Game=ReturnType<typeof fresh>
export function read(i:number):Game{
 try{return JSON.parse(store.getItem(key(i))||'null')??fresh()}catch{return fresh()}
}
export function csv(){
 const rows=[['Actividad','Estado','Predicción','Experimento','Respuesta o intentos','Retroalimentación','ID reto','ID intento','Fecha ISO','Resultados experimentales','Autoevaluación']]
 for(let i=1;i<=11;i++){
 const latest=JSON.parse(store.getItem('ecolab.f05c.reto.'+i)||'null')
 for(const r of [...(latest?.history??[]),latest])rows.push(['Reto '+i,r?.completed?'Completado':r?'En curso':'Pendiente',r?.prediction??'',JSON.stringify(r?.experiment??''),r?.answer??'',r?.feedback??'',String(i),r?.attemptId??'',r?.date??'',r?.results?JSON.stringify(r.results):'',r?.selfAssessment??''])
 }
 titles.forEach((title,i)=>{
 const r=read(i)
 rows.push([title,r.done?'Completado':r.log.length||r.path.length||r.connections.length?'En curso':'Pendiente','',i===1?r.connections.map(e=>describe(e.split('-') as Id[])).join(' / '):i===0?describe(r.path):'',r.log.join(' | '),r.message])
 })
 const h=progress()
 if(h)rows.push(['Cadenas ampliadas',h.solved.length===13?'Completado':'En curso','',h.path.map(label).join(' → '),h.log.join(' | '),h.solved.join(' / ')])
 rows.push(...extraRows())
 const quote=(v:string)=>'"'+(/^[\s]*[=+@-]/.test(v)?"'":'')+v.replaceAll('"','""')+'"'
 return '\uFEFF'+rows.map(row=>row.concat(Array(rows[0].length-row.length).fill("")).map(quote).join(';')).join('\r\n')
}
