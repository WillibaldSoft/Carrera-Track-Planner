import { useEffect, useRef, useState } from 'react'
import { perspective } from './perspectiveScene'
import { useWords } from './studio'
import { anchorRoom } from './roomBackground'
import { trackFootprint } from '@racehubos/shared'
export default function Perspective({ plan, update, name }) {
  const w = useWords(),
    host = useRef(),
    scene = useRef(),
    memory = useRef()
  const b = trackFootprint(plan),
    room = plan.roomPlan && anchorRoom(plan.roomPlan, plan)
  const [shadows, shade] = useState(true),
    [playing, play] = useState(false),
    [lane, setLane] = useState(1),
    [speed, pace] = useState(1)
  const [hidden, report] = useState(null),
    [title, setTitle] = useState(''),
    [fallback, setFallback] = useState(false)
  const [eye, setEye] = useState({ x: Math.round(b.x + b.width / 2), y: Math.round(b.y + b.depth + 450), z: 1600 })
  const project = plan.project ?? { objects: [], views: [] }
  const [object, setObject] = useState({
    kind: 'house',
    x: Math.round(b.x + b.width / 2),
    y: Math.round(b.y + b.depth / 2),
    width: 300,
    depth: 160,
    height: 250,
    angle: 0,
  })
  const [index, select] = useState(-1)
  const kinds = {
    house: w('Gebäude', 'Building', 'Bâtiment'),
    tree: w('Baum', 'Tree', 'Arbre'),
    stand: w('Tribüne', 'Grandstand', 'Tribune'),
    wall: w('Leitplanke', 'Barrier', 'Glissière'),
    tyres: w('Reifenstapel', 'Tyres', 'Pneus'),
  }
  useEffect(() => {
    const api = perspective(host.current, plan, memory.current, shadows)
    scene.current = api
    play(false)
    report(null)
    setFallback(!api.gl)
    return () => {
      memory.current = api.current()
      api.dispose()
    }
  }, [plan, shadows])
  const change = (patch) => update({ ...plan, project: { ...project, ...patch } })
  const stop = () => {
    scene.current.stop()
    play(false)
  }
  function inputs(values, set) {
    return (
      <div className="studio-row">
        {Object.keys(values)
          .filter((k) => k !== 'kind')
          .map((k) => {
            const min = ['x', 'y'].includes(k) ? -100000 : k === 'angle' ? -360 : 1,
              max = k === 'angle' ? 360 : ['x', 'y'].includes(k) ? 100000 : 20000
            return (
              <label key={k}>
                {{
                  width: w('Breite', 'Width', 'Largeur'),
                  depth: w('Tiefe', 'Depth', 'Profondeur'),
                  height: w('Höhe', 'Height', 'Hauteur'),
                  angle: '°',
                  z: w('Augenhöhe', 'Eye height', 'Hauteur des yeux'),
                }[k] ?? k.toUpperCase()}{' '}
                <input
                  type="number"
                  min={min}
                  max={max}
                  value={values[k]}
                  onChange={(e) => set({ ...values, [k]: Math.max(min, Math.min(max, +e.target.value)) })}
                />
              </label>
            )
          })}
      </div>
    )
  }
  return (
    <section className="view-world studio">
      <div>
        <h2>
          {name} · {w('Perspektive', 'Perspective', 'Perspective')}
        </h2>
        <div className="world-canvas" ref={host} data-testid="world-canvas" />
      </div>
      <aside className="scene-tools">
        <div className="studio-row">
          <button
            type="button"
            onClick={() => {
              stop()
              scene.current.reset()
            }}
          >
            {w('Übersicht', 'Overview', 'Aperçu')}
          </button>
          <button
            type="button"
            onClick={() => {
              stop()
              scene.current.render()
              window.print()
            }}
          >
            {w('Blick drucken', 'Print view', 'Imprimer la vue')}
          </button>
        </div>
        {fallback ? (
          <p>{w('SVG-Ersatzansicht ohne Schatten', 'SVG fallback without shadows', 'Vue SVG sans ombres')}</p>
        ) : (
          <label>
            <input type="checkbox" checked={shadows} onChange={(e) => shade(e.target.checked)} />{' '}
            {w('Schatten', 'Shadows', 'Ombres')}
          </label>
        )}
        <p>
          {w(
            'Ziehen zum Drehen, rechts ziehen zum Verschieben. Stützen sind schematisch.',
            'Drag to orbit, right drag to pan. Supports are schematic.',
            'Glisser pour tourner, bouton droit pour déplacer. Supports schématiques.',
          )}
        </p>
        <h3>
          {w(
            'Streckenfahrt · längster Abschnitt nach Teilezahl',
            'Ride · most pieces in one run',
            'Tour · tronçon le plus fourni',
          )}
        </h3>
        <div className="studio-row">
          <select value={lane} onChange={(e) => setLane(+e.target.value)} disabled={playing}>
            {[1, 2].map((n) => (
              <option key={n} value={n}>
                {w('Spur', 'Lane', 'Voie')} {n}
              </option>
            ))}
          </select>
          <select value={speed} onChange={(e) => pace(+e.target.value)} disabled={playing}>
            {[0.25, 0.5, 1, 2, 4].map((n) => (
              <option key={n} value={n}>
                {n} m/s
              </option>
            ))}
          </select>
          <button
            type="button"
            className="action"
            data-testid="ride"
            onClick={() => {
              if (playing) stop()
              else {
                play(true)
                scene.current.ride(lane, speed, () => play(false))
              }
            }}
          >
            {playing ? '■ Stop' : '▶ Start'}
          </button>
        </div>
        <h3>{w('Fahrerplatz', 'Driver position', 'Poste de pilotage')} · mm</h3>
        {room && (
          <div className="studio-row">
            {Array.from({ length: room.drivers }, (_, i) => (
              <button
                type="button"
                key={i}
                onClick={() => {
                  const x = room.backgroundOrigin.xMm + 1000 * (room.edgeM + room.driverWidthM * (i + 0.5)),
                    y = room.backgroundOrigin.yMm + 1000 * (room.depthM - room.edgeM - room.driverDepthM / 2)
                  setEye({ ...eye, x, y })
                  stop()
                  scene.current.driver(x, y, eye.z)
                }}
              >
                #{i + 1}
              </button>
            ))}
          </div>
        )}
        {inputs(eye, setEye)}
        <div className="studio-row">
          <button
            type="button"
            data-testid="eye"
            onClick={() => {
              stop()
              scene.current.driver(eye.x, eye.y, eye.z)
            }}
          >
            {w('Hier stehen', 'Stand here', 'Se placer ici')}
          </button>
          <button
            type="button"
            data-testid="visibility"
            onClick={() => {
              stop()
              report(scene.current.inspect())
            }}
          >
            {w('Sicht prüfen', 'Check visibility', 'Vérifier la vue')}
          </button>
        </div>
        {hidden && (
          <p role="status">
            {w(
              'Verdeckte Schienenmitten vom Prüfpunkt (rot)',
              'Blocked rail centres from test point (red)',
              'Centres masqués du point testé (rouge)',
            )}{' '}
            · {hidden.join(', ') || '—'}
          </p>
        )}
        <h3>
          {w('Kameras', 'Cameras', 'Caméras')} · {project.views.length}/12
        </h3>
        <div className="studio-row">
          <input
            data-testid="camera-name"
            value={title}
            placeholder={w('Name', 'Name', 'Nom')}
            maxLength={64}
            onChange={(e) => setTitle(e.target.value)}
          />
          <button
            type="button"
            disabled={!title.trim() || project.views.length >= 12}
            data-testid="camera-add"
            onClick={() => {
              change({ views: [...project.views, { ...scene.current.current(), name: title }] })
              setTitle('')
            }}
          >
            ＋
          </button>
        </div>
        {project.views.map((v, i) => (
          <div className="studio-row" key={i}>
            <button
              type="button"
              onClick={() => {
                stop()
                scene.current.view(v)
              }}
            >
              {v.name}
            </button>
            <button type="button" onClick={() => change({ views: project.views.filter((_, j) => i !== j) })}>
              ×
            </button>
          </div>
        ))}
        <h3>{w('Ausstattung', 'Scenery', 'Décor')} · mm</h3>
        <select
          value={index}
          onChange={(e) => {
            const i = +e.target.value
            select(i)
            if (i >= 0) setObject(project.objects[i])
          }}
        >
          <option value="-1">＋</option>
          {project.objects.map((o, i) => (
            <option key={i} value={i}>
              #{i + 1} {kinds[o.kind]}
            </option>
          ))}
        </select>
        <select
          data-testid="scenery"
          value={object.kind}
          onChange={(e) => setObject({ ...object, kind: e.target.value })}
        >
          {Object.entries(kinds).map(([k, label]) => (
            <option key={k} value={k}>
              {label}
            </option>
          ))}
        </select>
        {inputs(object, setObject)}
        <div className="studio-row">
          <button
            type="button"
            data-testid="object-add"
            disabled={index < 0 && project.objects.length >= 200}
            onClick={() => {
              change({
                objects:
                  index < 0 ? [...project.objects, object] : project.objects.map((o, i) => (i === index ? object : o)),
              })
              select(-1)
            }}
          >
            {w('Übernehmen', 'Apply', 'Appliquer')}
          </button>
          {index >= 0 && (
            <button
              type="button"
              onClick={() => {
                change({ objects: project.objects.filter((_, i) => i !== index) })
                select(-1)
              }}
            >
              {w('Entfernen', 'Remove', 'Retirer')}
            </button>
          )}
        </div>
      </aside>
    </section>
  )
}
