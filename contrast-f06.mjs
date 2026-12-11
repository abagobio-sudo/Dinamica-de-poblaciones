import {chromium} from 'playwright'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.ECOLAB_BROWSER})
try{
const p=await b.newPage({offline:true})
await p.goto(pathToFileURL(resolve('EcoLab.html')).href)
await p.locator('.profile').click()
await p.locator('dialog input').first().fill('FICTICIO')
await p.screenshot({path:'capturas/identificacion.png'})
const results=await p.locator('dialog h2,dialog label,dialog p,dialog input,dialog button').evaluateAll(elements=>{
 const luminance=color=>color.match(/\d+/g).slice(0,3).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0)
 return elements.map(e=>{
 let parent=e
 while(getComputedStyle(parent).backgroundColor==='rgba(0, 0, 0, 0)')parent=parent.parentElement
 const fg=getComputedStyle(e).color,bg=getComputedStyle(parent).backgroundColor
 const a=luminance(fg),b=luminance(bg)
 return [e.tagName,fg,bg,(Math.max(a,b)+.05)/(Math.min(a,b)+.05)]
 })
})
console.log(results)
assert.ok(results.every(x=>x[3]>=4.5))
}finally{await b.close()}