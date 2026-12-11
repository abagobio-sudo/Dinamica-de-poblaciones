import {store,checkGame} from './storage.ts'
import {useState} from 'react'
import {books,counts,bookkey,saved,type RecordBook} from './workbook.ts'
import {shuffled} from './gameData.ts'
import {Network,initialNet} from './Network.tsx'
import {Factors} from './Factors.tsx'
import '../workshop.css'
export type Props={m:number;n:number;r:RecordBook;write:(patch:Partial<RecordBook>,msg:string,error?:string,part?:string)=>void}
export function Workshop({book:b,back}:{book:number;back:()=>void}){
 const [m,mode]=useState(0),[n,num]=useState(0)
 const key=bookkey(b,m,n)
 return <main className="foodlab lab"><header><button onClick={back}>← Juegos</button><h1>{b?'Descubre cómo funciona el ecosistema':'Conecta el ecosistema'}</h1></header>
 <nav>{books[b].map((t,i)=><button key={t} aria-pressed={m===i} onClick={()=>{mode(i);num(0)}}><small>{'ABCDE'[i]} · {i===0?'Inicial':i<(b?3:2)?'Intermedio':'Avanzado'}</small>{t}</button>)}</nav>
 <Page key={key} {...{b,m,n,num}}/></main>
}
function Page({b,m,n,num}:{b:number;m:number;n:number;num:(v:number)=>void}){
 const key=bookkey(b,m,n)
 const fresh=():RecordBook=>({step:0,answers:b?[]:initialNet(m,n),done:false,message:'',log:[],layout:{},order:shuffled([...Array(24).keys()].map(String))})
 const [r,set]=useState(()=>saved(key)??fresh())
 const [fail,warn]=useState(false)
 const [version,reset]=useState(0)
 function write(patch:Partial<RecordBook>,msg:string,error?:string,part?:string){
 if(error!==undefined){
  checkGame(b?'E':'R',m,n,books[b][m],!error,!!patch.done,error,msg+' | '+JSON.stringify(patch.answers??r.answers),part??String(r.step))
 }
 const next={...r,...patch,message:msg,log:[...r.log,msg]}
 set(next)
 try{store.setItem(key,JSON.stringify(next));warn(false)}catch{warn(true)}
 }
 const Activity=b?Factors:Network
 return <><div className="lesson"><div className="variants"><b>Ejercicio</b>{Array.from({length:counts[b][m]},(_,i)=><button key={i} aria-label={'Ejercicio '+(i+1)} aria-pressed={i===n} onClick={()=>num(i)}>{i+1}{(i===n?r:saved(bookkey(b,m,i)))?.done?' ✓':''}</button>)}</div>
 <button onClick={()=>{reset(version+1);write(fresh(),'Ejercicio reiniciado. Se conserva el historial.')}}>Reiniciar ejercicio</button></div>
 {fail&&<p role="alert">El navegador ha bloqueado el guardado local.</p>}
 <Activity key={version} {...{m,n,r,write}}/>
 <div className="reply" role="status">{r.done&&<b>✓ Completado · </b>}{r.message||'Elige una tarjeta para empezar.'}</div>
 <details><summary>Mis respuestas y correcciones ({r.log.length})</summary><ol>{r.log.map((s,i)=><li key={i}>{s}</li>)}</ol></details></>
}
