import {chromium} from 'playwright'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {mkdirSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {inspect,exercise,tasks,graph,storage} from '../src/components/chainData.ts'
const solutions=[]
for(const [m,list] of tasks.entries())for(const [n] of list.entries()){
 const e=exercise(m,n),paths=[]
 function visit(a){
 if(a.length===e.size){
 const valid='PEM'.includes(a[0])&&a.slice(1).every((k,i)=>graph.includes(a[i]+k))
 assert.equal(inspect(a,m,n).ok,valid)
 if(valid)paths.push(a.join(''))
 return
 }
 for(const k of e.bank)if(!a.includes(k)&&(!e.locked[a.length]||k===e.start[a.length]))visit([...a,k])
 }
 visit([]);assert.ok(paths.length);solutions.push(paths);console.log('ABCDE'[m]+(n+1),paths.join(', '))
}
assert.ok(solutions[7].length>=2)
assert.ok(!inspect(['P','C'],0,0).ok)
assert.ok(inspect(['P','C','P'],0,0).errors.some(s=>s.includes('repetido')))
assert.ok(inspect(['C','X','P'],0,0).errors.some(s=>s.includes('productor')))
assert.ok(inspect(['P','X','C'],4,1).pairs[0].text.includes('presa'))
assert.ok(inspect(['P','C','L'],4,0).pairs[1].text.includes('documentado'))
const b=await chromium.launch({executablePath:process.env.ECOLAB_BROWSER})
try{
const ctx=await b.newContext({viewport:{width:1440,height:900},offline:true})
const p=await ctx.newPage()
p.setDefaultTimeout(10000)
const errors=[]
p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
const out=process.argv[3]||'capturas'
mkdirSync(out,{recursive:true})
const shot=async name=>{
 await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}))
 await p.screenshot({path:resolve(out,name+'.png'),animations:'disabled',fullPage:true})
}
const btn=name=>p.getByRole('button',{name,exact:true})
const enter=async name=>btn(name).press('Enter')
const card=k=>p.locator('[data-id="'+k+'"]')
const slot=i=>p.locator('[data-pos="'+i+'"]')
const verify=()=>enter('Comprobar cadena')
const menu=async()=>{await p.getByRole('button',{name:/Juegos educativos/}).click();await p.locator('.game-list button').first().click()}
await p.goto(pathToFileURL(resolve(process.argv[2])).href)
const old=await p.evaluate(()=>{
 for(let i=1;i<=11;i++)localStorage.setItem('ecolab.f05c.reto.'+i,JSON.stringify({answer:'Texto '+i,completed:true}))
 for(let i=1;i<=3;i++)localStorage.setItem('ecolab.f05d.juego.'+i,JSON.stringify({done:true,log:['Anterior '+i],path:[],connections:[],message:'OK'}))
 return {...localStorage}
})
await menu()
await card('C').dragTo(slot(0));await card('P').click();await slot(1).click();await card('X').press('Enter');await slot(2).press('Enter')
await verify()
assert.match(await p.locator('.diagnosis').innerText(),/invertido/)
await shot('01-A-invertida')
await slot(0).dragTo(slot(1))
await enter('Retirar Lince ibérico')
await card('X').press('Enter');await slot(2).press('Enter')
await verify();await btn('Siguiente ejercicio →').waitFor()
await shot('02-A-correcta')
await enter('Pista');await p.locator('.tip').waitFor()
await enter('Reiniciar ejercicio');assert.equal(await p.locator('.target .plate').count(),0)
let i=0
for(const [m,list] of tasks.entries()){
 await p.locator('.foodlab nav button').nth(m).press('Enter')
 for(const [n] of list.entries()){
 await enter('Ejercicio '+(n+1))
 if(m===4){
 await verify()
 const feedback=await p.locator('.diagnosis').innerText()
 assert.match(feedback,[/documentado/,/presa/,/invertido/,/Hueco/,/abiótico/][n])
 await shot('E'+(n+1)+'-diagnostico')
 }
 const path=solutions[i++].at(-1)
 for(const [j,k] of [...path].entries()){
 if(await slot(j).isDisabled())continue
 if((await slot(j).getAttribute('aria-label')).endsWith(' · '+await card(k).getAttribute('aria-label')))continue
 await card(k).press('Enter');await slot(j).press('Enter')
 }
 if(m===1&&n===0){await slot(0).press('Enter');await slot(1).press('Enter');await slot(0).press('Enter');await slot(1).press('Enter')}
 await verify()
 await btn('Siguiente ejercicio →').waitFor()
 assert.equal(await p.locator('.position small').count(),path.length)
 if((m===1||m===2||m===3)&&n===1)await shot('ABCDE'[m]+'-resuelta')
 if(m===3&&n===1){
 for(const width of [1280,390,1440]){
 await p.setViewportSize({width,height:900})
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Ancho '+width)
 }
 }
 }
}
await p.reload();await menu()
const record=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),storage)
assert.equal(record.solved.length,13)
assert.ok(record.log.some(s=>s.includes('Intercambiar')))
assert.ok(await p.evaluate(old=>Object.entries(old).every(([k,v])=>v===localStorage.getItem(k)),old))
await enter('← Juegos')
const dl=p.waitForEvent('download')
await enter('Exportar retos y juegos en CSV')
const csv=readFileSync(await (await dl).path(),'utf8')
for(const part of ['Anterior 1','Anterior 2','Anterior 3','Texto 11','Cadenas ampliadas','Intercambiar','invertido','abiótico','Resuelta'])assert.ok(csv.includes(part),part)
assert.deepEqual(errors,[])
console.log('OK · 13 ejercicios, clic, teclado, arrastre, intercambio, retirada, diagnóstico por flecha, pista, reinicio, persistencia, 14 registros intactos, CSV, sin peticiones externas.')
}finally{await b.close()}
