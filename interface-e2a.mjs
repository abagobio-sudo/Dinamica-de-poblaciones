import {chromium} from 'playwright'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
const out=process.argv[3]||'capturas'
mkdirSync(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.ECOLAB_BROWSER,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
for(const [width,height] of [[1280,720],[1440,900]]){
const page=await b.newPage({viewport:{width,height},reducedMotion:'reduce'})
const btn=name=>page.getByRole('button',{name,exact:typeof name==='string'})
const url=process.argv[2]
let before
for(const f of [url.replace('F05e2a','F05e'),url]){
await page.goto(pathToFileURL(resolve(f)).href)
if(f===url)assert.equal(await btn(/Modo docente/).count(),0)
await btn(/Exploración libre/).click()
const canvas=page.locator('.dehesa-canvas[data-climate]')
await canvas.waitFor()
const box=await canvas.boundingBox()
console.log(width,height,f,box)
if(f!==url){before=box;continue}
assert.ok(box.height*box.width>before.height*before.width)
assert.equal(await btn(/proyección/).count(),0)
assert.doesNotMatch(await page.locator('.dehesa').innerText(),/vista del ecosistema|°C/i)
await btn('Condiciones ambientales').click()
await page.getByLabel(/Temperatura ·/).waitFor()
await page.getByLabel('Experimento climático').selectOption('Lluvias abundantes')
await page.getByRole('slider',{name:'Mes activo'}).fill('18')
await page.waitForTimeout(500)
await page.screenshot({path:resolve(out,'exploracion-'+width+'.png')})
await btn('Vista 2D').click()
assert.equal(await page.getByRole('slider',{name:'Mes activo'}).inputValue(),'18')
await btn('Pantalla completa').click()
assert.ok(await page.evaluate(()=>!!document.fullscreenElement))
await btn('Salir de pantalla completa').click()
}
await page.close()
}
console.log('OK · ampliación, menú, clima, 2D y pantalla completa')
}finally{await b.close()}
