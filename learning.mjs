import {chromium} from 'playwright'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.ECOLAB_BROWSER,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({offline:true,reducedMotion:'reduce',viewport:{width:1366,height:900}})
p.setDefaultTimeout(15000)
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('request',r=>{if(/^http/.test(r.url()))errors.push(r.url())})
const btn=name=>p.getByRole('button',{name,exact:typeof name==='string'}),click=name=>btn(name).click()
const home=async()=>{await p.reload();await p.locator('.profile').waitFor()}
const panel=()=>click(/Evaluación del aprendizaje/)
async function profile(a,s){
 await home();await p.locator('.profile').click()
 await p.locator('input[name=a]').fill(a);await p.locator('input[name=s]').fill(s)
 await Promise.all([p.waitForEvent('load'),click('Activar código')])
 assert.ok((await p.locator('.profile').innerText()).includes(a))
}
await p.goto(pathToFileURL(resolve(process.argv[2])).href)
for(const dir of ['capturas','ejemplos'])mkdirSync(dir,{recursive:true})
const shot=name=>p.screenshot({fullPage:true,path:'capturas/'+name+'.png'})
const read=k=>p.evaluate(k=>JSON.parse(localStorage.getItem('ecolab.profile:'+sessionStorage.getItem('eco.active')+':ecolab.'+k)||'null'),k)
await p.evaluate(()=>localStorage.setItem('ecolab.f05c.reto.1',JSON.stringify({answer:'HISTORICO_ANONIMO',completed:true})))
await profile('OTRO','DEMO')
await panel();await click('Iniciar Pretest');await p.getByRole('radio').first().check()
await profile('FICTICIO','OTRA');await panel();await click('Iniciar Postest')
await profile('FICTICIO','DEMO');await panel()
assert.equal(await read('d09.Pretest'),null);assert.equal(await read('d09.Postest'),null)
assert.match(await p.locator('.metrics').innerText(),/Pendiente/)
assert.equal(await read('f05c.reto.1'),null)
console.log('Separación entre perfiles, ausencia y sesión OK')
const keys='BDACDBACDB'
for(const k of ['Pretest','Postest']){
 await click('Iniciar '+k)
 const t=await read('d09.'+k)
 assert.equal(new Set(t.order).size,10)
 for(let n=0;n<10;n++){
  const el=p.locator('[data-question]'),id=await el.getAttribute('data-question'),i=Number(id.slice(1))-1
  assert.equal(t.order[n],i)
  assert.deepEqual((await p.getByRole('radio').evaluateAll(a=>a.map(e=>e.value))).sort(),['A','B','C','D'])
  if(i===9){assert.equal(await el.locator('polyline').count(),2);await shot('grafica')}
  if(k==='Pretest')assert.doesNotMatch(await p.locator('main').innerText(),/Respuesta correcta|puntos|explicación:/i)
  if(k==='Postest'||i<8)await p.locator('input[value="'+(k==='Pretest'&&i===7?'A':keys[i])+'"]').check()
  if(n===2){
   const before=await read('d09.'+k)
   await home();await panel();await click('Continuar '+k)
   assert.deepEqual(await read('d09.'+k),before)
   await shot('cuestionario')
  }
  if(n<9)await click('Siguiente')
 }
 await click('Revisar respuestas')
 assert.equal(await p.locator('.review').count(),10)
 if(k==='Pretest')assert.match(await p.locator('main').innerText(),/sin responder · 2/)
 p.once('dialog',d=>d.dismiss());await click('Entregar prueba')
 assert.ok(!(await read('d09.'+k)).end)
 p.once('dialog',d=>d.accept());await click('Entregar prueba')
 const r=await read('d09.'+k)
 assert.equal(r.score,k==='Pretest'?7:10)
 assert.equal(r.items.length,10)
 assert.equal(await p.locator('section').count(),k==='Pretest'?0:10)
 console.log(k,r.score,r.order,r.options[0])
 await click('Consultar resultados')
 if(k==='Pretest'){assert.ok(await btn('Prueba entregada').isDisabled());assert.match(await p.locator('.metrics').innerText(),/Pendiente/)}
 else {assert.match(await p.locator('.metrics').innerText(),/\+3/);await click('Ver explicaciones');await click('Consultar resultados')}
 assert.deepEqual(await read('d09.'+k),r)
}
await home();await click(/Retos ecológicos/);await p.locator('.challenge-list button').nth(2).click()
await p.getByLabel('Mi predicción').fill('=1+2');await click('Guardar predicción')
await p.locator('.guide input').fill('10');await click('Iniciar simulación')
for(const m of [1,12,30]){
 if(m!==1)await click('Continuar al mes '+m)
 if(m!==1&&await btn('Ir al mes '+m).isVisible())await click('Ir al mes '+m)
}
await click('Reflexionar');await p.getByLabel('Mi reflexión').fill('@FICTICIO Disminuye el agua.')
await click('Guardar reflexión');await click('Ver explicación');await p.getByRole('radio').last().check();await click('Finalizar reto')
assert.ok((await read('f05c.reto.3')).selfAssessment)
await home();await click(/Juegos educativos/);await p.locator('.game-list button').first().click()
const slot=i=>p.locator('[data-pos="'+i+'"]')
for(const [i,v] of [...'CPX'].entries()){await p.locator('[data-id="'+v+'"]').click();await slot(i).click()}
assert.equal(await read('checks'),null)
await click('Comprobar cadena');await slot(0).dragTo(slot(1));await click('Comprobar cadena')
const g=await read('checks')
assert.ok(g.length===2&&g[0].fixed&&g[1].done)
await home();await panel();await shot('resultados')
for(const type of ['XLSX','CSV']){
const event=p.waitForEvent('download');await click(new RegExp('Descargar '+type));const file=await event
await file.saveAs('ejemplos/'+file.suggestedFilename());console.log(file.suggestedFilename())
}
p.once('dialog',d=>d.dismiss());await click('Eliminar mis registros');assert.ok(await read('d09.Pretest'))
p.once('dialog',d=>d.accept());await click('Eliminar mis registros');await p.locator('.profile').waitFor()
assert.equal(await read('d09.Pretest'),null)
assert.match(await p.evaluate(()=>localStorage.getItem('ecolab.f05c.reto.1')),/HISTORICO_ANONIMO/)
await profile('OTRO','DEMO');assert.ok(await read('d09.Pretest'))
assert.deepEqual(errors,[])
console.log('OK · reanudación, entregas inmutables, corrección, reto, juego, descargas y borrado selectivo')
}finally{await b.close()}