import {chromium} from 'playwright'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {number,formatReading} from '../src/components/view.ts'
import {simulateClimate} from '../src/core/climate.ts'
import {coverFor,acornCount,symbolicCount} from '../src/scene/scale.ts'
const b=await chromium.launch({executablePath:process.env.ECOLAB_BROWSER,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
const out=process.argv[3]
if(out)await mkdir(out,{recursive:true})
try{
for(const [width,height] of [[1280,720],[1920,1080]]){
 const p=await b.newPage({viewport:{width,height},reducedMotion:'reduce'})
 const issues=[]
 p.on('pageerror',e=>issues.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))issues.push(r.url())})
 const btn=name=>p.getByRole('button',{name,exact:true})
 const shot=async n=>{if(out && width===1280)await p.screenshot({path:resolve(out,n+'.png')})}
 await p.goto(pathToFileURL(resolve(process.argv[2]??'dist/EcoLab-F05b.html')).href)
 assert.ok(await p.getByRole('button',{name:/Retos ecológicos/}).isEnabled())
 assert.ok(await p.getByRole('button',{name:/Juegos educativos/}).isDisabled())
 await shot('menu')
 await p.getByRole('button',{name:/Modo docente/}).click()
 const c=p.locator('.dehesa-canvas');await c.waitFor()
 const data=async key=>JSON.parse(await c.getAttribute('data-'+key))
 const seek=async m=>p.getByRole('slider',{name:'Mes activo'}).fill(String(m))
 const camera=await c.getAttribute('data-camera')
 const secs=simulateClimate([{from:6,until:30,temperature:20,rain:.1}])
 await p.getByLabel('Experimento climático').selectOption('Sequía prolongada')
 for(const [m,file] of [[0,'normal'],[29,'sequia'],[60,'recuperacion']]){
   await seek(m)
   const climate=await data('climate'), resources=await data('resources'), counts=await data('counts'), sample=secs[m]
   assert.equal(climate.water,sample.climate.water)
   assert.equal(climate.waterScale,Math.sqrt(climate.water/.8))
   assert.equal(resources.cover,coverFor(sample.biomass.P));assert.equal(resources.acorn,acornCount(sample.biomass.E))
   for(const id of Object.keys(counts))assert.equal(counts[id],symbolicCount(id,sample.biomass[id]))
   assert.equal(await c.getAttribute('data-camera'),camera)
   assert.ok(await p.locator('.journal').evaluate(e=>e.scrollHeight<=e.clientHeight+1),'Condiciones visibles sin desplazamiento')
   await shot(file)
 }
 await seek(18);await btn('Restaurar condiciones normales').click();await seek(27)
 assert.ok((await data('climate')).water>secs[27].climate.water)
 await p.getByLabel('Experimento climático').selectOption('Lluvias abundantes')
 await seek(22);assert.ok((await data('climate')).shower)
 await p.getByLabel(/Temperatura ·/).fill('40');await p.getByLabel(/Precipitaciones ·/).fill('0');await seek(24)
 assert.equal((await data('climate')).temperature,40);assert.equal((await data('climate')).rain,0)
 await btn('Añadir Conejo').click();await seek(24);assert.equal((await data('climate')).temperature,40)
 await btn('Pantalla completa').click();assert.ok(await p.evaluate(()=>!!document.fullscreenElement))
 for(const el of [btn('Añadir Conejo'),btn('Pausar'),p.getByLabel(/Temperatura ·/),p.getByLabel('Experimento climático')]){
 const a=await el.boundingBox();assert.ok(a.y>=0&&a.y+a.height<=height)}
 await shot('docente');await btn('Salir de pantalla completa').click()
 await btn('Vista 2D').click();assert.equal(await c.count(),0);assert.equal(await p.getByRole('slider',{name:'Mes activo'}).inputValue(),'24')
 const combined=simulateClimate([{from:6,until:22,temperature:20,rain:2},{from:22,until:60,temperature:40,rain:0}],{C:9,R:10,Z:4,L:4,X:2})
 assert.equal(await p.locator('.organism[data-group="C"] .organism-value b').textContent(),formatReading(combined[24].census.C,'census'))
 await btn('Volver').click()
 await btn('Datos').click();assert.equal(await p.locator('.census tr[data-group="C"] td').nth(3).textContent(),formatReading(combined[24].census.C,'census'));await btn('Cerrar panel').click()
 await btn('Gráficas').click();await p.getByLabel('Grupo de la gráfica').selectOption('P')
 assert.equal(await p.locator('.chart-reading b').last().textContent(),number.format(combined[24].biomass.P));await btn('Cerrar panel').click()
 assert.ok(await p.locator('.journal').evaluate(e=>e.scrollHeight<=e.clientHeight+1),'Observación visible sin desplazamiento');await btn('Comparar poblaciones').click()
 assert.equal(await p.locator('.sheet polyline').count(),3)
 await p.getByLabel('Lechuza',{exact:true}).check();assert.equal(await p.locator('.sheet tbody tr').count(),4)
 await p.getByLabel('Mes de comparación').fill('12'); assert.ok(await p.getByRole('columnheader',{name:'Mes 12'}).isVisible())
 await btn('Cerrar panel').click();await btn('Menú principal').click();await p.getByRole('button',{name:/Exploración libre/}).click()
 assert.equal(await p.getByRole('slider',{name:'Mes activo'}).inputValue(),'24');assert.deepEqual(issues,[])
 console.log(width+'×'+height+' · menú, 3D, tres estados comparables, recuperación manual, lluvia, clima combinado, proyección, 2D y comparación de cuatro grupos correctos.')
 await p.close()
}
}finally{await b.close()}
