import {store,checkGame} from './storage.ts'
import {links} from '../data/catalog.ts'
export const cards:Record<string,[string,string,string,string,number,string]>={
 P:['Herbáceas','Plantas herbáceas','Fotosíntesis','Las hojas y tallos alimentan a distintos herbívoros.',0,'las herbáceas'],
 E:['Encina · bellotas','Quercus ilex','Fotosíntesis','La encina produce las bellotas. El fruto forma parte de la planta y no añade otro nivel.',1,'la encina'],
 C:['Conejo','Oryctolagus cuniculus','Herbívoro','Pasta y sirve de presa a varias especies.',2,'el conejo'],
 R:['Ratón de campo','Apodemus sylvaticus','Omnívoro','Come muchas semillas y también pequeños invertebrados.',3,'el ratón de campo'],
 Z:['Zorro','Vulpes vulpes','Omnívoro','Puede comer tanto presas como frutos.',4,'el zorro'],
 L:['Lechuza','Tyto alba','Carnívora','Caza pequeños mamíferos por la noche.',5,'la lechuza'],
 X:['Lince ibérico','Lynx pardinus','Carnívoro','El conejo es su presa principal.',6,'el lince ibérico'],
 S:['Saltamontes','Caelifera','Herbívoro en este ejemplo','Esta tarjeta representa saltamontes que comen pasto.',7,'el saltamontes'],
 F:['Rana común','Pelophylax perezi','Carnívora adulta','La rana adulta captura insectos junto al agua.',8,'la rana común'],
 N:['Culebra viperina','Natrix maura','Carnívora','Esta culebra acuática captura anfibios y peces.',9,'la culebra viperina'],
 A:['Culebrera europea','Circaetus gallicus','Carnívora','Esta rapaz está especializada en cazar serpientes.',10,'la culebrera europea'],
 I:['Lagarto ocelado','Timon lepidus','Principalmente insectívoro','Entre sus presas se encuentran los ortópteros.',11,'el lagarto ocelado'],
 B:['Carbonero común','Parus major','Insectívoro y granívoro','Lleva orugas a sus polluelos.',12,'el carbonero común'],
 O:['Oruga','Lepidoptera · larva','Herbívora en este ejemplo','Representa orugas que comen hojas de gramíneas.',13,'la oruga'],
 M:['Zarzamora','Rubus spp.','Fotosíntesis','Sus frutos son las moras. Un animal puede comerlas sin consumir toda la planta.',14,'la zarzamora'],
 G:['Águila real','Aquila chrysaetos','Carnívora','Caza conejos y también algunos reptiles.',15,'el águila real'],
 T:['Detritos','Restos orgánicos','Materia no viva','Son restos que aprovechan los descomponedores.',16,'los detritos'],
 D:['Descomponedores','Hongos y bacterias','Descomposición','Obtienen materia y energía de restos orgánicos.',17,'los descomponedores'],
 W:['Agua','H₂O','Factor abiótico','Es necesaria para vivir, pero no aporta energía alimentaria.',18,'el agua']
}
export const extra=['PS','PO','SF','OF','FN','NA','SI','IG','CG','OB','MZ','EC']
export const graph=[...links.map(l=>l.resource+l.consumer),...extra]
export const base='PECRZLXTD'
export const modes=['Tu primera cadena','Selecciona','Completa','Cadenas complejas','Detective ecológico']
export const levels=['Inicial','Intermedio','Intermedio','Avanzado','Avanzado']
export const tasks=[
 ['PCX','ERL'],['PECZRXL','PSIFNOGB'],['P_XCRZ','E_LRCZ'],['PSIFNOGBMX','PSOFNABIGC'],['PCLEZXR','PXCRZ','CPXRL','P_XCRZ','PWXCRZ']
]
export function exercise(m:number,n:number){
 const raw=tasks[m][n]
 const size=m===3?4+n:m===1?3+n:3
 const bank=[...raw.replaceAll('_','')]
 const start=(m===2||m===4)?[...raw.slice(0,size)].map(k=>k==='_'?'':k):Array<string>(size).fill('')
 return {bank,start,size,locked:start.map(k=>m===2&&!!k)}
}
export const label=(k:string)=>cards[k]?.[0]??'Hueco'
export const sentence=(a:string,b:string)=>{
 const x=cards[b][5]
 const food:Record<string,string>={P:'de herbáceas',E:'de las bellotas de la encina',M:'de las moras de la zarzamora'}
 return x[0].toUpperCase()+x.slice(1)+' se alimenta '+(food[a]??('de '+cards[a][5]).replace(/^de el /,'del '))+'.'
}
export const tr=['Productor','Consumidor primario','Consumidor secundario','Consumidor terciario','Consumidor cuaternario']
export function inspect(path:string[],m:number,n:number){
 const ex=exercise(m,n)
 const errors:string[]=[]
 const positions:number[]=[]
 function flag(i:number,msg:string){positions.push(i);errors.push(msg)}
 if(path.length!==ex.size)errors.push('Se necesitan '+ex.size+' eslabones.')
 path.forEach((a,i)=>{
  if(!a)flag(i,'Hueco '+(i+1)+': falta un eslabón. Piensa qué come y quién se lo come.')
  else if(!ex.bank.includes(a)||ex.locked[i]&&a!==ex.start[i])flag(i,'Esa tarjeta no está disponible en esta posición.')
  else if(a==='W')flag(i,'El agua es un factor abiótico. No transfiere energía como alimento.')
  else if(path.indexOf(a)!==i)flag(i,'Has repetido '+label(a)+'. Evita volver al mismo organismo.')
 })
 if(path[0]&&path[0]!=='W'&&!'PEM'.includes(path[0]))flag(0,'Empieza con una planta que fabrica su alimento con luz. '+label(path[0])+' no es un productor.')
 const pairs=path.slice(1).map((b,i)=>{
  const a=path[i]
  if(!a||!b)return {ok:false,text:'Falta la tarjeta '+(!a?i+1:i+2)+' para comprobar esta flecha.'}
  if(a==='W'||b==='W')return {ok:false,text:a==='W'?label(b)+' necesita agua, pero no obtiene de ella energía alimentaria.':'El agua no es un ser vivo y no puede alimentarse de '+label(a).toLowerCase()+'.'}
  if(graph.includes(a+b))return {ok:true,text:sentence(a,b)}
  if(graph.includes(b+a))return {ok:false,text:'Orden invertido. '+sentence(b,a)+' Coloca primero el alimento.'}
  if('PEM'.includes(b))return {ok:false,text:label(b)+' obtiene energía de la luz. No consume '+label(a).toLowerCase()+'.'}
  if('PEM'.includes(a)&&'XLGANF'.includes(b))return {ok:false,text:label(b)+' no come directamente esa planta en esta cadena. Busca una presa entre ambos.'}
  return {ok:false,text:label(a)+' → '+label(b)+': este enlace no está documentado en nuestro catálogo. Eso no demuestra que sea imposible en la naturaleza.'}
 })
 return {errors,positions,pairs,ok:!errors.length&&pairs.every(p=>p.ok)}
}
export const storage='ecolab.f05d2.cadenas'
export function progress(){
 try{return JSON.parse(store.getItem(storage)??'null') as Progress|null}catch{return null}
}
export type Progress={mode:number;num:number;path:string[];bank:string[];checked:boolean;log:string[];solved:string[]}
