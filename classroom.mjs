import { chromium } from 'playwright'
import { OrthographicCamera, Vector3 } from 'three'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { simulate, simulateUnits } from '../src/core/model.ts'
import { referenceUnits, symbolicCount } from '../src/data/units.ts'
import { animals } from '../src/data/catalog.ts'
import { formatReading } from '../src/components/view.ts'
import { WORLD_SCALE } from '../src/scene/environment.ts'
const html=pathToFileURL(resolve(process.argv[2]??'dist/EcoLab-F05b.html')).href
const target=process.argv[3]
if(target)await mkdir(target,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.ECOLAB_BROWSER,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
const issues=[]
try{
for(const [width,height] of [[1280,720],[1920,1080]]){
 const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'})
 const button=name=>p.getByRole('button',{name,exact:true})
 const click=name=>button(name).click()
 const c=p.locator('.dehesa-canvas')
 const counts=async()=>JSON.parse(await c.getAttribute('data-counts'))
 const cam=async()=>(await c.getAttribute('data-camera')).split(',').map(Number)
 const snap=async(name)=>{if(target)await p.screenshot({path:resolve(target,name+'.png')})}
 p.on('pageerror',e=>issues.push(e.message))
 p.on('request',r=>{if(/^https?:/.test(r.url()))issues.push(r.url())})
 await p.goto(html); await p.getByRole("button",{name:/Exploración libre/}).click(); await c.waitFor()
 await click('Ver todo')
 const start=await cam()
 for(let side=0;side<4;side++){
   if(side)for(let k=0;k<4;k++)await click('Girar a la derecha')
   await click('Ver todo')
   const [x,y,z,tx,ty,tz,zoom]=await cam()
   const bounds=await c.boundingBox(), aspect=bounds.width/bounds.height
   const frame=20*Math.max(1,1.15/aspect)
   const camera=new OrthographicCamera(-aspect*frame,aspect*frame,frame,-frame,.2,345)
   camera.position.set(x,y,z);camera.zoom=zoom;camera.lookAt(tx,ty,tz);camera.updateProjectionMatrix();camera.updateMatrixWorld()
   for(const a of [-21,21])for(const b of [-17,17])for(const h of [-2.65,7.8]){
     const point=new Vector3(a*WORLD_SCALE,h,b*WORLD_SCALE).project(camera)
     assert.ok(Math.max(Math.abs(point.x),Math.abs(point.y))<1)
   }
   if(width===1280)await snap('orientacion-'+(side+1))
 }
 for(let k=0;k<4;k++)await click('Girar a la derecha')
 await click('Ver todo')
 assert.ok((await cam()).every((n,i)=>Math.abs(n-start[i])<.001))
 if(width===1920)await snap('plataforma')
 const box=await c.boundingBox()
 const cx=box.x+box.width*.5, cy=box.y+box.height*.52
 for(const sign of [-1,1]){
   await p.mouse.move(cx,cy);await p.mouse.down();await p.mouse.move(cx,cy+sign*box.height*.4,{steps:6});await p.mouse.up()
   const [x,y,z,tx,ty,tz]=await cam()
   assert.ok(y>ty+8 && Math.atan2(Math.hypot(x-tx,z-tz),y-ty)<=1.371)
 }
 await click('Vista inicial')
 const initial=await counts(); assert.deepEqual(initial,referenceUnits)
 if(width===1280)await snap('antes')
 await click('Añadir Zorro'); assert.equal((await counts()).Z,5)
 if(width===1280)await snap('despues')
 await click('Ver animal'); assert.ok((await cam())[6]>2*start[6])
 if(width===1920)await snap('detalle')
 await click('Vista inicial'); await click('Modo proyección')
 for(const name of ['Añadir Conejo','Quitar Lince','▶ Iniciar','Avanzar un mes']){
   const box=await button(name).boundingBox();assert.ok(box.y>=0&&box.y+box.height<=height)
 }
 await click('Añadir Conejo'); await click('Avanzar un mes')
 assert.match(await p.locator('.dock-title').innerText(),/recalculan/)
 if(width===1280)await snap('proyeccion')
 await click('Quitar Lince'); await click('Quitar Lince')
 assert.equal((await counts()).X,0); assert.ok(await button('Quitar Lince').isDisabled())
 await p.getByRole('slider',{name:'Mes activo'}).fill('36')
 assert.equal((await counts()).X,0)
 const series=simulateUnits({...referenceUnits,C:9,Z:5,X:0})
 for(const id of animals)assert.equal((await counts())[id],symbolicCount(id,series[36].biomass[id]))
 await click('Vista 2D')
 assert.equal(await p.locator('.organism[data-group="Z"] .organism-value b').textContent(),formatReading(series[36].census.Z,'census'))
 await click('Vista 3D'); await click('Restaurar referencia')
 assert.deepEqual(await counts(),referenceUnits)
 await click('Pantalla completa'); assert.ok(await p.evaluate(()=>!!document.fullscreenElement)); await click('Salir de pantalla completa')
 await click('Salir de proyección')
 for(const name of ['Conejo','Ratón de campo','Zorro','Lechuza','Lince']){
   await click('Añadir '+name);await click('Quitar '+name)
 }
 for(let i=0;i<2;i++)await click('Añadir Lince')
 assert.ok(await button('Añadir Lince').isDisabled())
 await click('Restaurar referencia')
 await click('Experimento avanzado');await p.locator('#target').selectOption('Z');await p.locator('#value').fill('125')
 await click('Aplicar experimento');await click('Cerrar panel');assert.equal((await counts()).Z,5)
 assert.equal(symbolicCount('Z',simulate({kind:'abundance',group:'Z',factor:1.25})[0].biomass.Z),(await counts()).Z)
 await click('Añadir Zorro'); assert.equal((await counts()).Z,6)
 await click('Quitar Zorro'); assert.equal((await counts()).Z,5)
 assert.deepEqual(issues,[]); console.log(width+'×'+height+' · cuatro encuadres, vuelta completa, detalle, proyección, equivalencia, cero, vistas y restauración correctos.')
 await p.close()
}
}finally{await browser.close()}
