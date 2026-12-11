import {chromium} from 'playwright'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {mkdirSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {graph,label} from '../src/components/chainData.ts'
import {bookkey,counts} from '../src/components/workbook.ts'
const out=process.argv[3]||'capturas'
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.ECOLAB_BROWSER})
try{
const p=await browser.newPage({viewport:{width:1440,height:940},offline:true})
p.setDefaultTimeout(8000)
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
await p.goto(pathToFileURL(resolve(process.argv[2])).href)
const legacy=await p.evaluate(()=>{
 for(let i=1;i<=11;i++)localStorage.setItem('ecolab.f05c.reto.'+i,JSON.stringify({answer:'Anterior '+i,completed:true}))
 for(let i=1;i<=3;i++)localStorage.setItem('ecolab.f05d.juego.'+i,JSON.stringify({log:['Juego anterior '+i],connections:[],path:[],done:true,message:'OK'}))
 localStorage.setItem('ecolab.f05d2.cadenas',JSON.stringify({path:[],solved:[],log:['Cadena previa']}))
 return {...localStorage}
})
const btn=name=>p.getByRole('button',{name,exact:true})
const press=name=>btn(name).press('Enter')
const status=()=>p.locator('.reply').innerText()
const shot=async n=>{await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));await p.screenshot({fullPage:true,animations:'disabled',path:resolve(out,n+'.png')})}
const node=k=>p.locator('[data-node="'+k+'"]')
const pair=async e=>{await node(e[0]).press('Enter');await node(e[1]).click()}
await p.getByRole('button',{name:/Juegos educativos/}).click()
for(let b=0;b<2;b++){
await p.locator('.game-list button').nth(b+1).click()
for(let m=0;m<counts[b].length;m++){
 await p.locator('.lab nav button').nth(m).press('Enter')
 for(let n=0;n<counts[b][m];n++){
 await press('Ejercicio '+(n+1))
 const key=bookkey(b,m,n)
 const record=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
 if(!b){
 const ids=await p.locator('[data-node]').evaluateAll(nodes=>nodes.map(el=>el.dataset.node))
 const goal=graph.filter(e=>ids.includes(e[0])&&ids.includes(e[1]))
 if(m===0&&!n){
 for(const [edge,msg] of [['CP','invertida'],['XP','incorrecta'],['CL','no documentada'],['PC','correcto'],['PC','duplicada']]){await pair(edge);assert.ok((await status()).includes(msg),msg)}
 await press('Comprobar red');assert.match(await status(),/ausentes/)
 await p.getByLabel('Flechas',{exact:true}).selectOption('PC');await press('Quitar flecha')
 }
 if(m===1&&!n){
 await node('P').press('ArrowRight')
 assert.ok((await record()).layout.P)
 await node('P').dragTo(p.locator('.netboard'),{targetPosition:{x:150,y:65}})
 assert.ok((await record()).layout.P[0]>110)
 await press('Ampliar red');await press('Reducir red')
 }
 if(m===3){
 await node(n?'C':'R').click();await press('Eliminar organismo')
 for(const [i,re] of (n?[/^Lince ibérico$/,/^Herbáceas$/,/^Zorro$/,/Cambio en la captura/]:[/^Lechuza$/,/^Bellotas$/,/^Zorro$/,/El zorro podría/]).entries()){
 if(!i&&!n)await shot('red-D')
 await p.locator('.nettools').last().getByRole('button',{name:re}).press('Enter')
 }
 }else{
 const options=await p.locator('select[aria-label=Flechas] option').evaluateAll(os=>os.map(o=>o.value).filter(Boolean))
 if(m===2&&!n){await press('Comprobar red');await shot('red-C')}
 for(const e of options.filter(e=>!goal.includes(e))){await p.getByLabel('Flechas',{exact:true}).selectOption(e);await press('Quitar flecha')}
 for(const e of goal.filter(e=>!options.includes(e)))await pair(e)
 await press('Comprobar red')
 if(m===0)await p.locator('.nettools').last().getByRole('button',{name:n?'Zorro':'Ratón de campo',exact:true}).click()
 assert.deepEqual((await record()).answers.sort(),goal.sort())
 if(m<2&&!n)await shot('red-'+'AB'[m])
 }
 }else{
 const tiles=p.locator('.tiles button')
 const exact=t=>p.locator('.tiles').getByRole('button',{name:t,exact:true}).press('Enter')
 if(m===0){
 const answers=[{Herbáceas:0,Conejo:0,Agua:1,Rocas:1},{'Rana común':0,Descomponedores:0,'Luz solar':1,Detritos:3,Temperatura:1,Precipitaciones:1},{'Encina · bellotas':0,'Oxígeno disuelto':2,Detritos:3,Salinidad:2,'Ratón de campo':0,Agua:1}][n]
 await press('Comprobar clasificación');assert.match(await status(),/Revisa/)
 for(const [name,v] of Object.entries(answers))await p.getByLabel(name,{exact:true}).selectOption(String(v))
 await press('Comprobar clasificación')
 if(n===2)await shot('entorno-A')
 }
 if(m===1){
 await press('Agua');assert.match(await status(),/Busca/)
 for(const k of [n?'E':'P',n?'F':'C','D','W','s','r'])await press(k==='s'?'Luz solar':k==='r'?'Rocas':label(k))
 if(!n)await shot('entorno-B')
 }
 if(m===2){
 if(n!==1)await exact('Salinidad')
 if(n===0){await press('Comprobar relaciones');assert.match(await status(),/Faltan/);await exact('Salinidad')}
 else if(n===2)await exact('Salinidad')
 for(const t of [['Luz solar','Agua'],['Agua','Temperatura','Oxígeno disuelto'],['Agua','Temperatura']][n])await exact(t)
 await press('Comprobar relaciones')
 if(n===1)await shot('entorno-C')
 }
 if(m===3){
 const sets=[[/Puede bajar/,/Podría crecer menos/,/Podría faltar alimento al/],[/Puede subir/,/Podría crecer más/,/Puede haber/],[/Puede perderse/,/Podría reducirse/,/Podría faltar alimento a/],[/podrían obtener/,/Podría haber/,/podría encontrar menos presas/],[/encontrar menos ratones/,/Podría cazar/,/Podría cambiar/]]
 if(!n){await tiles.filter({hasText:'desaparecen'}).click();await press('Comprobar secuencia');assert.match(await status(),/extinción/);await p.locator('.sequence button').click()}
 for(const re of sets[n])await tiles.filter({hasText:re}).click()
 await press('Comprobar secuencia');if(!n)await shot('entorno-D')
 }
 if(m===4){
 if(!n){await exact('Son restos sin vida.');assert.match(await status(),/Revisa/)}
 await tiles.filter({hasText:[/Son organismos/,/ayuda a hidratarse/,/También dependen/,/Pueden recuperarse/][n]}).click()
 await tiles.filter({hasText:[/Crecen y obtienen/,/no aporta las calorías/,/pueden cambiar/,/tiempo para reproducirse/][n]}).click()
 if(n===3)await shot('entorno-E')
 }
 }
 assert.ok((await record()).done,key+' '+await status())
 console.log(key,'OK')
 }
}
await press('← Juegos')
}
await p.reload();await p.getByRole('button',{name:/Juegos educativos/}).click()
assert.match(await p.locator('.game-list').innerText(),/17 de 17/)
assert.ok(await p.evaluate(old=>Object.entries(old).every(([k,v])=>localStorage.getItem(k)===v),legacy))
const pending=p.waitForEvent('download');await press('Exportar retos y juegos en CSV')
const csv=readFileSync(await (await pending).path(),'utf8')
for(const text of ['Anterior 11','Juego anterior 3','Cadena previa','invertida','duplicada','Revisa','Detective ambiental 4'])assert.ok(csv.includes(text),text)
assert.equal(csv.split('\r\n').length,41)
const checks=await p.evaluate(()=>JSON.parse(localStorage.getItem('ecolab.checks')))
assert.equal(new Set(checks.filter(x=>x.done).map(x=>x.id)).size,25)
console.log('Comprobaciones',checks.length,'errores',checks.filter(x=>!x.ok).length,'superados',checks.filter(x=>x.fixed).length)
assert.deepEqual(errors,[])
console.log('OK · 25 ejercicios, teclado, clic, arrastre, persistencia, 15 registros previos, CSV de 40 filas y cabecera.')
}finally{await browser.close()}
