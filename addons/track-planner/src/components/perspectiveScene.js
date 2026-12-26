import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { SVGRenderer } from 'three/addons/renderers/SVGRenderer.js'
import { buildRoomScene } from './roomScene3d.js'
import { buildTrackElevationModel, rampHeight } from './trackElevationModel.js'
import { runs, sampleRoute } from './projectGeometry.js'
import { trackFootprint } from '@racehubos/shared'
const V = (x, y, z) => new T.Vector3(x, z, y)
function geometry(points) {
  const vertices = points.map((p) => V(...p))
  const normal = new T.Vector3().crossVectors(
    vertices[1].clone().sub(vertices[0]),
    vertices[2].clone().sub(vertices[0]),
  )
  const axis = ['x', 'y', 'z'].sort((a, b) => Math.abs(normal[b]) - Math.abs(normal[a]))[0]
  const flat = vertices.map((p) =>
    axis === 'y' ? new T.Vector2(p.x, p.z) : new T.Vector2(axis === 'x' ? p.z : p.x, p.y),
  )
  const g = new T.BufferGeometry().setFromPoints(vertices)
  g.setIndex(T.ShapeUtils.triangulateShape(flat, []).flat())
  g.computeVertexNormals()
  return g
}
export function perspective(host, plan, initial, shadows) {
  const data = buildRoomScene(plan),
    model = buildTrackElevationModel(plan),
    b = trackFootprint(plan)
  const world = new T.Scene(),
    camera = new T.PerspectiveCamera(55, 1, 1, 200000)
  const canvas = document.createElement('canvas'),
    gl = canvas.getContext('webgl2', { antialias: true, preserveDrawingBuffer: true })
  const renderer = gl
    ? new T.WebGLRenderer({ canvas, context: gl, antialias: true, preserveDrawingBuffer: true })
    : new SVGRenderer()
  host.replaceChildren(renderer.domElement)
  world.background = new T.Color('#e3edf6')
  const controls = new OrbitControls(camera, renderer.domElement)
  controls.maxPolarAngle = Math.PI * 0.499
  const center = V(b.x + b.width / 2, b.y + b.depth / 2, data.baseHeight)
  const size = Math.max(800, b.width, b.depth)
  const light = new T.DirectionalLight('#fff5df', 2.2)
  light.position.copy(center).add(V(-size, -size, 2 * size))
  light.target.position.copy(center)
  world.add(light, light.target, new T.HemisphereLight('#f0f7ff', '#b7ab9a', 1.8))
  if (gl && shadows) {
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = T.PCFSoftShadowMap
    light.castShadow = true
    light.shadow.mapSize.set(2048, 2048)
    Object.assign(light.shadow.camera, { left: -size, right: size, top: size, bottom: -size, far: 5 * size })
    light.shadow.camera.updateProjectionMatrix()
    light.shadow.normalBias = 2
    light.shadow.bias = -0.00015
  }
  const blockers = [],
    surfaces = []
  function mesh(g, color, at, rail) {
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ color, side: T.DoubleSide, roughness: 0.85 }))
    m.position.copy(at)
    m.castShadow = true
    m.receiveShadow = true
    m.userData.rail = rail
    world.add(m)
    blockers.push(m)
    return m
  }
  function box(x, y, z, w, d, h, color, angle = 0) {
    const m = mesh(new T.BoxGeometry(w, h, d), color, V(x, y, z + h / 2))
    m.rotation.y = (-angle * Math.PI) / 180
    return m
  }
  if (!data.hasRoom)
    box(center.x, center.z, data.baseHeight - 23, b.width + 440, b.depth + 440, 20, '#d7cdb5').castShadow = false
  for (const f of data.faces) {
    if (f.kind === 'wall' || f.points.length < 3) continue
    const m = mesh(geometry(f.points), f.color, new T.Vector3(), f.rail)
    if (f.kind === 'track' && f.top) surfaces.push(m)
  }
  for (const l of data.lines) {
    if (l.kind === 'clearance') continue
    const g = new T.BufferGeometry().setFromPoints(l.points.map((p) => V(...p)))
    const line = new T.Line(
      g,
      l.dash
        ? new T.LineDashedMaterial({ color: l.color, dashSize: 38, gapSize: 40 })
        : new T.LineBasicMaterial({ color: l.color }),
    )
    line.computeLineDistances()
    world.add(line)
  }
  for (const s of model.segments) {
    const h = model.heights[s.index],
      height = rampHeight(h, 0.5) - data.baseHeight
    if (height < 30) continue
    for (const lane of [1, 2]) {
      const [x, y] = s.points[lane][16]
      if (model.segments.some((t) => t !== s && t.points[0].some((p) => Math.hypot(p[0] - x, p[1] - y) < 125))) continue
      box(x, y, data.baseHeight, 30, 30, height + 2, '#8696a6')
    }
  }
  for (const o of plan.project?.objects ?? []) {
    const { x, y, width: w, depth: d, height: h, angle: a } = o,
      z = data.baseHeight
    if (o.kind === 'tree') {
      box(x, y, z, w * 0.14, d * 0.14, h * 0.5, '#805432')
      const crown = mesh(new T.ConeGeometry(1, h * 0.8, 14), '#327555', V(x, y, z + h * 0.6))
      crown.scale.set(w / 2, 1, d / 2)
    } else if (o.kind === 'tyres') {
      const count = Math.min(60, Math.max(1, Math.round(w / d)))
      for (let i = 0; i < count; i++) {
        const t = w * ((i + 0.5) / count - 0.5)
        mesh(
          new T.CylinderGeometry(d / 2, d / 2, h, 14),
          i % 2 ? '#b42331' : '#263241',
          V(x + t * Math.cos((a * Math.PI) / 180), y + t * Math.sin((a * Math.PI) / 180), z + h / 2),
        )
      }
    } else if (o.kind === 'stand') {
      for (let i = 0; i < 5; i++) {
        const t = ((i - 2) * d) / 5
        box(
          x - t * Math.sin((a * Math.PI) / 180),
          y + t * Math.cos((a * Math.PI) / 180),
          z,
          w,
          d / 5,
          (h * (i + 1)) / 5,
          i % 2 ? '#557396' : '#b4cde7',
          a,
        )
      }
    } else {
      box(x, y, z, w, d, h, o.kind === 'wall' ? '#9caec0' : '#efe6d6', a)
      if (o.kind === 'house') box(x, y, z + h, w + 15, d + 15, 14, '#984637', a)
    }
  }
  const render = () => renderer.render(world, camera)
  const resize = new ResizeObserver(() => {
    const w = host.clientWidth,
      h = host.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    render()
  })
  resize.observe(host)
  controls.addEventListener('change', render)
  let frame = 0
  function stop() {
    cancelAnimationFrame(frame)
    controls.enabled = true
  }
  function view(v) {
    stop()
    camera.position.fromArray(v.eye)
    controls.target.fromArray(v.target)
    controls.update()
    render()
  }
  function reset() {
    view({
      eye: center
        .clone()
        .add(V(size * 0.16, size * 0.65, size * 0.72))
        .toArray(),
      target: center.toArray(),
    })
  }
  if (initial) view(initial)
  else reset()
  function check(eye) {
    const ray = new T.Raycaster(),
      hidden = new Set()
    world.updateMatrixWorld(true)
    for (const s of model.segments) {
      const target = V(...s.points[0][16], rampHeight(model.heights[s.index], 0.5) + 22)
      const delta = target.sub(eye)
      ray.set(eye, delta.clone().normalize())
      ray.far = delta.length() - 2
      if (ray.intersectObjects(blockers, false).some((hit) => hit.object.userData.rail !== s.index)) hidden.add(s.index)
    }
    for (const m of surfaces) m.material.color.set(hidden.has(m.userData.rail) ? '#dc353e' : '#30363b')
    render()
    return [...hidden].map((i) => i + 1)
  }
  function ride(lane, speed, done) {
    stop()
    controls.enabled = false
    const chain = runs(model.segments).sort((a, b) => b.length - a.length)[0]
    const path = sampleRoute(model, chain, lane).map((p) => V(p.x, p.y, p.z + 63))
    const curve = new T.CurvePath()
    for (let i = 1; i < path.length; i++)
      if (path[i].distanceToSquared(path[i - 1]) > 0.001) curve.add(new T.LineCurve3(path[i - 1], path[i]))
    const start = performance.now(),
      length = curve.getLength()
    function tick(now) {
      const t = Math.max(0, ((now - start) * speed) / length)
      if (t >= 1) {
        stop()
        done()
        return
      }
      camera.position.copy(curve.getPoint(t))
      controls.target.copy(curve.getPoint(Math.min(1, t + 100 / length)))
      camera.lookAt(controls.target)
      render()
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
  }
  return {
    view,
    ride,
    stop,
    check,
    reset,
    center,
    gl: !!gl,
    render,
    current: () => ({ eye: camera.position.toArray(), target: controls.target.toArray() }),
    driver(x, y, h) {
      view({ eye: V(x, y, h).toArray(), target: center.toArray() })
    },
    inspect: () => check(camera.position),
    dispose() {
      stop()
      resize.disconnect()
      controls.dispose()
      world.traverse((o) => {
        o.geometry?.dispose()
        o.material?.dispose()
      })
      light.shadow.dispose()
      renderer.dispose?.()
      renderer.forceContextLoss?.()
      host.replaceChildren()
    },
  }
}
