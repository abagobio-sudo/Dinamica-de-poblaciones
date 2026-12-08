import {chromium} from 'playwright'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.ECOLAB_BROWSER,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
for(const [width,height] of [[1024,768],[1280,720],[1366,768],[1920,1080]]){
const p=await b.newPage({viewport:{width,height},reducedMotion:'reduce'})
p.setDefaultTimeout(9000)
const errors=[],warnings=[]
p.on('pageerror',e=>errors.push(e.message.slice(0,120)))
p.on('console',m=>{if(['warning','error'].includes(m.type()))(m.type()==='error'?errors:warnings).push(m.text().slice(0,120))})
await p.goto(pathToFileURL(resolve(process.argv[2])).href)
const btn=name=>p.getByRole('button',{name,exact:typeof name==='string'})
await btn(/Modo docente/).waitFor()
const load=await p.evaluate(()=>performance.getEntriesByType('navigation')[0].loadEventEnd)
const start=Date.now()
await btn(/Modo docente/).click()
await p.locator('.dehesa-canvas[data-climate]').waitFor()
const scene=Date.now()-start
await p.getByLabel('Experimento climático').selectOption('Lluvias abundantes')
const slider=p.getByRole('slider',{name:'Mes activo'})
await slider.fill('18')
const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
assert.ok(overflow<=1)
await btn('Vista 2D').click()
assert.equal(await slider.inputValue(),'18')
const times=await slider.evaluate(async(e,n)=>{
 const a=[],set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set
 for(let i=0;i<n;i++){
 const t=performance.now();set.call(e,String(i%61));e.dispatchEvent(new Event('input',{bubbles:true}))
 await new Promise(requestAnimationFrame)
 if(+e.value!==i%61)throw Error('mes')
 a.push(performance.now()-t)
 }
 a.sort((x,y)=>x-y);return [n,a[Math.floor(n/2)],a[Math.floor(n*.95)]]
},width===1280?305:5)
await btn('Volver').click()
await btn('Red trófica').click()
const lines=await p.locator('svg.network line').evaluateAll(a=>a.map(l=>l.x2.baseVal.value-l.x1.baseVal.value))
assert.equal(lines.length,7);assert.ok(lines.every(v=>v>0))
await btn('Cerrar panel').click()
await btn('Comparar poblaciones').click()
await btn('Cerrar panel').click()
console.log(JSON.stringify({version:b.version(),width,height,load,scene,overflow,times,lines,errors,warnings:[...new Set(warnings)]}))
assert.deepEqual(errors,[])
await p.close()
}
}finally{await b.close()}
