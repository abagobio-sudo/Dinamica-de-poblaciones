import {chromium} from 'playwright'
import {mkdtempSync,copyFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const file=join(mkdtempSync(join(tmpdir(),'ecolab-')),'EcoLab.html')
const browser=await chromium.launch({executablePath:process.env.ECOLAB_BROWSER})
try{
const p=await browser.newPage()
copyFileSync(process.argv[2],file)
await p.goto(pathToFileURL(file).href)
await p.getByRole('button',{name:/Retos ecológicos/}).click()
assert.equal(await p.locator('.challenge-list button').count(),11)
const before=await p.evaluate(()=>{
 for(let n=1;n<=11;n++)localStorage.setItem('ecolab.f05c.reto.'+n,JSON.stringify({completed:n!==3,answer:'Prueba '+n,feedback:'Ejemplo',prediction:'Hipótesis '+n,experiment:{rain:100}}))
 return {...localStorage}
})
copyFileSync(process.argv[3],file)
await p.reload()
await p.getByRole('button',{name:/Retos ecológicos/}).click()
assert.equal(await p.locator('.challenge-list button').count(),11)
assert.equal(await p.locator('.challenge-list button').filter({hasText:'Completado'}).count(),10)
assert.deepEqual(await p.evaluate(()=>({...localStorage})),before)
console.log('OK · Actualización F05c2 a F05d en la misma ruta temporal de Chrome. Once registros de prueba idénticos, diez completados y uno pendiente.')
}finally{await browser.close()}
