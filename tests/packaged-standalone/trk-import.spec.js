import { test, expect } from '@playwright/test'
import path from 'node:path'
for (const language of ['de','en','fr']) test(`packaged 1.6.0 imports a native Digital 132 TRK and saves (${language})`, async ({page}) => {
  await page.goto('/')
  await page.getByTestId('standalone-language').selectOption(language)
  await page.getByTestId('standalone-new').click()
  await page.getByTestId('room-continue').click()
  await page.getByTestId('planner-nav-files').click()
  await expect(page.getByTestId('import-autorennbahn-trk')).toBeVisible()
  const chooser=page.waitForEvent('filechooser')
  await page.getByTestId('import-autorennbahn-trk').click()
  await (await chooser).setFiles(path.resolve('tests/fixtures/trk/standalone-digital132.trk'))
  const canvas=page.getByTestId('graph-track-canvas')
  await expect(canvas).toHaveAttribute('data-piece-count','3')
  await expect(canvas.getByTestId('rail-1')).toHaveAttribute('aria-label',/60/)
  await page.locator('.planner-name').fill('Standalone TRK '+language)
  await page.getByTestId('planner-save').click()
  const rows=(await (await page.request.get('/api/tracks')).json()).data
  const row=rows.find(r=>r.name==='Standalone TRK '+language)
  expect(row).toBeTruthy()
  const plan=JSON.parse(row.layout)
  expect(plan.pieces.map(p=>p.type)).toEqual(['Standardgerade','Kurve_1_60_rechts','Standardgerade'])
})
