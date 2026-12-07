import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import { test, before, after } from 'node:test'
import { chromium } from 'playwright'
import { preview } from 'vite'
import { createRequire } from 'node:module'
import { OrthographicCamera, Vector3 } from 'three'
import { movement } from '../src/scene/motion.ts'
import { WORLD_SCALE, waterHeight } from '../src/scene/environment.ts'
import { relief } from '../src/scene/terrain.ts'
import { coverFor, acornCount, fungiCount, detritusExtent, symbolicCount } from '../src/scene/scale.ts'
import { simulate, simulateAnimals } from '../src/index.ts'
import { formatReading, number } from '../src/components/view.ts'

const require = createRequire(import.meta.url)
let browser
let server
let url

before(async () => {
  if(process.argv[2])url=pathToFileURL(process.argv[2]).href
  else {
  server = await preview({ preview: { host: '127.0.0.1', port: 4193, strictPort: true } })
  url = 'http://127.0.0.1:4193/'}
  browser = await chromium.launch({
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    ...(process.env.ECOLAB_BROWSER ? { executablePath: process.env.ECOLAB_BROWSER } : {}),
  })
})

after(async () => {
  await browser?.close()
  await server?.close()
})

async function withPage(run, options, view = '2d') {
  const page = await browser.newPage(options)
  page.setDefaultTimeout(15000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  try {
    await page.goto(url)
    await page.getByRole("button",{name:/Exploración libre/}).click()
    await page.getByRole('heading', { name: 'Simulador de ecosistemas' }).waitFor()
    if (view === '2d') await action(page, 'Vista 2D').click()
    await run(page)
    assert.deepEqual(errors, [])
  } finally {
    await page.close()
  }
}

const action = (page, name) => page.getByRole('button', { name, exact: true })
const activeMonth = page => page.getByRole('slider', { name: 'Mes activo' })
const row = (page, id) => page.locator(`.census tr[data-group="${id}"]`)
const reference = simulate()

async function seek(page, month) {
  await activeMonth(page).fill(String(month))
}

async function apply(page, kind, target, value) {
  await action(page,'Experimento avanzado').click()
  await page.getByLabel('Parámetro', { exact: true }).selectOption(kind)
  await page.locator('#target').selectOption(target)
  await page.locator('#value').fill(value)
  await action(page, 'Aplicar experimento').click()
  await action(page,'Cerrar panel').click()
  assert.equal(await activeMonth(page).inputValue(), '0')
}

async function checkRow(page, id, month, series) {
  await action(page,"Datos").click()
  const cells = row(page, id).locator('td')
  assert.equal(await cells.nth(0).textContent(), number.format(reference[month].biomass[id]))
  assert.equal(await cells.nth(1).textContent(), number.format(series[month].biomass[id]))
  assert.equal(await cells.nth(2).textContent(), id in reference[month].census ? formatReading(reference[month].census[id], 'census') : '—')
  assert.equal(await cells.nth(3).textContent(), id in series[month].census ? formatReading(series[month].census[id], 'census') : '—')
  await action(page,'Cerrar panel').click()
}

test('FUN01 · reloj, reproducción, cuatro velocidades, pausa, avance y reinicio', async () => {
  await withPage(async page => {
    await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') })
    await page.clock.pauseAt(new Date('2026-01-01T00:00:01Z'))
    await apply(page, 'abundance', 'C', '50')
    for (const [speed, delay] of [[0.5, 2000], [1, 1000], [2, 500], [4, 250]]) {
      await page.getByLabel('Velocidad').selectOption(String(speed))
      await action(page, '▶ Iniciar').click()
      await page.clock.runFor(delay)
      assert.equal(await activeMonth(page).inputValue(), '1')
      await action(page, 'Pausar').click()
      await page.clock.runFor(delay + 100)
      assert.equal(await activeMonth(page).inputValue(), '1')
      await action(page, 'Reiniciar').click()
      assert.equal(await activeMonth(page).inputValue(), '0')
      assert.match(await page.locator('.timeline [role=status]').textContent(), /Experimento activo/)
    }
    await seek(page, 59)
    await action(page, 'Avanzar un mes').click()
    assert.equal(await activeMonth(page).inputValue(), '60')
    assert.ok(await action(page, 'Avanzar un mes').isDisabled())
    assert.ok(await action(page, '▶ Iniciar').isDisabled())
    await action(page, 'Restaurar referencia').click()
    assert.equal(await activeMonth(page).inputValue(), '0')
    assert.match(await page.locator('.timeline [role=status]').textContent(), /Escenario de referencia/)
    await checkRow(page, 'C', 0, reference)
  })
})

test('FUN02 · cuatro tipos de intervención, reemplazo de experimento y referencia', async () => {
  await withPage(async page => {
    for (const [event, target, value, focal] of [
      [{ kind: 'abundance', group: 'C', factor: 0.5 }, 'C', '50', 'C'],
      [{ kind: 'resources', group: 'P', factor: 0.5 }, 'P', '50', 'P'],
      [{ kind: 'mortality', group: 'C', extra: 0.15 }, 'C', '0,15', 'C'],
      [{ kind: 'predation', link: 'C-Z', factor: 0.5 }, 'C-Z', '50', 'Z'],
    ]) {
      await apply(page, event.kind, target, value)
      const series = simulate(event)
      for (const month of [0, 6, 12, 36]) {
        await seek(page, month)
        await checkRow(page, focal, month, series)
        if (focal !== 'C') await checkRow(page, 'C', month, series)
      }
    }
  })
})

test('FUN03 · gráfica, panel 2D y ambas tablas comparten mes, grupo y magnitud', async () => {
  await withPage(async page => {
    await apply(page, 'mortality', 'C', '0,15')
    await seek(page, 36)
    await action(page, 'Ver gráfica de Conejo').click()
    await action(page,'Gráficas').click()
    await page.getByLabel('Magnitud').selectOption('census')
    const value = simulate({ kind: 'mortality', group: 'C', extra: 0.15 })[36].census.C
    const displayed = formatReading(value, 'census')
    assert.equal(await page.locator('.chart').getAttribute('data-month'), '36')
    assert.equal(await page.locator('.chart-reading').getAttribute('data-group'), 'C')
    assert.match(await page.locator('.chart-reading').textContent(), /Mes 36.*Conejo/)
    assert.equal(await page.locator('.chart-reading b').last().textContent(), displayed)
    assert.equal(await page.locator('.organism[data-group="C"] .organism-value b').textContent(), displayed)
    await action(page,'Cerrar panel').click()
    await checkRow(page,'C',36,simulate({kind:'mortality',group:'C',extra:.15}))
    await action(page,'Gráficas').click()
    await page.getByText('Ver tabla de la serie mensual', { exact: true }).click()
    assert.equal(await page.locator('#resultados tbody tr').count(), 61)
    assert.equal(await page.locator('#resultados tr[aria-current="true"] td').nth(1).textContent(), displayed)
  })
})

test('FUN04 · unidades, ocho grupos, detrito y siete enlaces D02', async () => {
  await withPage(async page => {
    assert.equal(await page.locator('.organism').count(), 8)
    await action(page,'Red trófica').click()
    assert.equal(await page.locator('.food-links li').count(), 7)
    await action(page,'Cerrar panel').click()
    assert.match(await page.locator('.detritus').textContent(), /kg\/km²/)
    const label = page.getByLabel('Grupo de la gráfica')
    await action(page,'Gráficas').click()
    await label.selectOption('C')
    await page.getByLabel('Magnitud').selectOption('census')
    await label.selectOption('E')
    assert.equal(await page.getByLabel('Magnitud').inputValue(), 'biomass')
    assert.match(await page.locator('.chart-reading').textContent(), /Bellotas.*kg\/km²/)
    await action(page,'Cerrar panel').click()
    await action(page,'Datos').click()
    assert.equal(await row(page, 'E').locator('td').nth(3).textContent(), '—')
  })
})

const canvas = page => page.locator('.dehesa-canvas')

test('F03-04 · inicialización sin WebGL y pérdida del contexto en uso', async () => {
  const page = await browser.newPage()
  try {
    await page.addInitScript(() => {
      const getContext = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function(type, ...args) {
        return type.startsWith('webgl') ? null : getContext.call(this, type, ...args)
      }
    })
    await page.goto(url)
    await page.getByRole("button",{name:/Exploración libre/}).click()
    await page.locator('.graphics-notice').waitFor()
    assert.equal(await action(page, 'Vista 2D').getAttribute('aria-pressed'), 'true')
    assert.equal(await canvas(page).count(), 0)
  } finally {
    await page.close()
  }
  await withPage(async page => {
    await apply(page, 'abundance', 'C', '50')
    await seek(page, 12)
    await canvas(page).evaluate(el => el.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
    await page.locator('.graphics-notice').waitFor()
    assert.equal(await activeMonth(page).inputValue(), '12')
    assert.equal(await action(page, 'Vista 2D').getAttribute('aria-pressed'), 'true')
    assert.equal(await canvas(page).count(), 0)
    await checkRow(page, 'C', 12, simulate({ kind: 'abundance', group: 'C', factor: .5 }))
  }, undefined, '3d')
})

test('F03-05 · preferencia reducida y cambio a 2D mediante teclado', async () => {
  await withPage(async page => {
    assert.equal(await page.locator('.scene-host').getAttribute('data-motion'), 'stopped')
    assert.equal(await page.getByLabel('Animación decorativa').isDisabled(), true)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.waitForFunction(() => document.querySelector('.scene-host')?.dataset.motion === 'active')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.waitForFunction(() => document.querySelector('.scene-host')?.dataset.motion === 'stopped')
    await page.keyboard.press('Tab')
    await page.keyboard.press('Enter')
    for (let i = 0; i < 32; i++) {
      if (await action(page, 'Vista 2D').evaluate(el => document.activeElement === el)) break
      await page.keyboard.press('Tab')
    }
    assert.ok(await action(page, 'Vista 2D').evaluate(el => document.activeElement === el))
    await page.keyboard.press('Enter')
    assert.equal(await action(page, 'Vista 2D').getAttribute('aria-pressed'), 'true')
    assert.equal(await canvas(page).count(), 0)
  }, { reducedMotion: 'reduce' }, '3d')
})

test('F03-06 · muestra de rendimiento en Chrome de este equipo', async () => {
  await withPage(async page => {
    await canvas(page).waitFor()
    const sample = await page.evaluate(async () => {
      const intervals = []
      let previous
      await new Promise(resolve => {
        function frame(time) {
          const drawn = Number(document.querySelector('.dehesa-canvas')?.dataset.frameTime)
          if (Number.isFinite(drawn) && drawn !== previous) {
            if (previous !== undefined) intervals.push(drawn - previous)
            previous = drawn
          }
          if (intervals.length < 24) requestAnimationFrame(frame)
          else resolve()
        }
        requestAnimationFrame(frame)
        setTimeout(resolve, 4600)
      })
      const canvas = document.querySelector('.dehesa-canvas')
      intervals.sort((a, b) => a - b)
      return { samples: intervals.length, fps: 1000 / intervals[Math.floor(intervals.length / 2)],
        calls: Number(canvas.dataset.drawCalls), triangles: Number(canvas.dataset.triangles),
        width: canvas.width, height: canvas.height }
    })
    assert.ok(sample.fps > 0 && sample.calls > 0 && sample.triangles > 0)
    console.log('Muestra WebGL', JSON.stringify(sample))
  }, { viewport: { width: 1440, height: 1050 } }, '3d')
})

test('F04a · vuelo articulado: posada, aleteo, planeo y retorno', () => {
  assert.equal(movement('L', 0, 0).mode, 'posada')
  assert.equal(movement('L', 6, 0).mode, 'aleteo')
  assert.equal(movement('L', 10, 0).mode, 'planeo')
  assert.ok(movement('L', 10, 0).height > 2)
  assert.notEqual(movement('L', 6, 0).wing, movement('L', 6.1, 0).wing)
  assert.equal(movement('L', 18, 0).height, 0)
  assert.ok(WORLD_SCALE>0)
  assert.equal(waterHeight(), .19)
  assert.ok(waterHeight(0) < waterHeight(.8) && waterHeight(.8) < waterHeight(1))
  assert.throws(() => waterHeight(-.1), RangeError)
})


test('ACC · contraste, teclado, reflujo y entrada inválida',async()=>{
  await withPage(async page=>{
    await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
    const violations=await page.evaluate(async()=>(await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]))
    assert.deepEqual(violations,[])
    await action(page,'Experimento avanzado').focus()
    await page.keyboard.press('Enter')
    await page.locator('#value').fill('151')
    await action(page,'Aplicar experimento').click()
    assert.equal(await page.locator('#value').getAttribute('aria-invalid'),'true')
    await page.keyboard.press('Escape')
    assert.ok(await action(page,'Experimento avanzado').evaluate(b=>b===document.activeElement))
    for(const width of [640,320]){
      await page.setViewportSize({width,height:900})
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    }
  })
})
