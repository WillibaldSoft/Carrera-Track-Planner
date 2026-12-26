import { useState, useEffect, useMemo, useRef } from 'react'
import {
  openTrackPorts,
  validateRailInventory,
  RAIL_INVENTORY_KEY,
  validateTrackPlan,
  traceTrackPlan,
} from '@racehubos/shared'
import { labelTrackPart } from '@core/components/tracks/trackPartLabel'
import PrintTrackDrawing from './PrintTrackDrawing'
import { candidates, nearestPair, gap } from './buildAssist'
import { local, persist, useWords, usePreference } from './studio'
const id = (p) => p.index + ':' + p.end
export function Closure({ plan, endpointKey, apply }) {
  const w = useWords(),
    [show, setShow] = useState(false),
    [stock, setStock] = useState(null)
  const ports = useMemo(() => {
    const all = openTrackPorts(plan)
    const levels = new Map()
    for (const p of all) {
      if (!levels.has(p.level)) levels.set(p.level, new Set())
      levels.get(p.level).add(p.index)
    }
    return all.filter((p) => levels.get(p.level).size > 1)
  }, [plan])
  const [first, setFirst] = useState(''),
    [second, setSecond] = useState(''),
    [choice, choose] = useState(0)
  const pair = useMemo(() => nearestPair(ports, first || endpointKey), [ports, first, endpointKey])
  const a = ports.find((p) => id(p) === (first || endpointKey)) ?? pair?.[0]
  const possible = ports.filter((p) => a && a.level === p.level && a.index !== p.index)
  const b =
    possible.find((p) => id(p) === second) ?? possible.find((p) => pair?.some((q) => q === p) && p !== a) ?? possible[0]
  useEffect(() => {
    if (!show) return
    const controller = new AbortController()
    fetch((import.meta.env.VITE_API_URL || '') + '/api/preferences/' + RAIL_INVENTORY_KEY, {
      signal: controller.signal,
    })
      .then((r) => r.json())
      .then((r) => {
        if (r.data) setStock(validateRailInventory(r.data))
      })
      .catch(() => {})
    return () => controller.abort()
  }, [show])
  const results = useMemo(() => (show && a && b ? candidates(plan, a, b, stock) : []), [show, plan, a, b, stock])
  if (!a || !b) return null
  const d = gap(a, b),
    selected = results[choice] ?? results[0]
  const title = w('Lücke schließen', 'Close gap', 'Fermer le circuit')
  return (
    <div className="build-gap">
      <button type="button" data-testid="close-gap" onClick={() => setShow(true)}>
        {title} · {d.mm.toFixed(1)} mm · {d.deg.toFixed(1)}°
      </button>
      {show && (
        <div
          className="planner-tools-backdrop"
          onKeyDown={(e) => {
            e.stopPropagation()
            if (e.key === 'Escape') setShow(false)
          }}
        >
          <section className="planner-tools-dialog studio" role="dialog" aria-label={title}>
            <div className="studio-row">
              <h2>{title}</h2>
              <button type="button" onClick={() => setShow(false)}>
                ×
              </button>
            </div>
            <p>
              {w(
                'Bis zu vier Standardgeraden, Teilgeraden oder flache Kurven. Toleranz 1 mm und 1°.',
                'Up to four straights, partial straights or flat curves. Tolerance 1 mm and 1°.',
                'Jusqu’à quatre droites, fractions ou courbes plates. Tolérance 1 mm et 1°.',
              )}
            </p>
            <div className="studio-row">
              {[ports, possible].map((list, i) => (
                <select
                  key={i}
                  aria-label={i ? 'B' : 'A'}
                  value={id(i ? b : a)}
                  onChange={(e) => {
                    choose(0)
                    if (i) setSecond(e.target.value)
                    else {
                      setFirst(e.target.value)
                      setSecond('')
                    }
                  }}
                >
                  {list.map((p) => (
                    <option key={id(p)} value={id(p)}>
                      #{p.index + 1} {p.end ? '→' : '←'} · L{p.level}
                    </option>
                  ))}
                </select>
              ))}{' '}
              {d.mm.toFixed(2)} mm · {d.deg.toFixed(2)}°
            </div>
            <PrintTrackDrawing plan={selected?.plan ?? plan} room colors numbers={false} level={null} rotation={0} />
            {!results.length && (
              <p>{w('Keine passende Kombination', 'No matching combination', 'Aucune combinaison compatible')}</p>
            )}
            {results.map((r, i) => (
              <button
                type="button"
                key={i}
                data-testid="close-option"
                aria-pressed={r === selected}
                onClick={() => choose(i)}
              >
                {r.path.map((t) => labelTrackPart(t)).join(' + ')} · {r.mm.toFixed(2)} mm · {r.deg.toFixed(2)}°{' '}
                {stock && ' · ' + w('Fehlteile gesamt', 'Total missing', 'Manquants au total') + ' ' + r.missing}
              </button>
            ))}
            {selected && (
              <button
                type="button"
                className="action"
                data-testid="close-apply"
                onClick={() => {
                  setShow(false)
                  apply(selected.plan)
                }}
              >
                {w('Übernehmen', 'Apply', 'Appliquer')}
              </button>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
function history() {
  const stored = local('history', [])
  if (!Array.isArray(stored)) return []
  return stored.flatMap((h) => {
    try {
      return [{ ...h, plan: validateTrackPlan(h.plan) }]
    } catch {
      return []
    }
  })
}
export function useDraft(plan, name) {
  const [failed, setFailed] = useState(false),
    session = useRef(null)
  useEffect(() => {
    if (!plan?.pieces.length) return
    if (!session.current) session.current = globalThis.crypto?.randomUUID?.() ?? String(Date.now())
    function save() {
      const entry = { id: session.current, date: Date.now(), name, plan }
      const all = history(),
        drafts = all.filter((h) => !h.named && h.id !== entry.id)
      setFailed(!persist('history', [entry, ...drafts.slice(0, 4), ...all.filter((h) => h.named)]))
    }
    const timer = setTimeout(save, 1000)
    window.addEventListener('pagehide', save)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('pagehide', save)
    }
  }, [plan, name])
  return failed
}
export function History({ plan, name, restore }) {
  const w = useWords(),
    [list, setList] = useState(history),
    [title, setTitle] = useState(''),
    [idx, setIdx] = useState(0),
    [failed, setFailed] = useState(false)
  const other = list[idx]
  function change(next) {
    if (persist('history', next)) {
      setList(next)
      setIdx(0)
      setFailed(false)
    } else setFailed(true)
  }
  return (
    <section className="studio">
      <h2>{w('Stände vergleichen', 'Compare versions', 'Comparer les versions')}</h2>
      <p>
        {w(
          'Lokal in diesem Browser · fünf automatische Entwürfe und benannte Stände',
          'In this browser · five automatic drafts and named versions',
          'Dans ce navigateur · cinq brouillons automatiques et versions nommées',
        )}
      </p>
      <div className="studio-row">
        <input
          data-testid="version-name"
          placeholder={name}
          value={title}
          maxLength={100}
          onChange={(e) => setTitle(e.target.value)}
        />
        <button
          type="button"
          disabled={!title.trim() || !plan.pieces.length}
          onClick={() => {
            change([{ name: title, date: Date.now(), plan, named: true }, ...list])
            setTitle('')
          }}
        >
          {w('Stand sichern', 'Save version', 'Enregistrer la version')}
        </button>
        {!!list.length && (
          <select value={idx} onChange={(e) => setIdx(+e.target.value)}>
            {list.map((h, i) => (
              <option key={i} value={i}>
                {h.named ? '★' : '↻'} {h.name} · {new Date(h.date).toLocaleString()}
              </option>
            ))}
          </select>
        )}
      </div>
      {failed && <p role="alert">{w('Speicher voll', 'Storage full', 'Stockage saturé')}</p>}
      <div className="studio-compare">
        {[{ name, plan }, other].filter(Boolean).map(({ name, plan }, i) => (
          <div key={i}>
            <h3>
              {name} · {plan.pieces.length} × ·{' '}
              {traceTrackPlan(plan)
                .laneLengthsM.map((n) => n.toFixed(2))
                .join(' / ')}{' '}
              m
            </h3>
            {!!plan.pieces.length && <PrintTrackDrawing plan={plan} room colors level={null} rotation={0} />}
          </div>
        ))}
      </div>
      {other && (
        <div className="studio-row">
          <button type="button" className="action" onClick={() => restore(other.plan)}>
            {w('Rechten Stand übernehmen', 'Restore right version', 'Restaurer la version de droite')}
          </button>
          <button
            type="button"
            onClick={() => {
              if (confirm(w('Stand löschen?', 'Delete version?', 'Supprimer la version ?')))
                change(list.filter((h) => h !== other))
            }}
          >
            {w('Löschen', 'Delete', 'Supprimer')}
          </button>
        </div>
      )}
    </section>
  )
}
export function Shopping({ comparison }) {
  const [prices, set] = usePreference('prices', {}),
    w = useWords(),
    rows = comparison.rows.filter((r) => r.remaining < 0)
  const cost = (r) => Math.round(Number(prices[r.article] || 0) * 100) * -r.remaining
  return (
    <details className="studio">
      <summary>
        {w('Einkaufsliste', 'Shopping list', 'Liste de courses')} · {rows.length} · €{' '}
        {(rows.reduce((n, r) => n + cost(r), 0) / 100).toFixed(2)}
      </summary>
      <p>
        {w(
          'Eigene Preise pro Bestandseinheit. Leere Felder fehlen in der Summe.',
          'Your price per stock unit. Blank prices excluded.',
          'Prix par unité de stock. Prix vides exclus.',
        )}
      </p>
      {rows.map((r) => (
        <label key={r.article} className="studio-row">
          #{r.article} · {-r.remaining} × €{' '}
          <input
            aria-label={r.article + ' EUR'}
            type="number"
            step=".01"
            min="0"
            value={prices[r.article] ?? ''}
            onChange={(e) => set({ ...prices, [r.article]: e.target.value === '' ? '' : Math.max(0, +e.target.value) })}
          />{' '}
          = € {(cost(r) / 100).toFixed(2)}
        </label>
      ))}
    </details>
  )
}
