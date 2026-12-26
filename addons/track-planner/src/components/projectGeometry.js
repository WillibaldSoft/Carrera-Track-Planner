import { trackRoomPolygons } from '../../../../vendor/racehubos/shared/src/roomTrackFit.js'
import { analyseTrackConnections, overlap, trackFootprint } from '@racehubos/shared'
import { buildTrackElevationModel, rampHeight } from './trackElevationModel.js'
import { anchorRoom } from './roomBackground.js'

// Follow connections rather than array order. A disconnected layout is split into runs.
export function runs(segments) {
  const { links } = analyseTrackConnections(segments)
  const visited = new Set(),
    result = []
  function run(port) {
    const chain = []
    while (port >= 0 && !visited.has(port >> 1)) {
      const index = port >> 1
      visited.add(index)
      chain.push({ index, reverse: !!(port % 2) })
      port = links[port ^ 1]
    }
    const cu = chain.findIndex((p) => segments[p.index].type === 'Control_unit')
    if (cu >= 0 && chain[cu].reverse) {
      chain.reverse()
      chain.forEach((p) => (p.reverse = !p.reverse))
    }
    if (chain.length) {
      if (port >= 0 && cu >= 0)
        chain.push(
          ...chain.splice(
            0,
            chain.findIndex((p) => segments[p.index].type === 'Control_unit'),
          ),
        )
      result.push(chain)
    }
  }
  links.forEach((v, i) => {
    if (v < 0) run(i)
  })
  segments.forEach((s) => run(2 * s.index))
  return result
}
export function sampleRoute(model, chain, lane = 0) {
  let distance = 0
  const samples = []
  for (const { index, reverse } of chain) {
    const segment = model.segments[index]
    for (let i = 0; i <= 32; i++) {
      const n = reverse ? 32 - i : i,
        [x, y] = segment.points[reverse && lane ? 3 - lane : lane][n]
      const z = rampHeight(model.heights[index], n / 32)
      if (i) distance += Math.hypot(x - samples.at(-1).x, y - samples.at(-1).y)
      samples.push({ x, y, z, distance, index })
    }
  }
  return samples
}
export function automaticFeeds(segments, interval) {
  const indices = new Set()
  for (const chain of runs(segments)) {
    let length = 0
    chain.forEach(({ index }, i) => {
      const s = segments[index]
      if (s.type === 'Control_unit') length = 0
      else if (length >= interval || i === 0) {
        indices.add(index)
        length = 0
      }
      length += (s.laneLengthsM[0] + s.laneLengthsM[1]) * 500
    })
  }
  return indices
}
export function markRails(plan, changes) {
  return {
    ...plan,
    pieces: plan.pieces.map((p, i) => {
      const circuit = Object.fromEntries(Object.entries({ ...p.circuit, ...changes(i) }).filter(([, v]) => v))
      const { circuit: old, ...piece } = p
      return Object.keys(circuit).length ? { ...piece, circuit } : piece
    }),
  }
}
function edgeDistance([x, y], a, b) {
  const u = b[0] - a[0],
    v = b[1] - a[1]
  const t = Math.max(0, Math.min(1, ((x - a[0]) * u + (y - a[1]) * v) / (u * u + v * v || 1)))
  return Math.hypot(x - a[0] - u * t, y - a[1] - v * t)
}
export function clearance(polys, rect) {
  let min = Infinity
  for (const p of polys) {
    if (overlap(p, rect)) return 0
    for (let i = 0; i < p.length; i++) {
      const a = p[i],
        b = p[(i + 1) % p.length]
      for (let j = 0; j < 4; j++)
        min = Math.min(min, edgeDistance(a, rect[j], rect[(j + 1) % 4]), edgeDistance(rect[j], a, b))
    }
  }
  return min
}
export function dimensions(plan) {
  const b = trackFootprint(plan)
  if (!plan.roomPlan) return { b, features: [] }
  const room = anchorRoom(plan.roomPlan, plan),
    { xMm: x, yMm: y } = room.backgroundOrigin
  const edges = [b.x - x, b.y - y, x + room.widthM * 1000 - b.x - b.width, y + room.depthM * 1000 - b.y - b.depth]
  const polys = trackRoomPolygons(plan)
  const features = (room.features ?? [])
    .filter((f) => f.kind === 'obstacle')
    .map((f) => {
      const a = x + 1000 * f.xM,
        c = y + 1000 * f.yM
      const r = a + 1000 * f.widthM,
        d = c + 1000 * f.depthM
      return {
        name: f.name,
        mm: clearance(polys, [
          [a, c],
          [r, c],
          [r, d],
          [a, d],
        ]),
      }
    })
  return { b, edges, features }
}
export function tiles(b, scale, paper = 'A4', portrait = false) {
  const [x, y] = paper === 'A3' ? [420, 297] : [297, 210]
  const width = (portrait ? y : x) - 32,
    height = (portrait ? x : y) - 32
  const nx = Math.max(1, Math.ceil(b.width / (width * scale))),
    ny = Math.max(1, Math.ceil(b.depth / (height * scale)))
  if (nx * ny > 400) return { count: nx * ny, sheets: [] }
  return {
    count: nx * ny,
    sheets: Array.from({ length: nx * ny }, (_, i) => ({
      col: (i % nx) + 1,
      row: Math.floor(i / nx) + 1,
      nx,
      ny,
      width,
      height,
      box: [b.x + (i % nx) * width * scale, b.y + Math.floor(i / nx) * height * scale, width * scale, height * scale],
    })),
  }
}
export function analysis(plan, limit) {
  const model = buildTrackElevationModel(plan),
    chains = runs(model.segments)
  const warnings = []
  for (const chain of chains) {
    const first = chain[0],
      final = chain.at(-1)
    const ends = model.segments[final.index][final.reverse ? 'start' : 'end']
    const begin = model.segments[first.index][first.reverse ? 'end' : 'start']
    const loop = Math.hypot(ends.x - begin.x, ends.y - begin.y) < 1
    let last = loop ? model.metrics[final.index].meanPercent * (final.reverse ? -1 : 1) : null
    for (const { index, reverse } of chain) {
      const metric = model.metrics[index],
        grade = metric.meanPercent * (reverse ? -1 : 1)
      if (Math.abs(metric.peakPercent) > limit) warnings.push({ index, key: 'slope', value: metric.peakPercent })
      if (last !== null && Math.abs(grade - last) > limit) warnings.push({ index, key: 'change', value: grade - last })
      last = grade
    }
  }
  // Detailed search ignores neighbouring array indices. Free placement may
  // put consecutive entries on different levels, so check those separately.
  const clearanceChecks = [...model.crossingMeasures]
  for (const a of model.segments) {
    const n = model.segments.length
    for (const delta of [1, 2]) {
      const b = model.segments[(a.index + delta) % n]
      if (a === b || a.level === b.level || Math.hypot(a.start.x - b.start.x, a.start.y - b.start.y) > 1600) continue
      if (
        clearanceChecks.some(
          (c) => [c.upperRail, c.lowerRail].includes(a.index) && [c.upperRail, c.lowerRail].includes(b.index),
        )
      )
        continue
      const hit = crossing(a, b, model.heights)
      if (hit) clearanceChecks.push({ ...hit, number: clearanceChecks.length + n })
    }
  }
  return { model, chains, warnings, clearanceChecks }
}

function crossing(a, b, heights) {
  const p = a.points[0],
    q = b.points[0]
  for (let i = 0; i < 32; i++)
    for (let j = 0; j < 32; j++) {
      const u = p[i + 1][0] - p[i][0],
        v = p[i + 1][1] - p[i][1]
      const x = q[j + 1][0] - q[j][0],
        y = q[j + 1][1] - q[j][1]
      const det = u * y - v * x
      if (Math.abs(det) < 1e-8) continue
      const dx = q[j][0] - p[i][0],
        dy = q[j][1] - p[i][1]
      const t = (dx * y - dy * x) / det,
        s = (dx * v - dy * u) / det
      if (t < 0 || t > 1 || s < 0 || s > 1 || i + t <= 0 || i + t >= 32 || j + s <= 0 || j + s >= 32) continue
      const za = rampHeight(heights[a.index], (i + t) / 32),
        zb = rampHeight(heights[b.index], (j + s) / 32)
      return {
        upperRail: za >= zb ? a.index : b.index,
        lowerRail: za >= zb ? b.index : a.index,
        clearanceMm: Math.abs(za - zb) - 10,
      }
    }
}
