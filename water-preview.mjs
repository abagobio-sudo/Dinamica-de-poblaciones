import {chromium} from 'playwright'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.ECOLAB_BROWSER,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:1280,height:720},reducedMotion:'reduce'})
p.setDefaultTimeout(5000)
await p.goto(pathToFileURL(resolve('dist/preliminar.html')).href)
await p.getByRole('button',{name:/Modo docente/}).click()
await p.getByLabel('Experimento climático').selectOption('Sequía prolongada')
const slider=p.getByRole('slider',{name:'Mes activo'})
await slider.fill('29')
assert.equal(await p.locator('.current-weather').innerText(),'Sequía prolongada')
await p.getByRole('button',{name:'Añadir Conejo'}).click()
assert.equal(await slider.inputValue(),'29')
await p.getByText('Volver',{exact:true}).click()
await p.getByText('Gráficas',{exact:false}).first().click()
assert.equal(await p.locator('.water-chart tr[aria-current=true] th').textContent(),'29')
assert.equal(await p.locator('.water-chart tbody tr').count(),61)
await slider.fill('40')
assert.equal(await p.locator('.current-weather').innerText(),'Clima normal')
assert.equal(await p.locator('.water-chart tr[aria-current=true] th').textContent(),'40')
console.log('OK: clima activo, edición sin reinicio, 61 lecturas y sincronización en los meses 29 y 40')
}finally{await b.close()}
