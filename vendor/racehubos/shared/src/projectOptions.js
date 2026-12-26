// Optional extensions of the native v1 format. Distances are in millimetres.
function number(n, min = -1e6, max = 1e6) {
  if (!Number.isFinite(n) || n < min || n > max) throw Error('Invalid project parameter')
  return n
}
function vector(v) {
  if (!Array.isArray(v) || v.length !== 3) throw Error('Invalid camera')
  return v.map((n) => number(n, -5e6, 5e6))
}
export function projectOptions(v) {
  if (!v || !Array.isArray(v.objects) || !Array.isArray(v.views) || v.objects.length > 200 || v.views.length > 12)
    throw Error('Invalid scene')
  return {
    objects: v.objects.map((o) => {
      if (!['house', 'stand', 'wall', 'tyres', 'tree'].includes(o.kind)) throw Error('Invalid object')
      return {
        kind: o.kind,
        x: number(o.x),
        y: number(o.y),
        width: number(o.width, 1, 20000),
        depth: number(o.depth, 1, 20000),
        height: number(o.height, 1, 20000),
        angle: number(o.angle, -360, 360),
      }
    }),
    views: v.views.map((c) => {
      if (typeof c.name !== 'string' || !c.name.trim() || c.name.length > 64) throw Error('Invalid camera name')
      return { name: c.name, eye: vector(c.eye), target: vector(c.target) }
    }),
  }
}
export function circuitMark(v) {
  if (!v || !['feed', 'sector', 'sensor'].some((k) => v[k] === true)) throw Error('Invalid marker')
  return Object.fromEntries(['feed', 'sector', 'sensor'].filter((k) => v[k] === true).map((k) => [k, true]))
}
