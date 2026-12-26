import { roomPolygonsFit, roomFitContext } from '../../../../vendor/racehubos/shared/src/roomTrackFit.js'
import { anchorRoom } from './roomBackground.js'
import {
  TRACK_PARTS,
  traceTrackPlan,
  validateTrackPlan,
  inspectTrackBuild,
  editFreeParts,
  inventoryComparison,
  roadPolygon,
  overlap,
  analyseTrackConnections,
  borderConflicts,
} from '@racehubos/shared'
const rad = Math.PI / 180
const types = Object.keys(TRACK_PARTS).filter((k) =>
  /^(Standardgerade|Drittelgerade|Viertelgerade|Kurve_[1-4]_[0-9]+_(links|rechts))$/.test(k),
)
export const gap = (a, b) => ({
  mm: Math.hypot(a.x - b.x, a.y - b.y),
  deg: Math.abs(Math.atan2(Math.sin(a.h - b.h - Math.PI), Math.cos(a.h - b.h - Math.PI)) / rad),
})
export function nearestPair(ports, key) {
  let best,
    distance = Infinity
  const anchor = ports.find((a) => a.index + ':' + a.end === key)
  for (const a of anchor ? [anchor] : ports)
    for (const b of ports) {
      if (a.index === b.index || a.level !== b.level) continue
      const mm = Math.hypot(a.x - b.x, a.y - b.y)
      if (mm < distance) {
        distance = mm
        best = a.end ? [a, b] : [b, a]
      }
    }
  return best
}
export function candidates(plan, a, b, stock = null) {
  if (!a || !b || a.level !== b.level || a.index === b.index) return []
  const hits = [],
    proto = plan.geometryProfile === 'prototype'
  // Search short gaps without building or tracing full intermediate plans.
  function visit(x, y, h, path) {
    const dist = Math.hypot(x - b.x, y - b.y)
    if (path.length && dist <= 1 && gap({ x, y, h }, b).deg <= 1) hits.push(path)
    if (path.length >= 4 || dist > 345 * (4 - path.length) + 1 || path.length + plan.pieces.length >= 2000) return
    for (const type of types) {
      const p = TRACK_PARTS[type],
        turn = (p.angle || 0) * rad,
        r = Math.sign(turn) * (p.radius - (proto ? 2 : 0)),
        l = proto && type === 'Viertelgerade' ? 86.25 : p.length
      visit(
        x + (turn ? r * (Math.sin(h + turn) - Math.sin(h)) : l * Math.cos(h)),
        y + (turn ? r * (Math.cos(h) - Math.cos(h + turn)) : l * Math.sin(h)),
        h + turn,
        [...path, type],
      )
    }
  }
  visit(a.x, a.y, a.h, [])
  const options = []
  const room = plan.roomPlan && anchorRoom(plan.roomPlan, plan)
  const fit = room && roomFitContext(room)
  for (const path of hits.sort((x, y) => x.length - y.length).slice(0, 40)) {
    const start = plan.pieces.length
    const edited = editFreeParts(plan, -1, 'after', path, { xMm: a.x, yMm: a.y, headingDegrees: (a.h / rad) % 360 })
    const next = validateTrackPlan({
      ...edited.plan,
      pieces: edited.plan.pieces.map((p, i) => (i < start ? p : { ...p, level: a.level })),
    })
    const check = inspectTrackBuild(next)
    if (check.conflicts.some((c) => c.indices.some((i) => i >= start)) || check.ambiguousPorts) continue
    const { segments } = traceTrackPlan(next),
      { links } = analyseTrackConnections(segments)
    if (
      room &&
      !roomPolygonsFit(
        segments.slice(start).map(roadPolygon),
        fit,
        -room.backgroundOrigin.xMm,
        -room.backgroundOrigin.yMm,
      )
    )
      continue
    if (borderConflicts(next).some((c) => c.other >= start || c.border >= start)) continue
    if (links[start * 2] !== a.index * 2 + a.end || links.at(-1) !== b.index * 2 + b.end) continue
    const missing = stock
      ? inventoryComparison(next, stock).rows.reduce((n, r) => n + Math.max(0, -r.remaining), 0)
      : null
    options.push({ path, plan: next, missing, ...gap(segments.at(-1).end, b) })
  }
  return options.sort((x, y) => x.missing - y.missing || x.path.length - y.path.length).slice(0, 5)
}
export function mirrorTemplate(plan) {
  if (plan.trackExtras?.length) throw Error('mirror')
  return validateTrackPlan({
    ...plan,
    pieces: plan.pieces.map((p) => {
      if (!/^(Standardgerade|Viertelgerade|Drittelgerade|Kurve_[1-4]_\d+_(links|rechts))$/.test(p.type))
        throw Error('mirror')
      const q = p.placement,
        b = p.borders
      return {
        ...p,
        type: p.type.replace(/links|rechts/, (v) => (v === 'links' ? 'rechts' : 'links')),
        placement: { ...q, yMm: -q.yMm, headingDegrees: -q.headingDegrees },
        ...(b ? { borders: { ...(b.left ? { right: b.left } : {}), ...(b.right ? { left: b.right } : {}) } } : {}),
      }
    }),
  })
}
export function collides(segments, preview) {
  return traceTrackPlan(preview).segments.some((s) => {
    const a = roadPolygon(s)
    return segments.some(
      (b) =>
        s.level === b.level &&
        Math.hypot(s.start.x - b.start.x, s.start.y - b.start.y) < 1600 &&
        overlap(a, roadPolygon(b)),
    )
  })
}
