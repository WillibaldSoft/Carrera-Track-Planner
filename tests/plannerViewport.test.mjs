import test from 'node:test'
import assert from 'node:assert/strict'
import { trackViewport, followInsertion, zoomAtPointer } from '../addons/track-planner/src/components/trackViewport.js'
import {
  repeatedTrackPreview,
  placeRepeatedTrackPart,
} from '../addons/track-planner/src/components/repeatTrackPlacement.js'
import { emptyTrackPlan, enableFreePlacement, traceTrackPlan } from '../vendor/racehubos/shared/src/index.js'
test('fit contains the entire footprint at wide, square and portrait canvas sizes', () => {
  const bounds = { x: -900, y: -1700, width: 8200, depth: 3600 }
  for (const viewport of [
    { width: 1100, height: 560 },
    { width: 580, height: 550 },
    { width: 360, height: 400 },
    { width: 700, height: 200 },
  ]) {
    const [x, y, w, h] = trackViewport(bounds, viewport)
    assert.ok(x <= bounds.x && y <= bounds.y)
    assert.ok(x + w >= bounds.x + bounds.width && y + h >= bounds.y + bounds.depth)
    assert.ok(Math.abs(w / h - viewport.width / viewport.height) < 1e-10)
  }
})
test('zoom and pan retain the same centre and viewport proportions', () => {
  const b = { x: 0, y: 0, width: 3000, depth: 700 },
    v = { width: 800, height: 420 }
  const a = trackViewport(b, v),
    z = trackViewport(b, v, 2, { x: 120, y: -70 })
  assert.equal(z[2], a[2] / 2)
  assert.equal(z[3], a[3] / 2)
  assert.equal(z[0] + z[2] / 2, a[0] + a[2] / 2 + 120)
  assert.equal(z[1] + z[3] / 2, a[1] + a[3] / 2 - 70)
})
test('repeat placement snaps to open ends, preserves the source and refuses exact duplicate stamps', () => {
  const p = enableFreePlacement({
    ...emptyTrackPlan(),
    pieces: [{ type: 'Standardgerade', level: 0, jointDegrees: 0 }],
  })
  const before = JSON.stringify(p),
    preview = repeatedTrackPreview(p, ['Standardgerade'], { x: 350, y: 4 })
  assert.equal(preview.snapped, true)
  assert.equal(preview.pose.xMm, 345)
  assert.equal(preview.pose.yMm, 0)
  const q = placeRepeatedTrackPart(p, ['Standardgerade'], preview)
  assert.equal(q.placed, true)
  assert.equal(q.plan.pieces.length, 2)
  assert.equal(JSON.stringify(p), before)
  assert.equal(traceTrackPlan(q.plan).connectivity.openPorts.length, 2)
  const duplicate = repeatedTrackPreview(q.plan, ['Standardgerade'], { x: 345, y: 0 }, { snap: false })
  assert.equal(duplicate.occupied, true)
  assert.equal(placeRepeatedTrackPart(q.plan, ['Standardgerade'], duplicate).placed, false)
})
test('repeat placement stamps complete switch assemblies and inherits level and rotation', () => {
  const preview = repeatedTrackPreview(
    emptyTrackPlan(),
    ['DigitaleDoppelweiche_1', 'DigitaleDoppelweiche_2'],
    { x: 400, y: 300 },
    { headingDegrees: 90, level: 1, snap: false }
  )
  const result = placeRepeatedTrackPart(emptyTrackPlan(), ['DigitaleDoppelweiche_1', 'DigitaleDoppelweiche_2'], preview)
  assert.equal(result.plan.pieces.length, 2)
  assert.deepEqual(
    result.plan.pieces.map((p) => p.level),
    [1, 1]
  )
  assert.equal(result.plan.pieces[0].placement.headingDegrees, 90)
  assert.equal(result.plan.pieces[0].placement.xMm, 400)
  assert.ok(Math.abs(result.plan.pieces[1].placement.yMm - 645) < 1e-8)
})

test('follow build only pans near the edge, including reverse and oversized rails', () => {
  const box = [0, 0, 1000, 500]
  const pan = { x: 10, y: -5 }
  const rail = { x: 220, y: 120, width: 345, depth: 198 }
  assert.deepEqual(followInsertion(box, rail, pan), pan)
  assert.deepEqual(followInsertion(box, { ...rail, x: -30, y: 300 }, pan), { x: -140, y: 53 })
  assert.deepEqual(followInsertion(box, { ...rail, width: 1200 }, pan), { x: 330, y: -5 })
})

test('orbit zoom preserves the point under the cursor after pan', () => {
  const camera = { zoom: 2, pan: { x: 55, y: -20 } }
  const bounds = { x: -90, y: -30, width: 2000, depth: 900 }
  const viewport = { width: 970, height: 630 }
  const before = trackViewport(bounds, viewport, camera.zoom, camera.pan)
  const next = zoomAtPointer(camera, before, 0.22, 0.85, 3.25)
  const after = trackViewport(bounds, viewport, next.zoom, next.pan)
  for (const [i, fraction] of [0.22, 0.85].entries())
    assert.ok(Math.abs(before[i] + fraction * before[i+2] - after[i] - fraction * after[i+2]) < 1e-8)
})
