import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {simulateUnits} from '../src/core/model.ts'
import {referenceUnits,symbolicCount} from '../src/data/units.ts'
const b=await chromium.launch({executablePath:process.env.ECOLAB_BROWSER,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
  const p=await b.newPage({reducedMotion:'reduce'})
  await p.goto(pathToFileURL(resolve(process.argv[2]??'dist/EcoLab-F05b.html')).href)
    await p.getByRole("button",{name:/Exploración libre/}).click()
  const names={C:'Conejo',R:'Ratón de campo',Z:'Zorro',L:'Lechuza',X:'Lince'}
  const units={...referenceUnits}
  for(const id of Object.keys(names)){
    const add=p.getByRole('button',{name:'Añadir '+names[id],exact:true})
    for(let i=0;i<referenceUnits[id];i++){await add.click();units[id]++}
    assert.ok(await add.isDisabled())
  }
  async function checkSeries(){
    const series=simulateUnits(units)
    for(const month of [0,6,12,24,36]){
      await p.getByRole('slider',{name:'Mes activo'}).fill(String(month))
      const counts=JSON.parse(await p.locator('.dehesa-canvas').getAttribute('data-counts'))
      for(const id of Object.keys(names))assert.equal(counts[id],symbolicCount(id,series[month].biomass[id]))
    }
  }
  await checkSeries()
  for(const id of ['Z','L','X']){
    for(let i=units[id];i>0;i--)await p.getByRole('button',{name:'Quitar '+names[id],exact:true}).click()
    units[id]=0
  }
  await checkSeries()
  console.log('Dobles poblaciones y retirada de los tres depredadores: 5 especies × 5 meses × 2 escenarios; las 50 representaciones coinciden con el motor.')
}finally{await b.close()}
