import {chromium} from 'playwright'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {simulateClimate} from '../src/core/climate.ts'
import {coverFor,acornCount} from '../src/scene/scale.ts'
const b=await chromium.launch({executablePath:process.env.ECOLAB_BROWSER,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
const reference=[]
try{
for(const version of process.argv[3]?[3,2]:[2]){
 const p=await b.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce',offline:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(pathToFileURL(resolve(process.argv[version])).href)
 await p.getByRole('button',{name:/Modo docente/}).click()
 const c=p.locator('.dehesa-canvas')
 await c.waitFor()
 const data=async k=>JSON.parse(await c.getAttribute('data-'+k))
 const seek=async m=>p.getByLabel('Mes activo',{exact:true}).fill(String(m))
 const base=await data('climate')
 assert.equal(base.shower,false)
 assert.equal(await p.locator('.scene-host').getAttribute('data-motion'),'stopped')
 let i=0
 async function capture(name){
 const png=await c.screenshot({animations:'disabled',style:'.ecosystem-head{visibility:hidden!important}'})
 const hash=createHash('sha256').update(png).digest('hex')
 console.log(process.argv[version],name,hash,await c.getAttribute('data-draw-calls'),await c.getAttribute('data-triangles'))
 if(version===3)reference.push(hash)
 else if(reference.length)assert.equal(hash,reference[i++])
 }
 await capture('Referencia')
 for(const [name,temperature,rain] of [['Sequía prolongada',20,.1],['Ola de calor',35,1],['Lluvias abundantes',20,2]]){
 const series=simulateClimate([{from:6,until:30,temperature,rain}])
 await p.getByLabel('Experimento climático').selectOption(name)
 for(const m of [5,6,18,29,30,60,18,0]){
 await seek(m)
 const d=await data('climate'),res=await data('resources'),s=series[m]
 assert.ok(!('clouds' in d)&&!('light' in d))
 assert.equal(d.rain,s.climate.rain);assert.equal(d.temperature,s.climate.temperature)
 assert.equal(d.shower,s.climate.rain>1.05)
 assert.equal(d.water,s.climate.water);assert.equal(d.waterScale,Math.sqrt(s.climate.water/.8))
 assert.equal(res.cover,coverFor(s.biomass.P));assert.equal(res.acorn,acornCount(s.biomass.E))
 if(version===2)assert.ok((await p.locator('.dehesa .month-chip').textContent()).includes(s.climate.temperature+' °C · Lluvia '+Math.round(s.climate.rain*100)+' %'))
 }
 await seek(18);await capture(name)
 console.log('Mes 18',await data('climate'))
 await p.getByRole('button',{name:'Reiniciar',exact:true}).click();assert.deepEqual(await data('climate'),base)
 }
 await seek(18);await p.getByRole('button',{name:'Girar a la derecha'}).click();await capture('Lluvia con giro')
 await p.getByRole('button',{name:'Restaurar referencia'}).click();await seek(18);assert.deepEqual(await data('climate'),base)
 assert.deepEqual(errors,[]);await p.close()
}
console.log('OK · clima, lluvia, agua, cobertura, bellotas, indicadores, reinicio y restauración.',reference.length,'comparaciones de lienzo.')
}finally{await b.close()}
