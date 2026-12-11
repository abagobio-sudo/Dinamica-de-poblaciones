let active=['','']
try{active=JSON.parse(sessionStorage.getItem('eco.active')||'["",""]')}catch{}
export const [student,session]=active
export function change(a:string,b:string){
 try{sessionStorage.setItem('eco.active',JSON.stringify([a,b]));location.reload()}catch{alert('No se puede activar el perfil. Revisa los permisos del navegador.')}
}
const prefix=student?'ecolab.profile:'+JSON.stringify(active)+':':''
export const store={
 getItem:(k:string)=>localStorage.getItem(prefix+k),
 setItem:(k:string,v:string)=>localStorage.setItem(prefix+k,v)
}
export function clearProfile(){
 for(const k of Object.keys(localStorage))if(prefix?k.startsWith(prefix):/^ecolab\.(f05c\.reto\.\d+|f05d\.juego\.\d+|f05d2\.cadenas|f05d3\.\d+\.\d+\.\d+|d09\.(Pretest|Postest)|checks)$/.test(k))localStorage.removeItem(k)
 location.reload()
}
export function read<T>(k:string,fallback:T):T{
 try{return JSON.parse(store.getItem(k)??'null')??fallback}catch{return fallback}
}
type Check={id:string;game:string;mode:string;step:string;number:number;ok:boolean;done:boolean;error:string;detail:string;date:string;fixed:string}
export const checks=()=>read<Check[]>('ecolab.checks',[])
export function checkGame(game:string,m:number,n:number,mode:string,ok:boolean,done:boolean,error:string,detail:string,step='0'){
 const all=checks(),id=[game,m+1,n+1].join('-'),prior=all.filter(x=>x.id===id),number=prior.length+1
 if(ok)for(const x of prior)if(!x.ok&&!x.fixed&&x.step===step)x.fixed='Superado en intento '+number
 all.push({id,game,mode,step,number,ok,done,error,detail,date:new Date().toISOString(),fixed:''})
 try{store.setItem('ecolab.checks',JSON.stringify(all))}catch{alert('No se pudo guardar la comprobación. Descarga los datos anteriores.')}
}