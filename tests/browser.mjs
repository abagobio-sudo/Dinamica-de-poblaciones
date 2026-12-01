import assert from 'node:assert/strict'
import { test, before, after } from 'node:test'
import { chromium } from 'playwright'
import { preview } from 'vite'
import { createRequire } from 'node:module'
import { simulate } from '../src/index.ts'
import { number } from '../src/components/view.ts'

const require = createRequire(import.meta.url)
let browser
let server
let url

before(async () => {
  server = await preview({ preview: { host: '127.0.0.1', port: 4192, strictPort: true } })
  url = 'http://127.0.0.1:4192/'
  browser = await chromium.launch({
    ...(process.env.ECOLAB_BROWSER ? { executablePath: process.env.ECOLAB_BROWSER } : {}),
  })
})

after(async () => {
  await browser?.close()
  await server?.close()
})

async function withPage(run, options) {
  const page = await browser.newPage(options)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  try {
    await page.goto(url)
    await page.getByRole('heading', { name: 'Dinámica de poblaciones' }).waitFor()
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
  assert.equal(await cells.nth(2).textContent(), id in reference[month].census ? number.format(reference[month].census[id]) : '—')
  assert.equal(await cells.nth(3).textContent(), id in series[month].census ? number.format(series[month].census[id]) : '—')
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
      assert.match(await page.getByRole('status').textContent(), /Experimento activo/)
    }
    await seek(page, 35)
    await action(page, 'Avanzar un mes').click()
    assert.equal(await activeMonth(page).inputValue(), '36')
    assert.ok(await action(page, 'Avanzar un mes').isDisabled())
    assert.ok(await action(page, '▶ Iniciar').isDisabled())
    await action(page, 'Restaurar referencia').click()
    assert.equal(await activeMonth(page).inputValue(), '0')
    assert.match(await page.getByRole('status').textContent(), /Escenario de referencia/)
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
    const displayed = number.format(value)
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
    await tabTo('#variable')
    assert.equal(await page.locator('#variable').evaluate(element => element.matches(':focus-visible')), true)
    assert.equal(await page.locator('#variable').evaluate(element => getComputedStyle(element).outlineWidth), '3px')
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('ArrowDown')
    await tabTo('#value')
    await page.keyboard.press('Control+A')
    await page.keyboard.type('0,15')
    await page.keyboard.press('Enter')
    assert.match(await page.getByRole('status').textContent(), /Mortalidad adicional animal/)
    await tabTo('.timeline-slider input')
    await page.keyboard.press('End')
    assert.equal(await activeMonth(page).inputValue(), '36')
    await tabTo('#resultados summary')
    await page.keyboard.press('Enter')
    assert.ok(await page.locator('#resultados table').isVisible())
  })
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
    await page.locator('#value').fill('151')
    await action(page, 'Aplicar experimento').click()
    assert.match(await page.getByRole('alert').textContent(), /50 y 150/)
    assert.equal(await page.locator('#value').getAttribute('aria-invalid'), 'true')
    assert.match(await page.getByRole('status').textContent(), /Escenario de referencia/)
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
