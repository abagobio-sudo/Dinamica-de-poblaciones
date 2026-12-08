import {chromium} from 'playwright'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createRequire} from 'node:module'
const req=createRequire(import.meta.url)
const b=await chromium.launch({executablePath:process.env.ECOLAB_BROWSER,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:1024,height:768},reducedMotion:'reduce'})
p.setDefaultTimeout(10000)
const url=pathToFileURL(resolve(process.argv[2])).href
const click=async re=>p.getByRole('button',{name:re}).first().click()
p.on('pageerror',e=>console.log('ERROR',e.message))
async function audit(name){
 await p.addScriptTag({path:req.resolve('axe-core/axe.min.js')})
 const report=await p.evaluate(async()=>{
 const items=[...document.querySelectorAll('button,select,input,textarea')].filter(e=>e.getClientRects().length&&!e.disabled)
 const bad=items.filter(e=>e.getBoundingClientRect().right>innerWidth+1||e.scrollWidth>e.clientWidth+3&&e.tagName==='BUTTON')
 const res=await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})
 return {ancho:document.documentElement.scrollWidth,minControl:Math.min(...items.map(e=>parseFloat(getComputedStyle(e).fontSize))),desborde:bad.map(e=>e.textContent.slice(0,30)),incompletas:res.incomplete.length,violaciones:res.violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target,v.nodes[0].failureSummary])}
 })
 console.log(name,JSON.stringify(report))
}
await p.goto(url);await audit('Menu')
await click(/Modo docente/);await audit('Docente')
await click('Vista 2D');await click('Volver');await audit('2D')
for(const panel of ['Gráficas','Comparar poblaciones','Datos','Red trófica','Experimento avanzado','Ayuda']){
 await click(panel);await audit(panel);await click('Cerrar panel')
}
await click('Menú principal');await click(/Retos ecológicos/);await audit('Retos')
await p.locator('.challenge-list button').first().click();await audit('Predice')
await p.goto(url);await click(/Juegos educativos/);await audit('Juegos')
for(let i=0;i<3;i++){
 await p.locator('.game-list button').nth(i).click()
 const tabs=p.locator('.foodlab nav button')
 for(let j=0;j<await tabs.count();j++){await tabs.nth(j).click();await audit('Juego'+(i+1)+'-'+(j+1))}
 await click('← Juegos')
}
}finally{await b.close()}
