import {chromium} from 'playwright'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({executablePath:process.env.ECOLAB_BROWSER,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
  for(const [width,height] of [[1280,720],[1920,1080]]){
    const page=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'})
    await page.goto(pathToFileURL(resolve(process.argv[2]??'dist/EcoLab-F05a.html')).href)
    await page.getByRole('button',{name:'Modo proyección'}).click()
    await page.waitForTimeout(5000)
    const result=await page.evaluate(async()=>{
      const canvas=document.querySelector('.dehesa-canvas'), intervals=[]
      let prior=Number(canvas.dataset.frameTime)
      const end=performance.now()+4000
      while(performance.now()<end){
        await new Promise(requestAnimationFrame)
        const now=Number(canvas.dataset.frameTime)
        if(now>prior){intervals.push(now-prior);prior=now}
      }
      intervals.sort((a,b)=>a-b)
      return {frames:intervals.length,medianFps:1000/intervals[Math.floor(intervals.length/2)],buffer:[canvas.width,canvas.height],calls:canvas.dataset.drawCalls,triangles:canvas.dataset.triangles}
    })
    console.log(JSON.stringify({version:browser.version(),viewport:[width,height],...result}))
    await page.close()
  }
}finally{await browser.close()}
