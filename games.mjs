import {chromium} from 'playwright'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {mkdirSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {nodes,names,check,items} from '../src/components/gameData.ts'
import {links} from '../src/data/catalog.ts'
const food=(a,b)=>links.some(l=>l.resource===a&&l.consumer===b)
let accepted=[0,0,0]
for(const a of nodes)for(const b of nodes){
 assert.equal(!check([a,b],0),food(a,b))
 if(!check([a,b],0))accepted[0]++
 for(const c of nodes)for(const r of [1,2]){
 assert.equal(!check([a,b,c],r),food(a,b)&&food(b,c)&&(r===1||c==='Z'))
 if(!check([a,b,c],r))accepted[r]++
 }}
console.log('1539 combinaciones. Soluciones por ronda',accepted)
const browser=await chromium.launch({executablePath:process.env.ECOLAB_BROWSER,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
const out=process.argv[3]||'capturas'
mkdirSync(out,{recursive:true})
try{
const p=await browser.newPage({viewport:{width:1440,height:900},acceptDownloads:true})
p.setDefaultTimeout(12000)
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
await p.goto(pathToFileURL(resolve(process.argv[2])).href)
const old=await p.evaluate(()=>{
 for(let i=1;i<=11;i++)localStorage.setItem('ecolab.f05c.reto.'+i,JSON.stringify({prediction:'Mi hipótesis; "prueba"',answer:'=1+1',completed:true,experiment:{rain:100},feedback:'Observado'}))
 return {...localStorage}
})
const btn=name=>p.getByRole('button',{name,exact:true})
const click=async name=>{await btn(name).press('Enter')}
const pick=async (...ids)=>{for(const k of ids)await click(names(k))}
const status=()=>p.getByRole('status').innerText()
const open=async i=>p.locator('.game-list button').nth(i).press('Enter')
const menu=async()=>p.getByRole('button',{name:/Juegos educativos/}).press('Enter')
const shot=async n=>{
 await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}))
 await p.waitForTimeout(250)
 await p.screenshot({animations:'disabled',path:resolve(out,n+'.png'),fullPage:true})
 for(const [width,height] of [[1280,720],[1920,1080],[390,844]]){
 await p.setViewportSize({width,height})
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Ancho '+width+' '+n)
 if(width!==390)assert.ok(await p.locator('.games button').evaluateAll(bs=>bs.every(b=>parseFloat(getComputedStyle(b).fontSize)>=14&&b.scrollWidth<=b.clientWidth+2)),n)
 }
 await p.setViewportSize({width:1440,height:900})
}
await menu()
await shot('00-juegos')
await open(0)
await p.keyboard.press('Tab')
assert.ok(await p.evaluate(()=>document.activeElement.matches('button:focus-visible')))
await pick('C','P');await click('Comprobar cadena');assert.match(await status(),/Invierte/)
await click('Mover a la izquierda Herbáceas');await click('Retirar Conejo');await pick('C')
await click('Comprobar cadena');await click('Continuar')
await pick('E','R');await shot('01-cadena');await pick('L');await click('Comprobar cadena');await click('Continuar')
await pick('P','C','X');await click('Comprobar cadena');assert.match(await status(),/válida/)
await click('Retirar Lince');await pick('Z');await click('Comprobar cadena')
await click('← Juegos')
console.log('Cadena OK · inversión, retirada, orden y tres rondas')
await open(1)
await pick('C','P');assert.match(await status(),/invertida/)
await pick('E','X');assert.match(await status(),/no aparece/)
await click('Comprobar red');assert.match(await status(),/Faltan 7/)
await pick('P','C');await click('Quitar P-C')
for(const l of links)await pick(l.resource,l.consumer)
assert.equal(await p.locator('.web line').count(),7)
await shot('02-red')
await p.locator('.quiz button').nth(1).press('Enter');assert.match(await status(),/Revisa/)
await p.locator('.quiz button').first().press('Enter');await click('Continuar');await click('Puede cambiar el número de ratones')
await click('← Juegos')
console.log('Red OK · siete enlaces, eliminación, ausentes, errores, dos preguntas')
await open(2)
for(let n=0;n<11;n++){
 const label=await p.locator('.spec-card h2').innerText()
 const living=['Conejo','Lince','Lechuza','Encina','Hongos','Bacterias'].includes(label)
 assert.equal(items.find(x=>x[1]===label)[2],living)
 const options=['Abiótico · medio físico','Biótico · ser vivo']
 if(!n){await click(options[+!living]);assert.match(await status(),/Revisa/)}
 await click(options[+living]);assert.match(await status(),/Correcto/)
 if(n===3){await shot('03-clasificacion');await p.reload();await menu();await open(2);assert.equal(await p.locator('.spec-card h2').innerText(),label)}
 if(n!==10)await click('Continuar')
}
await click('← Juegos')
assert.equal(await p.getByText('Ver resultados',{exact:false}).count(),3)
const pending=p.waitForEvent('download')
await click('Exportar retos y juegos en CSV')
const file=await pending
const text=readFileSync(await file.path(),'utf8')
assert.equal(text.split('\r\n').length,15)
assert.ok(text.includes('Mi hipótesis; ""prueba""')&&text.includes("'=1+1")&&text.includes('Revisar')&&text.includes('Detritos'))
assert.equal(text.match(/Completado/g).length,14)
console.log('Clasificación OK · once elementos, error y recuperación tras recargar. CSV UTF-8 · 14 actividades, comillas, separador y fórmula protegida.')
for(let i=0;i<3;i++){
 await open(i);await click('Reiniciar juego')
 const g=await p.evaluate(i=>JSON.parse(localStorage.getItem('ecolab.f05d.juego.'+(i+1))),i)
 assert.ok(!g.done&&!g.log.length&&!g.connections.length&&!g.index&&!g.round)
 await click('← Juegos')
}
assert.ok(await p.evaluate(old=>Object.entries(old).every(([k,v])=>localStorage.getItem(k)===v),old))
assert.deepEqual(errors,[])
console.log('OK · reinicios, once registros intactos, teclado, anchos 390/1280/1920, sin errores de página.')
}finally{await browser.close()}
