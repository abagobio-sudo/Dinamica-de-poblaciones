import {chromium} from 'playwright'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
const require=createRequire(import.meta.url)
const browser=await chromium.launch({executablePath:process.env.ECOLAB_BROWSER})
try{
const p=await browser.newPage({offline:true,viewport:{width:1280,height:800},reducedMotion:'reduce'})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('request',r=>{if(/^http/.test(r.url()))errors.push(r.url())})
await p.goto(pathToFileURL(resolve(process.argv[2]||'EcoLab.html')).href)
const key=k=>p.keyboard.press(k)
const btn=name=>p.getByRole('button',{name,exact:typeof name==='string'})
async function reach(l){
 for(let n=0;n<55;n++){
  if(await l.evaluate(e=>document.activeElement===e))return
  await key('Tab')
 }
 throw Error('Control inaccesible por Tab '+await l.innerText())
}
async function press(name){await reach(btn(name));await key('Enter')}
let failures=0
async function audit(name){
 if(!await p.evaluate(()=>!!window.axe))await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
 const result=await p.evaluate(async()=>{
 const r=await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})
 return {issues:r.violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target,v.nodes[0].failureSummary]),manual:r.incomplete.map(x=>x.id)}
 })
 failures+=result.issues.length
 console.log(name,JSON.stringify(result))
}
console.log(browser.version())
await audit('Menú')
await press(/Usar código/)
await audit('Identificación')
await reach(p.locator('input[name=a]'));await p.keyboard.type('FICTICIO')
await key('Tab');await p.keyboard.type('TECLADO')
await Promise.all([p.waitForEvent('load'),press('Activar código')])
assert.match(await p.locator('.profile').innerText(),/FICTICIO/)
await press(/Evaluación del aprendizaje/)
await audit('Panel')
for(const kind of ['Pretest','Postest']){
 await press('Iniciar '+kind)
 await reach(p.getByRole('radio').first());await key('Space');await key('ArrowDown')
 assert.ok(await p.getByRole('radio').nth(1).isChecked())
 if(kind==='Pretest'){
 await audit('Pregunta')
 await press('Siguiente');await press('Anterior')
 assert.ok(await p.getByRole('radio').nth(1).isChecked())
 await press('Guardar y salir');await press('Continuar Pretest')
 }
 await press('Revisar respuestas')
 if(kind==='Pretest')await audit('Revisión')
 p.once('dialog',d=>d.accept());await press('Entregar prueba')
 await p.locator('h1').filter({hasText:'entregado'}).waitFor()
 if(kind==='Postest')await audit('Explicaciones')
 await press('Consultar resultados')
}
await audit('Resultados')
for(const format of ['XLSX','CSV']){
 const event=p.waitForEvent('download');await press(new RegExp('Descargar '+format));assert.equal(await (await event).failure(),null)
}
p.once('dialog',d=>d.dismiss());await press('Eliminar mis registros')
assert.deepEqual(errors,[])
console.log('Teclado OK, descargas OK, sin peticiones externas. Incidencias automáticas:',failures)
assert.equal(failures,0)
}finally{await browser.close()}