import {questions} from './d09'
import {read,store,student,session,checks} from './storage'
export type Kind='Pretest'|'Postest'
export type Attempt={kind:Kind;version:string;student:string;session:string;id:string;start:string;end:string;index:number;order:number[];options:string[][];answers:Record<string,string>;score?:number;items?:ReturnType<typeof detail>}
function shuffle<T>(a:T[]){
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
export const load=(k:Kind)=>read<Attempt|null>('ecolab.d09.'+k,null)
export function start(kind:Kind):Attempt{
 return load(kind)??{kind,version:'D09.1',student,session,id:crypto.randomUUID(),start:new Date().toISOString(),end:'',index:0,order:shuffle(questions.map((_,i)=>i)),options:questions.map(q=>shuffle(Object.keys(q.options))),answers:{}}
}
export const option=(i:number,k:string)=>(questions[i].options as Record<string,string>)[k]??''
function detail(answers:Record<string,string>){
 return questions.map(({id,dim,correct},i)=>({id,dim,choice:answers[id]||'',text:option(i,answers[id]),points:Number(correct===answers[id])}))
}
export function save(a:Attempt,submit=false){
 const old=load(a.kind)
 if(old?.end)return old
 if(submit){
 const items=detail(a.answers)
 a={...a,end:new Date().toISOString(),items,score:items.reduce((n,x)=>n+x.points,0)}
 }
 store.setItem('ecolab.d09.'+a.kind,JSON.stringify(a))
 return a
}
export const status=(a:Attempt|null)=>a?.end?'Entregada':a?'En curso':'Sin iniciar'
export function results(){
 const pre=load('Pretest'),post=load('Postest')
 const diff=pre?.end&&post?.end?post.score!-pre.score!:null
 const retos=Array.from({length:11},(_,i)=>{
 const r=read<any>('ecolab.f05c.reto.'+(i+1),null)
 return r?[...(r.history||[]),r].map(x=>({...x,challengeId:i+1})):[]
 }).flat()
 const games=checks()
 const finished=new Set(games.filter(x=>x.done).map(x=>x.id))
 const count=new Set(retos.filter(x=>x.completed).map(x=>x.challengeId)).size
 return {pre,post,diff,retos,games,count,exercises:finished.size,played:new Set([...finished].map(x=>x[0])).size}
}
type Cell=string|number|null|undefined
export type Tables=Record<string,Cell[][]>
export function tables():Tables{
 const {pre,post,diff,retos,games,count,exercises,played}=results()
 const who=[student,session],head=['Alumno','Sesión']
 function sheet(kind:Kind,a:Attempt|null){
 return [[...head,'Prueba','Versión','Pregunta','Dimensión','Opción original','Respuesta','Resultado','Puntos','Inicio','Entrega','Estado','Intento'],...questions.map((q,i)=>{
 const k=a?.answers[q.id]||'',v=a?.items?.[i]
 return [...who,kind,a?.version??'D09.1',q.id,q.dim,k,option(i,k),v?(v.points?'Acierto':k?'Error':'Sin contestar'):'',v?.points,a?.start,a?.end,status(a),a?.id]
 })]
 }
 return {
 Resumen:[[...head,'Pretest','Estado inicial','Postest','Estado final','Diferencia','Retos completados','Juegos con ejercicios completados','Ejercicios completados'],[...who,pre?.score,status(pre),post?.score,status(post),diff,count,played,exercises]],
 Pretest:sheet('Pretest',pre),Postest:sheet('Postest',post),
 Retos:[[...head,'Reto','Intento','Inicio','Predicción','Intervención','Resultados','Reflexión','Autoevaluación','Estado'],...retos.map(x=>[...who,x.challengeId,x.attemptId,x.date,x.prediction,JSON.stringify(x.experiment),JSON.stringify(x.results),x.answer,x.selfAssessment,x.completed?'Completado':'En curso'])],
 Juegos:[[...head,'Juego','Modalidad','Ejercicio','Intento','Fecha','Resultado','Error','Elementos y relaciones','Corrección posterior','Estado final'],...games.map(x=>[...who,({C:'Cadenas',R:'Redes',E:'Entorno'} as Record<string,string>)[x.game],x.mode,x.id,x.number,x.date,x.ok?'Correcto':'Revisar',x.error,x.detail,x.fixed,games.some(y=>y.id===x.id&&y.done)?'Completado':'En curso'])]
 }
}