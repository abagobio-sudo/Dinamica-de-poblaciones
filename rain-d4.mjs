import {chromium} from 'playwright'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.ECOLAB_BROWSER,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1280,height:720},reducedMotion:'no-preference',offline:true})
 await p.addInitScript(()=>{
   const proto=WebGL2RenderingContext.prototype,original=proto.drawArrays
   window.drops=[]
   proto.drawArrays=function(mode,first,count){
     if(mode===this.LINES&&count===440){
       const program=this.getParameter(this.CURRENT_PROGRAM)
       const matrix=this.getUniformLocation(program,'modelViewMatrix')
       window.drops.push(matrix?this.getUniform(program,matrix)[13]:null)
     }
     return original.call(this,mode,first,count)
   }
 })
 await p.goto(pathToFileURL(resolve(process.argv[2])).href)
 await p.getByRole('button',{name:/Exploración libre/}).click()
 await p.getByRole('button',{name:'Condiciones ambientales',exact:true}).click()
 await p.getByLabel('Experimento climático').selectOption('Lluvias abundantes')
 const seek=m=>p.getByLabel('Mes activo',{exact:true}).fill(String(m))
 await seek(18)
 await p.evaluate(()=>{window.drops=[]})
 await p.waitForFunction(()=>new Set(window.drops.filter(v=>v!=null)).size>=4)
 const transforms=await p.evaluate(()=>window.drops.slice(0,4))
 console.log('Mes 18 · 220 segmentos de lluvia. Traslación vertical en cuatro dibujos:',transforms)
 await seek(30)
 await p.waitForFunction(()=>!JSON.parse(document.querySelector('.dehesa-canvas').dataset.climate).shower)
 await p.evaluate(()=>{window.drops=[];window.start=Number(document.querySelector('.dehesa-canvas').dataset.frameTime)})
 await p.waitForFunction(()=>Number(document.querySelector('.dehesa-canvas').dataset.frameTime)>window.start+600)
 assert.equal(await p.evaluate(()=>window.drops.length),0)
 console.log('Mes 30 · Sin dibujos de lluvia con la animación activa.')
}finally{await b.close()}
