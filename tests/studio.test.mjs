import test from 'node:test'
import assert from 'node:assert/strict'
import {
  emptyTrackPlan,
  enableFreePlacement,
  openTrackPorts,
  validateTrackPlan,
  traceTrackPlan,
  extractTrackTemplate,
  serializeTrackPlan,
  readTrackPlan,
} from '@racehubos/shared'
import { candidates, mirrorTemplate, collides } from '../addons/track-planner/src/components/buildAssist.js'
import {
  analysis,
  runs,
  sampleRoute,
  automaticFeeds,
  tiles,
  markRails,
} from '../addons/track-planner/src/components/projectGeometry.js'
import { encodeLegacyRoom, decodeLegacyRoom } from '../addons/track-planner/src/host/legacyBridge.js'
const track = (n = 2) =>
  enableFreePlacement({
    ...emptyTrackPlan(),
    pieces: Array.from({ length: n }, () => ({ type: 'Standardgerade', level: 0 })),
  })
test('real closing solutions join both ports, old plan and layers are protected', () => {
  const plan = track()
  plan.pieces[1].placement.xMm = 690
  const p = openTrackPorts(plan)
  const solutions = candidates(plan, p[1], p[2])
  assert.deepEqual(solutions[0].path, ['Standardgerade'])
  assert.equal(openTrackPorts(solutions[0].plan).length, 2)
  assert.equal(plan.pieces.length, 2)
  assert.deepEqual(candidates(plan, p[1], { ...p[2], level: 1 }), [])
  assert.equal(collides(traceTrackPlan(plan).segments, track(1)), true)
})
test('mirroring twice restores a curve', () => {
  const p = enableFreePlacement({ ...emptyTrackPlan(), pieces: [{ type: 'Kurve_1_60_links', level: 0 }] })
  const t = extractTrackTemplate(p, [0])
  assert.equal(mirrorTemplate(t).pieces[0].type, 'Kurve_1_60_rechts')
  assert.equal(mirrorTemplate(mirrorTemplate(t)).pieces[0].type, t.pieces[0].type)
})
test('camera and circuit markers survive native and legacy formats and malformed metadata fails', () => {
  const p = markRails(track(), (i) => ({ sector: i === 1, feed: true }))
  p.project = { objects: [], views: [{ name: 'A', eye: [1, 2, 3], target: [0, 0, 0] }] }
  for (const plan of [readTrackPlan(serializeTrackPlan(p)), decodeLegacyRoom(encodeLegacyRoom(p))]) {
    assert.deepEqual(plan.project, p.project)
    assert.equal(plan.pieces[1].circuit.sector, true)
  }
  assert.throws(() =>
    validateTrackPlan({
      ...p,
      project: { views: [{ name: 'A', eye: [Infinity, 1, 1], target: [0, 0, 0] }], objects: [] },
    }),
  )
})
test('disconnected rail order follows ports, not storage order', () => {
  const plan = track(5)
  plan.pieces = [0, 3, 2, 4, 1].map((i) => plan.pieces[i])
  const { model, chains } = analysis(plan, 10)
  assert.equal(chains.length, 1)
  assert.equal(sampleRoute(model, chains[0], 1).at(-1).distance, 1725)
  assert.deepEqual([...automaticFeeds(model.segments, 600)], [0, 2, 3])
  plan.pieces[1].placement.yMm = 2000
  assert.equal(runs(traceTrackPlan(plan).segments).length, 3)
})
test('1:1 tiles meet precisely and oversized jobs are bounded', () => {
  const b = { x: -100, y: -200, width: 530, depth: 356 }
  const job = tiles(b, 1)
  assert.equal(job.count, 4)
  assert.deepEqual(job.sheets[3].box, [165, -22, 265, 178])
  assert.equal(tiles(b, 10).count, 1)
  assert.equal(tiles({ ...b, width: 1e6 }, 1).sheets.length, 0)
})
test('geometry-based clearance checks cover adjacent indices on separate planes', () => {
  const plan = track()
  plan.pieces[1] = { ...plan.pieces[1], level: 1, placement: { xMm: 172.5, yMm: -172.5, headingDegrees: 90 } }
  const report = analysis(plan, 15)
  assert.equal(report.clearanceChecks.length, 1)
  assert.equal(report.clearanceChecks[0].clearanceMm, 150)
})
test('actual obstacle distance uses the drawn polygons, including an interior obstruction', async () => {
  const { clearance } = await import('../addons/track-planner/src/components/projectGeometry.js')
  const box = (x, y, n) => [
    [x, y],
    [x + n, y],
    [x + n, y + n],
    [x, y + n],
  ]
  assert.equal(clearance([box(0, 0, 100)], box(103, 104, 10)), 5)
  assert.equal(clearance([box(0, 0, 100)], box(50, 50, 5)), 0)
})
test('a closure that crosses an occupied rail is rejected', () => {
  const plan = track(3)
  plan.pieces[1].placement.xMm = 690
  plan.pieces[2].placement = { xMm: 517.5, yMm: -172.5, headingDegrees: 90 }
  const p = openTrackPorts(plan)
  assert.equal(candidates(plan, p[1], p[2]).length, 0)
})
