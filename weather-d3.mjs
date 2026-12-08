import {chromium} from 'playwright'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const out=process.argv[3]||'capturas'
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.ECOLAB_BROWSER,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
 await p.goto(pathToFileURL(resolve(process.argv[2])).href)
 await p.getByRole('button',{name:/Modo docente/}).click()
 const c=p.locator('.dehesa-canvas')
 await c.waitFor()
 const data=async()=>JSON.parse(await c.getAttribute('data-climate'))
 const seek=async m=>p.getByLabel('Mes activo',{exact:true}).fill(String(m))
 const shot=async n=>{await p.waitForTimeout(280);await p.screenshot({path:resolve(out,n+'.png')})}
 const base=await data()
 assert.equal(base.clouds,2)
 assert.equal(await p.locator('.scene-host').getAttribute('data-motion'),'stopped')
 await shot('meteo-normal')
 for(const [name,key,count] of [['Sequía prolongada','sequia',0],['Ola de calor','calor',2],['Lluvias abundantes','lluvia',7]]){
 await p.getByLabel('Experimento climático').selectOption(name)
 await seek(18)
 const d=await data()
 assert.equal(d.clouds,count);assert.equal(d.shower,count===7);assert.equal(d.light,count===7?1.77-.54:1.77)
 console.log(name,d)
 await shot('meteo-'+key)
 await seek(30);assert.equal((await data()).clouds,2)
 await seek(18);assert.deepEqual(await data(),d)
 await seek(5);assert.deepEqual(await data(),base)
 await seek(6);assert.equal((await data()).clouds,count)
 await p.getByRole('button',{name:'Reiniciar',exact:true}).click();assert.deepEqual(await data(),base)
 }
 await seek(18);await p.getByRole('button',{name:'Girar a la derecha'}).click();await shot('meteo-giro')
 await p.getByRole('button',{name:'Restaurar referencia'}).click();await seek(18);assert.deepEqual(await data(),base)
 console.log('OK · 3 calendarios, avance, retroceso, giro, reinicio, referencia y movimiento reducido')
}finally{await browser.close()}
