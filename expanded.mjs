import {lessons} from '../src/components/lessons.ts'
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {simulateClimate} from '../src/core/climate.ts'
import {referenceUnits,symbolicCount} from '../src/data/units.ts'
import {variation,formatReading} from '../src/components/view.ts'
const out=process.argv[3]||'capturas'
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.ECOLAB_BROWSER,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
 p.setDefaultTimeout(30000)
 const errors=[]
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 const btn=name=>p.getByRole('button',{name,exact:true})
 const click=name=>btn(name).click()
 const shot=async name=>{await p.screenshot({path:resolve(out,name+'.png')})}
 await p.goto(pathToFileURL(resolve(process.argv[2])).href)
 await p.getByRole('button',{name:/Retos ecológicos/}).click()
 const old=await p.evaluate(()=>{
 const v=JSON.stringify({completed:true,answer:'Registro anterior',prediction:'Hipótesis',experiment:{rain:100},feedback:'Prueba'})
 for(let i=1;i<=4;i++)localStorage.setItem('ecolab.f05c.reto.'+i,v)
 return v})
 await p.reload()
 await p.getByRole('button',{name:/Retos ecológicos/}).click()
 assert.equal(await p.locator('.challenge-list button').count(),11)
 assert.equal(await p.locator('.challenge-list button').filter({hasText:'Completado'}).count(),4)
 await shot('niveles')
 let dry
 for(let i=Number(process.argv[4]||4);i<11;i++){
  await p.locator('.challenge-list button').nth(i).click()
  const canvas=p.locator('.dehesa-canvas')
  await canvas.waitFor()
  const state=async()=>Promise.all(['counts','resources','climate'].map(async k=>JSON.parse(await canvas.getAttribute('data-'+k))))
  if(i===3)assert.deepEqual(await state(),dry)
  assert.ok(await btn('Guardar predicción').isDisabled())
  assert.equal(await p.locator('.stepper button:enabled').count(),0)
  if(i===10)await p.getByLabel('Variable').selectOption('6')
  await p.getByLabel('Mi predicción').fill('Creo que cambiará el alimento.')
  await click('Guardar predicción')
  assert.ok(await btn('Iniciar simulación').isDisabled())
  assert.ok(await btn('Añadir Lince').isDisabled())
  if(i<8){
   const [name,n]=[['Añadir Ratón de campo',10],['Quitar Lechuza',4],['Añadir Conejo',8],['Quitar Zorro',4]][i-4]
   for(let k=0;k<n;k++)await click(name)
  }else if(i<10)await p.locator('.guide input').fill(i===8?'35':'200')
  else await click('Lluvia al 50 %')
  await click('Iniciar simulación')
  const targets=[[12,30,60],[12,30,60],[12,24,60],[12,30,60],[6,30,60],[6,30,60],[6,30,60]][i-4]
  for(const [j,m] of targets.entries()){
   if(j)await click('Continuar al mes '+m)
   if(await btn('Ir al mes '+m).isVisible())await click('Ir al mes '+m)
   await btn(j===2?'Reflexionar':'Continuar al mes '+targets[j+1]).waitFor()
  }
  const m=60,s=simulateClimate([{from:0,until:60,rain:i===9?2:i===10?.5:1,temperature:i===8?35:20}],{...referenceUnits,...[{R:20},{L:0},{C:16},{Z:0},{},{},{}][i-4]})[m]
  const [counts,,weather]=await state()
  assert.equal(weather.water,s.climate.water)
  for(const k in counts)assert.equal(counts[k],symbolicCount(k,s.biomass[k]))
  if(i===2)dry=await state()
  await shot('reto-'+(i+1))
  await click('Vista 2D')
  assert.equal(await p.locator('.organism[data-group="C"] .organism-value b').textContent(),formatReading(s.census.C,'census'))
  await click('Vista 3D');await canvas.waitFor()
  await click('Reflexionar')
  await click('Gráficas y censos')
  assert.equal(await p.locator('.water-chart tbody tr').count(),m+1)
  await click('Cerrar panel')
  await p.getByLabel('Mi reflexión').fill('El alimento condiciona a los consumidores.')

  const key='ecolab.f05c.reto.'+(i+1)
  assert.equal(await btn('Ver explicación').count(),0)
  await click('Guardar reflexión')
  const before=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
  assert.ok(before.answer&&!before.feedback&&!before.completed&&before.results.length===3)
  assert.equal(await p.locator('.lesson').count(),0)
  if(i===0)await shot('reflexion')
  await click('Ver explicación')
  assert.equal(await p.locator('.lesson').innerText(),lessons[i].text)
  assert.ok(await btn('Finalizar reto').isDisabled())
  const options=p.getByRole('radio')
  assert.equal(await options.count(),3)
  await options.nth(i%3).check()
  if(i===0||i===10)await shot('aprende-'+(i+1))
  await click('Finalizar reto')
  const result=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
  assert.ok(result.completed&&result.prediction&&result.answer&&result.experiment)
  assert.ok(result.selfAssessment&&result.date&&result.attemptId&&result.challengeId===i+1)
  assert.equal(result.answer,before.answer)
  assert.deepEqual(result.results[2].biomass,s.biomass)
  assert.equal(await p.evaluate(old=>[1,2,3,4].every(i=>localStorage.getItem('ecolab.f05c.reto.'+i)===old),old),true)
  console.log(i+1,result.feedback)
  await shot('explicacion-'+(i+1))
  await click('Repetir reto')
  assert.equal(await p.getByLabel('Mi predicción').inputValue(),'')
  assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).attemptId,key),result.attemptId)
  await click('Todos los retos')
 }
 assert.deepEqual(errors,[])
 console.log('OK · siete secuencias, registros anteriores intactos, sincronización, registro y reinicio')
}finally{await browser.close()}
