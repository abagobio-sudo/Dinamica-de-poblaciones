import {chromium} from 'playwright'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.ECOLAB_BROWSER})
try{
const p=await b.newPage()
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
await p.route('http://ecolab.test/**',r=>r.fulfill({path:resolve('dist','.'+new URL(r.request().url()).pathname)}))
await p.goto('http://ecolab.test/index.html')
await p.getByRole('button',{name:/Juegos educativos/}).click()
await p.locator('.game-list button').first().click()
const images=await p.evaluate(async()=>Promise.all(performance.getEntriesByType('resource').filter(r=>/\.(jpg|png)$/.test(r.name)).map(async r=>{const i=new Image();i.src=r.name;await i.decode();return [i.src,i.naturalWidth]})))
console.log(images,errors)
assert.equal(images.length,2)
assert.deepEqual(errors,[])
}finally{await b.close()}
