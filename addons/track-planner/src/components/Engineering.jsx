import { pitlaneComponents } from '@core/components/tracks/pitlaneComponents'
import { useState, useMemo } from 'react'
import {
  trackArticle,
  railRequirements,
  CARRERA_RAILS,
  traceTrackPlan,
  trackFootprint,
  inspectTrackBuild,
} from '@racehubos/shared'
import { useTranslation } from 'react-i18next'
import { TrackPlanPreview } from '@core/components/tracks/TrackPlanPreview'
import { labelTrackPart } from '@core/components/tracks/trackPartLabel'
import { createLayoutHandoff } from '../host/layoutHandoff'
import { analysis, automaticFeeds, dimensions, markRails, sampleRoute, tiles } from './projectGeometry'
import { useWords, usePreference, saveFile, persist, local } from './studio'
import PrintTrackDrawing from './PrintTrackDrawing'
import RoomTrack3D from './RoomTrack3D'
import { anchorRoom, roomAndTrackBounds } from './roomBackground'
import RoomFootprintDrawing from './RoomFootprintDrawing'

const codes = { feed: 'Z', sensor: 'M', sector: 'S' }
function Wiring({ plan, model, index, select, suggestions, wires, showDevices }) {
  const w = useWords(),
    { segments } = model
  const b = trackFootprint(plan),
    base = segments.find((s) => s.type === 'Control_unit') ?? segments[0],
    root = base.points[0][16]
  const r = Math.max(38, b.width / 65, b.depth / 45)
  const extras = pitlaneComponents(plan, segments).filter((e) => ['fuel', 'entry', 'exit'].includes(e.kind))
  const room = plan.roomPlan && anchorRoom(plan.roomPlan, plan)
  const view = roomAndTrackBounds(plan, b)
  return (
    <div>
      <svg
        data-testid="wiring"
        viewBox={[view.x - 150, view.y - 150, view.width + 300, view.depth + 300].join(' ')}
        className="work-map"
      >
        {room && <RoomFootprintDrawing room={room} origin={room.backgroundOrigin} />}
        <TrackPlanPreview
          plan={{ ...plan, showAntiCollision: showDevices }}
          embedded
          visibleLevel={null}
          light
          showOrigin={false}
        />
        {wires &&
          segments
            .filter((s) => s.circuit?.feed || suggestions?.has(s.index))
            .map((s) => (
              <line
                key={s.index}
                x1={root[0]}
                y1={root[1]}
                x2={s.points[0][16][0]}
                y2={s.points[0][16][1]}
                stroke="#f59e0b"
                strokeWidth="9"
                strokeDasharray="22 12"
              />
            ))}
        {segments.map((s) => {
          const [x, y] = s.points[0][16]
          const device = /weiche/i.test(s.type)
            ? s.antiCollision
              ? 'AKS'
              : 'W'
            : s.type === 'Control_unit'
              ? 'CU'
              : s.type === 'Check_lane'
                ? 'D'
                : ''
          const tags = [
            showDevices && device,
            ...Object.keys(codes).map((k) => s.circuit?.[k] && codes[k]),
            suggestions?.has(s.index) && !s.circuit?.feed && '+Z',
          ]
            .filter(Boolean)
            .join('·')
          return (
            <g key={s.index} onClick={() => select?.(s.index)} style={{ cursor: select ? 'pointer' : 'default' }}>
              <polyline
                points={s.points[0].join(' ')}
                fill="none"
                stroke={index === s.index ? '#8b5cf6' : 'transparent'}
                strokeWidth={index === s.index ? 32 : 180}
              />
              {tags && (
                <text
                  x={x}
                  y={y}
                  textAnchor="middle"
                  fill="#822b00"
                  stroke="white"
                  strokeWidth={r * 0.28}
                  paintOrder="stroke"
                  fontWeight="bold"
                  fontSize={r * 1.22}
                >
                  {tags}
                </text>
              )}
            </g>
          )
        })}
        {showDevices &&
          extras.map((e, i) => {
            const p = e.pose
            return (
              <text
                key={i}
                x={p.xMm}
                y={p.yMm}
                fontSize={r * 1.2}
                fill="white"
                stroke="#115e59"
                strokeWidth={r * 0.25}
                paintOrder="stroke"
              >
                {e.fuelBay || e.kind === 'fuel' ? 'F' : 'W'}
              </text>
            )
          })}
        <g stroke="#355f87" strokeWidth="4" fill="none" pointerEvents="none">
          <path d={`M${b.x} ${b.y - 80} h${b.width} M${b.x - 80} ${b.y} v${b.depth}`} />
          <path
            d={`M${b.x} ${b.y - 105} v50 M${b.x + b.width} ${b.y - 105} v50 M${b.x - 105} ${b.y} h50 M${b.x - 105} ${b.y + b.depth} h50`}
          />
          <g fill="#203452" stroke="white" strokeWidth="15" paintOrder="stroke" fontSize="66" textAnchor="middle">
            <text x={b.x + b.width / 2} y={b.y - 60}>
              {Math.round(b.width)} mm
            </text>
            <text transform={`translate(${b.x - 60} ${b.y + b.depth / 2}) rotate(-90)`}>{Math.round(b.depth)} mm</text>
          </g>
        </g>
      </svg>
      <p>
        {w(
          'Z Einspeisung · M Messpunkt · S Sektor · W Weiche · D Diode · F Tankplatz',
          'Z Feed · M Sensor · S Sector · W Switch · D Diode · F Fuel',
          'Z Alimentation · M Mesure · S Secteur · W Aiguillage · D Diode · F Carburant',
        )}
      </p>
      <p>
        {w(
          'Gestrichelt: direkte Verbindungen ab CU oder erster Schiene, keine elektrische Prüfung.',
          'Dashed lines show direct links from the CU or first rail. No electrical verification.',
          'Pointillés depuis la CU ou le premier rail, sans vérification électrique.',
        )}
      </p>
    </div>
  )
}
function Profile({ data, limit }) {
  const w = useWords(),
    { model, chains, warnings } = data
  return (
    <div>
      <h3>{w('Höhenprofil', 'Elevation profile', 'Profil altimétrique')} · mm</h3>
      {chains.map((chain, i) => {
        const points = sampleRoute(model, chain),
          distance = points.at(-1).distance || 1
        const max = points.reduce((v, p) => Math.max(v, p.z - model.baseHeight), 10)
        return (
          <svg key={i} viewBox="0 0 900 180" className="profile" data-testid="height-profile">
            <path d="M56 12 V145 H886" stroke="#64748b" fill="none" />
            <polyline
              points={points
                .map((p) => [56 + (p.distance * 820) / distance, 145 - ((p.z - model.baseHeight) * 125) / max])
                .join(' ')}
              stroke="#4f46e5"
              strokeWidth="3"
              fill="none"
            />
            <text x="0" y="24">
              {Math.round(max)}
            </text>
            {[0, 1, 2, 3, 4].map((t) => (
              <text key={t} x={56 + t * 205} y="170" textAnchor="middle">
                {((distance * t) / 4000).toFixed(2)} m
              </text>
            ))}
          </svg>
        )
      })}
      <p>
        {w('Durchfahrt', 'Clearance', 'Hauteur libre')} · {model.clearance} mm
      </p>
      {data.clearanceChecks.map((c) => (
        <span key={c.number} className={c.clearanceMm < model.clearance - 0.1 ? 'danger' : ''}>
          {' '}
          #{c.upperRail + 1} / #{c.lowerRail + 1} · {c.clearanceMm.toFixed(1)} mm　
        </span>
      ))}
      <p>
        {w('Grenzwert', 'Limit', 'Seuil')} {limit}% · {warnings.length} ⚠
      </p>
      {warnings.map((v) => (
        <span key={v.index + v.key} className="danger">
          {' '}
          #{v.index + 1} {v.key === 'change' ? 'Δ' : '↗'} {v.value.toFixed(1)}%　
        </span>
      ))}
    </div>
  )
}
function Measures({ plan }) {
  const w = useWords(),
    { b, edges, features } = dimensions(plan)
  return (
    <>
      <p>
        {w('Außenmaß inkl. Randstreifen', 'Overall size including shoulders', 'Encombrement avec bordures')} ·{' '}
        {Math.round(b.width)} × {Math.round(b.depth)} mm
      </p>
      {edges && (
        <p>
          {w(
            'Hüllrechteck zur Raumgrundfläche',
            'Bounding rectangle to base room',
            'Rectangle englobant par rapport à la pièce',
          )}{' '}
          · {edges.map((n, i) => '←↑→↓'[i] + ' ' + Math.round(n) + ' mm').join(' · ')}
        </p>
      )}
      {features.map((f, i) => (
        <span key={i}>
          {f.name} · {Math.floor(f.mm)} mm　
        </span>
      ))}
    </>
  )
}
function Book({ plan, name, data, limit, logo, date, heading }) {
  const w = useWords(),
    { t } = useTranslation('tracks')
  const parts = railRequirements(plan)
  const page = (title, body) => (
    <article className="build-page">
      <header className="studio-row">
        {logo && <img src={logo} alt="" style={{ maxHeight: 48, maxWidth: 140 }} />}
        <h2>
          {heading} · {name} · {title}
        </h2>
        {date}
      </header>
      {body}
    </article>
  )
  return (
    <>
      {page(
        w('Grundriss', 'Floor plan', 'Plan'),
        <>
          <Measures plan={plan} />
          <p>
            {traceTrackPlan(plan)
              .laneLengthsM.map((n) => n.toFixed(3))
              .join(' / ')}{' '}
            m · {plan.pieces.length} ×
          </p>
          <PrintTrackDrawing plan={plan} room numbers colors rotation={0} level={null} />
        </>,
      )}
      {['perspective', 'side'].map((p) => (
        <div key={p}>
          {page(
            p === 'side' ? w('Seitenansicht', 'Side view', 'Vue latérale') : '3D',
            <RoomTrack3D plan={plan} name={name} printMode cameraPreset={p} />,
          )}
        </div>
      ))}
      {[...new Set(plan.pieces.map((p) => p.level))].sort().map((l) => (
        <div key={l}>
          {page(
            w('Ebene', 'Level', 'Niveau') + ' ' + l,
            <PrintTrackDrawing plan={plan} room={false} numbers colors rotation={0} level={l} />,
          )}
        </div>
      ))}
      {page(w('Verkabelung', 'Wiring', 'Câblage'), <Wiring plan={plan} model={data.model} wires showDevices />)}
      {page(w('Höhen', 'Heights', 'Hauteurs'), <Profile data={data} limit={limit} />)}
      {page(
        w('Stückliste', 'Parts list', 'Liste des pièces'),
        <>
          {CARRERA_RAILS.filter((r) => parts.counts[r.article]).map((r) => (
            <p key={r.article}>
              {parts.counts[r.article]} × {r.article} ·{' '}
              {t('inventory.parts.' + r.label, { defaultValue: r.name || r.label })}
            </p>
          ))}
          {parts.unresolved.length > 0 && <p>⚠ {parts.unresolved.join(', ')}</p>}
        </>,
      )}
      {page(
        w('Aufbau · Hauptschienen', 'Assembly · main rails', 'Montage · rails principaux'),
        data.chains.flatMap((chain, run) =>
          Array.from({ length: Math.ceil(chain.length / 12) }, (_, block) => {
            const part = chain.slice(block * 12, block * 12 + 12)
            const quantities = new Map()
            for (const { index } of part) {
              const type = plan.pieces[index].type
              quantities.set(type, (quantities.get(type) || 0) + 1)
            }
            return (
              <section className="assembly-group" key={run + '-' + block}>
                <h3>
                  {w('Abschnitt', 'Section', 'Tronçon')} {run + 1}.{block + 1}
                </h3>
                <strong>{[...quantities].map(([type, n]) => n + ' × ' + labelTrackPart(type)).join(' · ')}</strong>
                {part.map(({ index, reverse }, j) => {
                  const s = plan.pieces[index]
                  return (
                    <p key={index}>
                      {block * 12 + j + 1}.　#{index + 1} {reverse ? '←' : '→'} {trackArticle(s.type)} ·{' '}
                      {labelTrackPart(s.type)} · L{s.level} ·{' '}
                      {Math.round(data.model.metrics[index][reverse ? 'endMm' : 'startMm'])} →{' '}
                      {Math.round(data.model.metrics[index][reverse ? 'startMm' : 'endMm'])} mm
                    </p>
                  )
                })}
              </section>
            )
          }),
        ),
      )}
    </>
  )
}
function TileSheets({ plan, layout, scale }) {
  return (
    <div className="tiles">
      <svg width="0" height="0" style={{ position: 'absolute' }}>
        <defs>
          <g id="ctp-tile-art">
            <TrackPlanPreview plan={plan} embedded visibleLevel={null} light showOrigin={false} />
          </g>
        </defs>
      </svg>
      {layout.sheets.map(({ col, row, nx, ny, width, height, box }) => (
        <article key={col + '-' + row} className="tile" style={{ width: width + 'mm', height: height + 'mm' }}>
          <svg viewBox={box.join(' ')} style={{ width: '100%', height: '100%', overflow: 'hidden' }}>
            <use href="#ctp-tile-art" />
          </svg>
          <small>
            1:{scale} · X {col}/{nx} · Y {row}/{ny}
          </small>
          {[0, 1, 2, 3].map((n) => (
            <i key={n} style={{ left: n % 2 ? '100%' : '0%', top: n >= 2 ? '100%' : '0%' }}>
              +
            </i>
          ))}
          <b>100 mm</b>
        </article>
      ))}
    </div>
  )
}
export default function Engineering({ plan, name, selected, update }) {
  const w = useWords(),
    [tab, setTab] = useState('wire'),
    [index, setIndex] = useState(Math.max(0, selected)),
    [interval, spacing] = useState(3)
  const [limit, threshold] = useState(15),
    [show, preview] = useState(false),
    [wires, wire] = useState(true),
    [devices, device] = useState(true)
  const [scale, ratio] = useState(20),
    [paper, format] = useState('A4'),
    [portrait, orient] = useState(false)
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10)),
    [heading, header] = usePreference('bookTitle', 'Carrera'),
    [logo, image] = usePreference('bookLogo', '')
  const [error, setError] = useState(false)
  const [templates, setTemplates] = useState(() => local('bookTemplates', []))
  const [templateName, setTemplateName] = useState('')
  const [quota, setQuota] = useState(false)
  function changeTemplates(next) {
    const ok = persist('bookTemplates', next)
    setQuota(!ok)
    if (ok) setTemplates(next)
  }
  function loadTemplate(template) {
    header(template.heading)
    image(template.logo)
    format(template.paper)
    orient(template.portrait)
  }
  const data = useMemo(() => analysis(plan, limit), [plan, limit]),
    segments = data.model.segments
  const conflicts = useMemo(() => inspectTrackBuild(plan).conflicts, [plan])
  const suggestions = automaticFeeds(segments, interval * 1000)
  const layout = tiles(trackFootprint(plan), scale, paper, portrait)
  const titles = {
    wire: w('Technik', 'Engineering', 'Technique'),
    profile: w('Höhenprofil', 'Elevation profile', 'Profil'),
    book: w('Planungsbuch', 'Plan book', 'Dossier'),
    scale: w('Maßstab', 'Scale', 'Échelle'),
  }
  const labels = {
    feed: w('Einspeisung', 'Feed', 'Alimentation'),
    sector: w('Sektor', 'Sector', 'Secteur'),
    sensor: w('Messpunkt', 'Sensor', 'Mesure'),
  }
  const sectors = data.chains
    .flat()
    .filter(({ index }) => segments[index].circuit?.sector || segments[index].circuit?.sensor)
    .map(({ index, reverse }) => ({ ...segments[index], reverse }))
  const active = plan.pieces[index]
  return (
    <section className="studio project-print">
      <style>
        {'@media print{@page{size:' + paper + ' ' + (portrait ? 'portrait' : 'landscape') + '; margin:10mm;}}'}
      </style>
      <div className="studio-row project-controls">
        {Object.entries(titles).map(([k, v]) => (
          <button type="button" key={k} data-testid={'project-' + k} aria-pressed={tab === k} onClick={() => setTab(k)}>
            {v}
          </button>
        ))}
        <select value={paper} onChange={(e) => format(e.target.value)}>
          <option>A4</option>
          <option>A3</option>
        </select>
        <label>
          <input type="checkbox" checked={portrait} onChange={(e) => orient(e.target.checked)} />
          {w('Hochformat', 'Portrait', 'Portrait')}
        </label>
        <button
          type="button"
          className="action"
          disabled={tab === 'scale' && !layout.sheets.length}
          onClick={() => window.print()}
        >
          {w('Drucken / PDF', 'Print / PDF', 'Imprimer / PDF')}
        </button>
      </div>
      {tab === 'wire' && (
        <>
          <div className="studio-row project-controls">
            <select data-testid="engineering-rail" value={index} onChange={(e) => setIndex(+e.target.value)}>
              {segments.map((s) => (
                <option key={s.index} value={s.index}>
                  #{s.index + 1} {labelTrackPart(s.type)}
                </option>
              ))}
            </select>
            {Object.keys(codes).map((k) => (
              <label key={k}>
                <input
                  type="checkbox"
                  data-testid={'mark-' + k}
                  checked={!!active?.circuit?.[k]}
                  onChange={(e) => update(markRails(plan, (i) => (i === index ? { [k]: e.target.checked } : {})))}
                />{' '}
                {labels[k]}
              </label>
            ))}
            <label>
              <input type="checkbox" checked={wires} onChange={(e) => wire(e.target.checked)} />{' '}
              {w('Kabel', 'Cables', 'Câbles')}
            </label>
            <label>
              <input type="checkbox" checked={devices} onChange={(e) => device(e.target.checked)} /> AKS / F / D
            </label>
          </div>
          <div className="studio-row project-controls">
            <label>
              {w('Abstand', 'Spacing', 'Intervalle')}{' '}
              <input
                type="number"
                step=".5"
                min=".5"
                max="50"
                value={interval}
                onChange={(e) => spacing(Math.min(50, Math.max(0.5, +e.target.value)))}
              />{' '}
              m
            </label>
            <button type="button" aria-pressed={show} onClick={() => preview(!show)}>
              {w('Einspeisungen vorschlagen', 'Suggest feeds', 'Proposer les alimentations')} · {suggestions.size}
            </button>
            {show && (
              <button
                type="button"
                onClick={() => {
                  update(markRails(plan, (i) => (suggestions.has(i) ? { feed: true } : {})))
                  preview(false)
                }}
              >
                {w('Ergänzen', 'Add', 'Ajouter')}
              </button>
            )}
            <button
              type="button"
              disabled={sectors.length > 100}
              data-testid="sector-export"
              onClick={() =>
                saveFile(
                  createLayoutHandoff(plan, {
                    name: (name || 'Carrera').slice(0, 150),
                    sectors: sectors.map((s) => ({
                      id: 'rail-' + s.index,
                      railIndex: s.index,
                      label:
                        [s.circuit.sector && labels.sector, s.circuit.sensor && labels.sensor]
                          .filter(Boolean)
                          .join(' · ') +
                        ' ' +
                        (s.index + 1),
                      end: s.reverse ? 0 : 1,
                    })),
                  }),
                  'racehubos-layout.json',
                )
              }
            >
              RaceHubOS JSON · {sectors.length}
            </button>
          </div>
          <Wiring
            plan={plan}
            model={data.model}
            index={index}
            select={setIndex}
            suggestions={show ? suggestions : null}
            wires={wires}
            showDevices={devices}
          />
          <Measures plan={plan} />
        </>
      )}
      {tab === 'profile' && (
        <>
          <label className="project-controls">
            {w('Steigung / Änderung', 'Grade / change', 'Pente / variation')}{' '}
            <input
              type="number"
              value={limit}
              min="1"
              max="100"
              onChange={(e) => threshold(Math.min(100, Math.max(1, +e.target.value)))}
            />{' '}
            %
          </label>
          <Profile data={data} limit={limit} />
          <p>
            {w('Überlappungen auf gleicher Ebene', 'Same-level overlaps', 'Chevauchements de même niveau')} ·{' '}
            {conflicts.map((c) => c.indices.map((i) => '#' + (i + 1)).join('/')).join(', ') || '—'}
          </p>
        </>
      )}
      {tab === 'book' && (
        <>
          <div className="studio-row project-controls">
            <input value={heading} maxLength="70" onChange={(e) => header(e.target.value)} />
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            <label>
              Logo{' '}
              <input
                type="file"
                accept="image/png,image/jpeg"
                onChange={(e) => {
                  const file = e.target.files[0]
                  if (!file) return
                  if (!['image/png', 'image/jpeg'].includes(file.type) || file.size > 300000) {
                    setError(true)
                    return
                  }
                  const r = new FileReader()
                  r.onload = () => {
                    image(r.result)
                    setError(false)
                  }
                  r.readAsDataURL(file)
                }}
              />
            </label>
            {logo && (
              <button type="button" onClick={() => image('')}>
                × Logo
              </button>
            )}
            {error && <p role="alert">PNG / JPEG ≤ 300 kB</p>}
          </div>
          <div className="studio-row project-controls">
            <input
              value={templateName}
              maxLength="60"
              data-testid="template-caption"
              placeholder={w('Vorlagenname', 'Template name', 'Nom du modèle')}
              onChange={(e) => setTemplateName(e.target.value)}
            />
            <button
              type="button"
              disabled={!templateName.trim() || templates.some((t) => t.name === templateName.trim())}
              onClick={() => {
                changeTemplates([...templates, { name: templateName.trim(), logo, heading, paper, portrait }])
                setTemplateName('')
              }}
            >
              {w('Druckvorlage sichern', 'Save print template', 'Enregistrer le modèle')}
            </button>
            {templates.map((t) => (
              <span key={t.name}>
                <button type="button" onClick={() => loadTemplate(t)}>
                  {t.name}
                </button>
                <button
                  type="button"
                  aria-label={'× ' + t.name}
                  onClick={() => changeTemplates(templates.filter((item) => item !== t))}
                >
                  ×
                </button>
              </span>
            ))}
            {quota && <p role="alert">{w('Speicher voll', 'Storage full', 'Stockage saturé')}</p>}
          </div>
          <Book {...{ plan, name, data, limit, logo, date, heading }} />
        </>
      )}
      {tab === 'scale' && (
        <>
          <div className="studio-row project-controls">
            <select data-testid="paper-scale" value={scale} onChange={(e) => ratio(+e.target.value)}>
              {[1, 10, 20, 25, 50].map((n) => (
                <option key={n} value={n}>
                  1:{n}
                </option>
              ))}
            </select>
            {layout.count}{' '}
            {w(
              'Blätter · 100 % ohne Anpassung, Kopf- und Fußzeilen aus. Kontrolllinie nachmessen.',
              'sheets · 100%, no scaling or headers. Measure the reference line.',
              'feuilles · 100 %, sans ajustement ni en-têtes. Vérifier la ligne témoin.',
            )}
            {!layout.sheets.length && <strong>⚠ Max. 400</strong>}
          </div>
          <TileSheets plan={plan} layout={layout} scale={scale} />
        </>
      )}
    </section>
  )
}
