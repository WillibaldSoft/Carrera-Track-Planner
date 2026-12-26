import { test, expect } from '@playwright/test'
import { emptyTrackPlan, enableFreePlacement } from '../../vendor/racehubos/shared/src/index.js'
test.setTimeout(80000)
async function open(page, custom, language = 'de') {
  const id = (k) => page.getByTestId(k)
  await page.goto('/')
  await id('standalone-language').selectOption(language)
  await id('standalone-new').click()
  await id('room-continue').click()
  await id('planner-nav-files').click()
  await id('track-plan-import').setInputFiles(
    custom
      ? { name: 'gap.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(custom)) }
      : 'addons/track-planner/public/track-plans/froehlichring.json',
  )
  await expect(id('graph-track-canvas')).toBeVisible()
  return id
}
test('world camera, scenery, visibility and drive survive save', async ({ page }) => {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const id = await open(page)
  await id('planner-nav-world').click()
  await expect(id('world-canvas').locator('canvas, svg')).toBeVisible()
  await page.waitForTimeout(1000)
  expect((await id('world-canvas').boundingBox()).height).toBeGreaterThan(280)
  await page.screenshot({ path: '/tmp/ctp-start.png' })
  await id('eye').click()
  await id('visibility').click()
  await expect(page.getByText(/Verdeckte Schienenmitten/)).toBeVisible()
  await id('ride').click()
  await expect(id('ride')).toContainText('Stop')
  await page.waitForTimeout(300)
  await id('ride').click()
  await id('camera-name').fill('Position 1')
  await id('camera-add').click()
  await id('scenery').selectOption('tree')
  await id('object-add').click()
  const save = page.waitForResponse((r) => r.request().method() === 'POST' && r.url().endsWith('/api/tracks'))
  await id('planner-save').click()
  const plan = JSON.parse((await (await save).json()).data.layout)
  expect(plan.project.objects[0].kind).toBe('tree')
  expect(plan.project.views[0].name).toBe('Position 1')
  await page.waitForTimeout(1300)
  await expect(id('world-canvas').locator('canvas, svg')).toBeVisible()
  await page.screenshot({ path: '/tmp/ctp-world.png' })
  expect(errors).toEqual([])
})
test('close gap with preview and undo, named save and focus', async ({ page }) => {
  const plan = enableFreePlacement({
    ...emptyTrackPlan(),
    pieces: Array.from({ length: 2 }, () => ({ type: 'Standardgerade', level: 0 })),
  })
  plan.pieces[1].placement.xMm = 690
  const id = await open(page, plan)
  await id('close-gap').click()
  await expect(id('close-option').first()).toBeVisible()
  await expect(id('graph-track-canvas')).toHaveAttribute('data-piece-count', '2')
  await id('close-apply').click()
  await expect(id('graph-track-canvas')).toHaveAttribute('data-piece-count', '3')
  await id('track-undo').click()
  await expect(id('graph-track-canvas')).toHaveAttribute('data-piece-count', '2')
  await id('full-track').click()
  await expect(page.locator('.exit-wide')).toBeVisible()
  await page.locator('.exit-wide').click()
  await id('planner-nav-history').click()
  await id('version-name').fill('Test V1')
  await page.getByText('Stand sichern', { exact: true }).click()
  await expect(page.locator('.studio-compare h3').last()).toContainText('Test V1')
})
test('wiring, profile, plan book, tiled sheets and sector export', async ({ page }) => {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const id = await open(page)
  await id('planner-nav-engineering').click()
  await id('mark-feed').check()
  await id('mark-sector').check()
  await expect(id('wiring')).toBeVisible()
  const download = page.waitForEvent('download')
  await id('sector-export').click()
  const fs = await import('node:fs/promises')
  const layout = JSON.parse(await fs.readFile(await (await download).path(), 'utf8'))
  expect(layout.sectors[0].railIndex).toBe(0)
  expect(layout.plan.pieces[0].circuit.feed).toBe(true)
  await id('project-profile').click()
  await expect(id('height-profile').first()).toBeVisible()
  await id('project-book').click()
  await expect(page.locator('.build-page')).not.toHaveCount(0)
  await page.pdf({ path: '/tmp/ctpbook.pdf', preferCSSPageSize: true, printBackground: true })
  await id('project-scale').click()
  await id('paper-scale').selectOption('10')
  const count = await page.locator('.tile').count()
  expect(count).toBeGreaterThan(1)
  await page.pdf({ path: '/tmp/ctptile.pdf', preferCSSPageSize: true, printBackground: true })
  console.log('Expected tiles', count)
  await page.screenshot({ path: '/tmp/ctp-tile.png' })
  expect(errors).toEqual([])
})
test('favorites, movable catalogue, local drafts and item costs', async ({ page }) => {
  const id = await open(page)
  await id('star-part').click()
  await expect(page.locator('.quick-parts summary').first()).toContainText('Favoriten')
  const panel = id('planner-catalogue-sidebar')
  const box = await panel.locator('.move-panel').boundingBox()
  await page.mouse.move(box.x + 22, box.y + 10)
  await page.mouse.down()
  await page.mouse.move(box.x + 240, box.y + 60, { steps: 5 })
  await page.mouse.up()
  await expect(panel).toHaveAttribute('data-floating', 'true')
  await panel.getByTitle('Andocken').click()
  await expect(panel).toHaveAttribute('data-floating', 'false')
  await id('planner-nav-parts').click()
  await page.locator('summary').filter({ hasText: 'Einkaufsliste' }).click()
  await page.getByLabel('20509 EUR').fill('3.50')
  expect(Number(await page.getByLabel('20509 EUR').inputValue())).toBe(3.5)
  await expect(page.locator('summary').filter({ hasText: 'Einkaufsliste' })).not.toContainText('€ 0.00')
  await page.waitForTimeout(1200)
  await page.reload()
  await id('standalone-new').click()
  await id('planner-nav-history').click()
  await page.getByText('Rechten Stand übernehmen').click()
  await expect(id('graph-track-canvas')).toHaveAttribute('data-piece-count', '55')
  await expect(page.locator('.quick-parts summary').first()).toContainText('Favoriten')
})
test('full scale diagram is physically sized and template reloads', async ({ page }) => {
  const id = await open(
    page,
    enableFreePlacement({ ...emptyTrackPlan(), pieces: [{ type: 'Standardgerade', level: 0 }] }),
  )
  await id('planner-nav-engineering').click()
  await id('project-book').click()
  await id('template-caption').fill('A4_Test')
  await page.getByText('Druckvorlage sichern').click()
  await expect(page.getByText('A4_Test', { exact: true })).toBeVisible()
  await id('project-scale').click()
  await id('paper-scale').selectOption('1')
  const tile = page.locator('.tile')
  await expect(tile).toHaveCount(4)
  await page.emulateMedia({ media: 'print' })
  const size = await tile
    .first()
    .locator('svg')
    .evaluate((svg) => ({
      w: (svg.getBoundingClientRect().width * 25.4) / 96,
      world: svg.viewBox.baseVal.width,
      shape: svg.querySelector('use').getBBox().width,
    }))
  expect(Math.abs(size.w - size.world)).toBeLessThan(0.02)
  expect(size.shape).toBeGreaterThan(300)
  await page.pdf({ path: '/tmp/ctp-one.pdf', preferCSSPageSize: true, printBackground: true })
})

for (const lang of ['en', 'fr']) {
  test('technical and history controls render in ' + lang, async ({ page }) => {
    const id = await open(page, null, lang)
    await id('planner-nav-engineering').click()
    await expect(id('project-profile')).toHaveText(lang === 'en' ? 'Elevation profile' : 'Profil')
    await id('project-profile').click()
    await expect(id('height-profile').first()).toBeVisible()
    await id('planner-nav-history').click()
    await expect(page.locator('.studio h2')).toHaveText(lang === 'en' ? 'Compare versions' : 'Comparer les versions')
  })
}
