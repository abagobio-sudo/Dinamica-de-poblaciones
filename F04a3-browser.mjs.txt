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
  server = await preview({ preview: { host: '127.0.0.1', port: 4193, strictPort: true } })
  url = 'http://127.0.0.1:4193/'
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
    await page.getByRole('heading', { name: 'Dinámica de poblaciones' }).waitFor()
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
  if (!await page.locator('.advanced').evaluate(el => el.open)) await page.locator('.advanced summary').click()
  await page.getByLabel('Parámetro', { exact: true }).selectOption(kind)
  await page.locator('#target').selectOption(target)
  await page.locator('#value').fill(value)
  await action(page, 'Aplicar experimento').click()
  assert.equal(await activeMonth(page).inputValue(), '0')
}

async function checkRow(page, id, month, series) {
  const cells = row(page, id).locator('td')
  assert.equal(await cells.nth(0).textContent(), number.format(reference[month].biomass[id]))
  assert.equal(await cells.nth(1).textContent(), number.format(series[month].biomass[id]))
  assert.equal(await cells.nth(2).textContent(), id in reference[month].census ? formatReading(reference[month].census[id], 'census') : '—')
  assert.equal(await cells.nth(3).textContent(), id in series[month].census ? formatReading(series[month].census[id], 'census') : '—')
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
    await seek(page, 35)
    await action(page, 'Avanzar un mes').click()
    assert.equal(await activeMonth(page).inputValue(), '36')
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
    await page.getByLabel('Magnitud').selectOption('census')
    const value = simulate({ kind: 'mortality', group: 'C', extra: 0.15 })[36].census.C
    const displayed = formatReading(value, 'census')
    assert.equal(await page.locator('.chart').getAttribute('data-month'), '36')
    assert.equal(await page.locator('.chart-reading').getAttribute('data-group'), 'C')
    assert.match(await page.locator('.chart-reading').textContent(), /Mes 36.*Conejo/)
    assert.equal(await page.locator('.chart-reading b').last().textContent(), displayed)
    assert.equal(await page.locator('.organism[data-group="C"] .organism-value b').textContent(), displayed)
    assert.equal(await row(page, 'C').locator('td').nth(3).textContent(), displayed)
    await page.getByText('Ver tabla de la serie mensual', { exact: true }).click()
    assert.equal(await page.locator('#resultados tbody tr').count(), 37)
    assert.equal(await page.locator('#resultados tr[aria-current="true"] td').nth(1).textContent(), displayed)
  })
})

test('FUN04 · unidades, ocho grupos, detrito y siete enlaces D02', async () => {
  await withPage(async page => {
    assert.equal(await page.locator('.organism').count(), 8)
    assert.equal(await page.locator('.food-links li').count(), 7)
    assert.match(await page.locator('.detritus').textContent(), /kg\/km²/)
    const label = page.getByLabel('Grupo de la gráfica')
    await label.selectOption('C')
    await page.getByLabel('Magnitud').selectOption('census')
    await label.selectOption('E')
    assert.equal(await page.getByLabel('Magnitud').inputValue(), 'biomass')
    assert.match(await page.locator('.chart-reading').textContent(), /Bellotas.*kg\/km²/)
    assert.equal(await row(page, 'E').locator('td').nth(3).textContent(), '—')
  })
})

test('ACC01 · experimento completo por teclado y foco visible', async () => {
  await withPage(async page => {
    await page.keyboard.press('Tab')
    assert.match(await page.evaluate(() => document.activeElement.textContent), /Saltar/)
    await page.keyboard.press('Enter')
    async function tabTo(selector) {
      for (let attempt = 0; attempt < 36; attempt++) {
        if (await page.locator(selector).evaluate(element => element === document.activeElement)) return
        await page.keyboard.press('Tab')
      }
      assert.fail(`El teclado no alcanzó ${selector}`)
    }
    await tabTo('.view-switch button:last-child')
    await page.keyboard.press('Enter')
    assert.equal(await action(page, 'Vista 2D').getAttribute('aria-pressed'), 'true')
    await tabTo('.advanced summary')
    await page.keyboard.press('Enter')
    await tabTo('#variable')
    assert.equal(await page.locator('#variable').evaluate(element => element.matches(':focus-visible')), true)
    assert.equal(await page.locator('#variable').evaluate(element => getComputedStyle(element).outlineWidth), '3px')
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('ArrowDown')
    await tabTo('#value')
    await page.keyboard.press('Control+A')
    await page.keyboard.type('0,15')
    await page.keyboard.press('Enter')
    assert.match(await page.locator('.timeline [role=status]').textContent(), /Mortalidad adicional animal/)
    await tabTo('.timeline-slider input')
    await page.keyboard.press('End')
    assert.equal(await activeMonth(page).inputValue(), '36')
    await tabTo('#resultados summary')
    await page.keyboard.press('Enter')
    assert.ok(await page.locator('#resultados table').isVisible())
  }, { reducedMotion: 'reduce' }, '3d')
})

test('ACC02 · axe, contraste, estilos de línea y reflujo', async () => {
  await withPage(async page => {
    await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') })
    const audit = await page.evaluate(async () => {
      const result = await axe.run({ runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } })
      return result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(node => node.target) }))
    })
    assert.deepEqual(audit, [])
    assert.notEqual(await page.locator('.reference-line').evaluate(line => getComputedStyle(line).strokeDasharray), 'none')
    assert.equal(await page.locator('.experiment-line').evaluate(line => getComputedStyle(line).strokeDasharray), 'none')
    await page.locator('.advanced summary').click()
    for (const width of [640, 320]) {
      await page.setViewportSize({ width, height: 900 })
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      assert.ok(await action(page, 'Aplicar experimento').isVisible())
    }
    await page.addStyleTag({ content: 'html { font-size: 32px }' })
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  }, { viewport: { width: 1280, height: 900 } })
})

test('ACC03 · nombres, estados, tablas semánticas y aviso accesible de error', async () => {
  await withPage(async page => {
    await page.locator('.advanced summary').click()
    await page.locator('#value').fill('151')
    await action(page, 'Aplicar experimento').click()
    assert.match(await page.getByRole('alert').textContent(), /50 y 150/)
    assert.equal(await page.locator('#value').getAttribute('aria-invalid'), 'true')
    assert.match(await page.locator('.timeline [role=status]').textContent(), /Escenario de referencia/)
    await apply(page, 'abundance', 'C', '100')
    assert.equal(await page.getByRole('alert').textContent(), '')
    assert.equal(await page.locator('#value').getAttribute('aria-invalid'), 'false')
    assert.equal(await action(page, 'Ver gráfica de Conejo').getAttribute('aria-pressed'), 'true')
    assert.equal(await page.getByRole('columnheader', { name: 'Censo exp.' }).count(), 1)
    assert.equal(await page.getByRole('rowheader', { name: 'Bellotas' }).count(), 1)
    const snapshot = await page.locator('#experiment-title').evaluate(heading => heading.parentElement.parentElement.outerHTML)
    assert.match(snapshot, /role="alert"/)
  })
})

const canvas = page => page.locator('.dehesa-canvas')

test('F03-01 · escala fija monótona, límite y censo subunitario', () => {
  for (const id of ['C', 'R', 'Z', 'L', 'X']) {
    assert.equal(symbolicCount(id, 0), 0)
    assert.equal(symbolicCount(id, 1e-12), 1)
    let previous = 0
    for (let i = 0; i <= 600; i++) {
      const count = symbolicCount(id, i * reference[0].biomass[id] / 100)
      assert.ok(count >= previous && count <= 12)
      previous = count
    }
    assert.equal(previous, 12)
  }
  const initialCounts = ['C', 'R', 'Z', 'L', 'X'].map(id => symbolicCount(id, reference[0].biomass[id]))
  assert.deepEqual(initialCounts, [8, 10, 4, 3, 2])
  assert.equal(new Set([coverFor, acornCount, fungiCount, detritusExtent].map(fn => fn(0))).size, 1)
  assert.ok(Math.max(...[[-8, -6], [9, 4], [0, 6]].map(([x, z]) => relief(x, z))) - relief(0, 6) > .75)
  assert.equal(formatReading(0, 'census'), '0')
  assert.equal(formatReading(.4, 'census'), '<1')
  assert.equal(formatReading(.8, 'census'), '<1')
  assert.equal(formatReading(8.61, 'census'), '9')
})

test('F03-02 · escena y datos sincronizados, cambios de vista y movimiento decorativo', async () => {
  await withPage(async page => {
    await canvas(page).waitFor()
    await page.getByLabel('Animación decorativa').uncheck()
    await apply(page, 'abundance', 'C', '50')
    assert.equal(JSON.parse(await canvas(page).getAttribute('data-counts')).C, symbolicCount('C', 15))
    await seek(page, 36)
    const series = simulate({ kind: 'abundance', group: 'C', factor: .5 })
    assert.equal(await canvas(page).getAttribute('data-month'), '36')
    assert.equal(JSON.parse(await canvas(page).getAttribute('data-counts')).C, symbolicCount('C', series[36].biomass.C))
    assert.equal(await canvas(page).count(), 1)
    const b = series[36].biomass
    const resources = JSON.parse(await canvas(page).getAttribute('data-resources'))
    assert.deepEqual(resources, { cover: coverFor(b.P), acorn: acornCount(b.E), fungi: fungiCount(b.D), detritus: detritusExtent(b.T) })
    await page.getByLabel('Organismo en la escena').selectOption('C')
    await page.getByLabel('Magnitud').selectOption('census')
    const expected = formatReading(series[36].census.C, 'census')
    assert.equal(await page.locator('.scene-inspector strong').textContent(), expected)
    assert.equal(await page.locator('.chart-reading b').last().textContent(), expected)
    await checkRow(page, 'C', 36, series)
    await action(page, 'Vista 2D').click()
    assert.equal(await canvas(page).count(), 0)
    assert.equal(await activeMonth(page).inputValue(), '36')
    assert.equal(await page.locator('.organism[data-group="C"] .organism-value b').textContent(), expected)
    await action(page, 'Vista 3D').click()
    assert.equal(await page.getByLabel('Organismo en la escena').inputValue(), 'C')
    assert.equal(await page.getByLabel('Animación decorativa').isChecked(), false)
    await page.getByLabel('Animación decorativa').check()
    await page.waitForTimeout(330)
    await page.getByLabel('Animación decorativa').uncheck()
    assert.equal(await activeMonth(page).inputValue(), '36')
    await checkRow(page, 'C', 36, series)
    await apply(page, 'mortality', 'C', '0,15')
    assert.equal(await page.locator('.event-band').count(), 1)
    assert.match(await page.locator('.event-key').textContent(), /6 al 12/)
    await action(page, 'Restaurar referencia').click()
    assert.equal(await page.locator('.event-band').count(), 0)
  }, { viewport: { width: 1440, height: 1000 } }, '3d')
})

test('F03-03 · cámara orbital, zoom, desplazamiento, restauración y selección por puntero', async () => {
  await withPage(async page => {
    const scene = canvas(page)
    await scene.waitFor()
    const first = await scene.getAttribute('data-camera')
    assert.ok(first)
    const bounds = await scene.boundingBox()
    const midX = bounds.x + bounds.width / 2
    const midY = bounds.y + bounds.height / 2
    await page.mouse.move(midX, midY)
    await page.mouse.down()
    await page.mouse.move(midX + 85, midY + 45, { steps: 5 })
    await page.mouse.up()
    const rotated = await scene.getAttribute('data-camera')
    assert.notDeepEqual(rotated, first)
    await page.mouse.move(midX, midY)
    await page.mouse.down({ button: 'right' })
    await page.mouse.move(midX - 40, midY + 20, { steps: 5 })
    await page.mouse.up({ button: 'right' })
    const panned = await scene.getAttribute('data-camera')
    assert.notDeepEqual(panned, rotated)
    await page.mouse.move(midX, midY)
    await page.mouse.wheel(0, -180)
    await page.waitForFunction(previous => document.querySelector('.dehesa-canvas')?.dataset.camera !== previous, panned)
    await action(page, 'Restaurar cámara').click()
    assert.equal(await scene.getAttribute('data-camera'), first)
    const horizontal = 17.6 * bounds.width / bounds.height
    const camera = new OrthographicCamera(-horizontal, horizontal, 17.6, -17.6, .2, 345)
    camera.position.set(29, 41, 52)
    camera.lookAt(-3.2, .8, -4.8)
    camera.updateMatrixWorld()
    const center = new Vector3(3.5 * WORLD_SCALE, relief(3.5, 4.4) + .86, 4.4 * WORLD_SCALE).project(camera)
    await scene.click({ position: { x: (center.x + 1) * bounds.width / 2, y: (1 - center.y) * bounds.height / 2 } })
    assert.equal(await page.getByLabel('Grupo de la gráfica').inputValue(), 'Z')
    if (process.env.ECOLAB_CAPTURE) {
      await scene.screenshot({ path: process.env.ECOLAB_CAPTURE })
    }
  }, { viewport: { width: 1440, height: 1050 }, reducedMotion: 'reduce' }, '3d')
})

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
    for (let i = 0; i < 10; i++) {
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
  assert.ok(Math.abs(WORLD_SCALE ** 2 - 5) < 1e-12)
  assert.equal(waterHeight(), .19)
  assert.ok(waterHeight(0) < waterHeight(.8) && waterHeight(.8) < waterHeight(1))
  assert.throws(() => waterHeight(-.1), RangeError)
})

test('F04a · proyección, controles visibles, pantalla completa y reflujo', async () => {
  await withPage(async page => {
    await apply(page, 'abundance', 'C', '50')
    await seek(page, 8)
    await action(page, 'Modo proyección').click()
    const summary = page.getByRole('region', {name:'Resumen de poblaciones'})
    assert.equal(await summary.getByRole('button').count(), 8)
    for (const [width, height] of [[1280,720],[1920,1080]]) {
      await page.setViewportSize({width,height})
      for (const name of ['Salir de proyección','Avanzar un mes','Reiniciar','Pausar']) {
        const rect = await action(page,name).boundingBox()
        assert.ok(rect && rect.y >= 0 && rect.y + rect.height <= height, name)
      }
      assert.equal(await page.locator('#contenido').evaluate(el => el.scrollWidth <= el.clientWidth), true)
    }
    await action(page, 'Avanzar un mes').click()
    assert.equal(await activeMonth(page).inputValue(), '9')
    await action(page, 'Pantalla completa').click()
    await action(page, 'Salir de pantalla completa').waitFor()
    assert.ok(await page.evaluate(() => Boolean(document.fullscreenElement)))
    await action(page, 'Salir de pantalla completa').click()
    await page.setViewportSize({width: 640,height: 520})
    await page.addStyleTag({content:'html { font-size: 32px }'})
    assert.equal(await page.locator('#contenido').evaluate(el => el.scrollWidth <= el.clientWidth), true)
    await action(page, 'Salir de proyección').click()
    assert.equal(await activeMonth(page).inputValue(), '9')
    assert.match(await page.locator('.timeline [role=status]').textContent(), /Experimento activo/)
  }, {viewport: {width:1280,height:720}, reducedMotion:'reduce'})
})

test('F04a · calidad ajustable y pausa de animación fuera del encuadre', async () => {
  await withPage(async page => {
    const scene = canvas(page)
    await scene.waitFor()
    const quality = page.getByLabel('Calidad')
    await quality.selectOption('low')
    const low = await scene.getAttribute('width')
    await quality.selectOption('high')
    assert.ok(Number(await scene.getAttribute('width')) > Number(low))
    await page.evaluate(() => window.scrollTo(0,document.body.scrollHeight))
    await page.waitForTimeout(360)
    const last = await scene.getAttribute('data-frame-time')
    await page.waitForTimeout(420)
    assert.equal(await scene.getAttribute('data-frame-time'), last)
  }, {viewport:{width:1440,height:1000}}, '3d')
})

test('Interacción directa · cinco grupos, censo, modelos, proyección y evolución', async () => {
  await withPage(async page => {
    const edits = { C: 0, R: 0, Z: 0, L: 0, X: 0 }
    const scene = page.locator('.dehesa-canvas')
    const counts = async () => JSON.parse(await scene.getAttribute('data-counts'))
    const names = { C: 'Conejo', R: 'Ratón de campo', Z: 'Zorro', L: 'Lechuza', X: 'Lince' }
    for (const [id, name] of Object.entries(names)) {
      const initial = (await counts())[id]
      await action(page, 'Quitar ' + name).click()
      assert.equal((await counts())[id], initial - 1)
      await action(page, 'Añadir ' + name).click()
      await action(page, 'Añadir ' + name).click()
      edits[id]++
      assert.equal((await counts())[id], initial + 1)
      assert.match(await page.locator('.field-note').textContent(), /\+1 individuo/)
      await checkRow(page, id, 0, simulateAnimals(edits))
    }
    await action(page, 'Acercar cámara').click()
    assert.ok(Number((await scene.getAttribute('data-camera')).split(',').at(-1)) > 1)
    await action(page, 'Vista 2D').click()
    await action(page, 'Modo proyección').click()
    await action(page, 'Avanzar un mes').click()
    assert.match(await page.locator('.projection-summary button').nth(2).textContent(), new RegExp(formatReading(simulateAnimals(edits)[1].census.C, 'census')))
    await action(page, 'Salir de proyección').click()
    await seek(page, 36)
    for (const id of Object.keys(names)) await checkRow(page, id, 36, simulateAnimals(edits))
    await action(page, 'Añadir Conejo').click()
    assert.equal(await activeMonth(page).inputValue(), '0')
    await action(page, 'Restaurar referencia').click()
    await checkRow(page, 'C', 0, reference)
  }, { reducedMotion: 'reduce' }, '3d')
})
