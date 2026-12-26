import { cuSideCamera } from './cuSideCamera'
import { shiftRampArea, shiftRampAreaByParts } from './rampSuggestions.js'
import { createPortal } from 'react-dom'
import { Focus } from 'lucide-react'
import { suggestRampLengths } from './rampSuggestions.js'
import { DEFAULT_RAMPS } from './rampProfiles.js'
import { DEFAULT_SCENE_HEIGHTS } from '../../../../vendor/racehubos/shared/src/trackPlan.js'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@core/components/ui/button'
import TrackImageExport from './PlannerImageExport'
import { UnitDetails, FuelDetail, SwitchDiodeDetails } from '@core/components/tracks/TrackUnitDetails'
import { PitSwitchDetail } from '@core/components/tracks/PitSwitchDetail'
import { trackViewport, zoomAtPointer } from './trackViewport'
import { buildRoomScene, projectRoomScene, projectedTrackBounds } from './roomScene3d.js'
const baseCameraViews = {
  perspective: { yaw: -35, pitch: 55 },
  top: { yaw: 0, pitch: 90 },
  side: { yaw: 0, pitch: 0 },
  front: { yaw: 90, pitch: 0 },
}
const initial = { yaw: -35, pitch: 55, zoom: 1, pan: { x: 0, y: 0 } }
const clamp = (n, min, max) => Math.max(min, Math.min(max, n))
const path = (points) => points.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(' ')
function shade(color, item) {
  if (!item.side) return color
  const p = item.points,
    a = p[0],
    b = p[1],
    d = Math.hypot(b.x - a.x, b.y - a.y) || 1,
    factor = 0.65 + 0.2 * Math.abs((b.x - a.x) / d)
  return (
    '#' +
    [1, 3, 5]
      .map((i) =>
        Math.round(parseInt(color.slice(i, i + 2), 16) * factor)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  )
}
export default function RoomTrack3D({
  plan,
  name,
  onEditor,
  onRoom,
  onChange,
  drawingRef,
  viewMemory,
  onSelect,
  initialSelected = 0,
  printMode = false,
  printTools,
  onCustomAngle,
  cameraPreset = 'perspective',
}) {
  const cuView = useMemo(() => cuSideCamera(plan), [plan])
  const cameraViews = { ...baseCameraViews, cu: { yaw: cuView.yaw, pitch: cuView.pitch } }
  const { t: ui } = useTranslation('plannerInterface')
  const { t } = useTranslation('planner3D'),
    id = 'scene-' + useId().replaceAll(':', ''),
    localSvg = useRef(null),
    svgRef = drawingRef ?? localSvg,
    drag = useRef(null)
  const [targetSlope, setTargetSlope] = useState(() => {
    const current = suggestRampLengths(plan)
    const value = (up) =>
      Math.max(
        1,
        Math.min(100, Math.round((current.directions.find((r) => r.up === up)?.currentMaxPercent || 15) * 10) / 10),
      )
    return { ascent: String(value(true)), descent: String(value(false)) }
  })
  const validTarget = (key) =>
    targetSlope[key] !== '' &&
    Number.isFinite(Number(targetSlope[key])) &&
    Number(targetSlope[key]) >= 1 &&
    Number(targetSlope[key]) <= 100
  const [shiftStep, setShiftStep] = useState(100)
  const [shiftUnit, setShiftUnit] = useState('mm')
  const [heightRail, setHeightRail] = useState(Math.max(0, initialSelected))
  const [camera, setCamera] = useState(() => viewMemory?.current?.camera ?? { ...initial, ...cameraViews[cameraPreset] }),
    [settings, setSettings] = useState(() => viewMemory?.current?.settings ?? { walls: true, cutaway: true, obstacles: true, labels: true, dimensions: true }),
    [viewport, setViewport] = useState({ width: 1000, height: 700 })
  useEffect(() => {
    if (viewMemory) viewMemory.current = { camera, settings }
  }, [camera, settings, viewMemory])
  function chooseRail(index) {
    setHeightRail(index)
    onSelect?.(index)
  }
  const preset = cameraViews[cameraPreset]
  useEffect(() => {
    onCustomAngle?.(camera.pitch !== preset.pitch || camera.yaw !== preset.yaw)
  }, [camera.pitch, camera.yaw, preset.pitch, preset.yaw, onCustomAngle])
  const height = plan.sceneHeights ?? DEFAULT_SCENE_HEIGHTS
  const rampSettings = plan.sceneRamps ?? DEFAULT_RAMPS
  const selectedPiece = plan.pieces[heightRail]
  const elevation = selectedPiece?.elevation ?? {
    heightMm: (selectedPiece?.level ?? 0) * (height.clearance + 10),
    flat: true,
  }
  function setElevation(next) {
    onChange({
      ...plan,
      pieces: plan.pieces.map((p, i) => {
        if (i !== heightRail) return p
        const copy = { ...p }
        if (next) copy.elevation = ['Control_unit', 'AdapterUnit'].includes(p.type) ? { ...next, flat: true } : next
        else delete copy.elevation
        return copy
      }),
    })
  }

  const scene = useMemo(() => buildRoomScene(plan, height), [plan, height]),
    projected = useMemo(
      () => projectRoomScene(scene, camera, camera.pitch === 0 ? { ...settings, walls: false } : settings),
      [scene, camera.yaw, camera.pitch, settings],
    )
  const suggestion = useMemo(
    () =>
      suggestRampLengths(plan, {
        ascent: validTarget('ascent') ? Number(targetSlope.ascent) : 15,
        descent: validTarget('descent') ? Number(targetSlope.descent) : 15,
      }),
    [plan, targetSlope],
  )
  const shifts = useMemo(
    () =>
      Object.fromEntries(
        [true, false].map((up) => [
          up ? 'ascent' : 'descent',
          [-1, 1].map((sign) =>
            (shiftUnit === 'parts' ? shiftRampAreaByParts : shiftRampArea)(plan, up, sign * shiftStep),
          ),
        ]),
      ),
    [plan, shiftStep, shiftUnit],
  )
  const selectedCrossing = scene.crossingMeasures.find((c) => c.upperRail === heightRail)
  const fittedBounds = useMemo(() => printMode ? projected.bounds : projectedTrackBounds(projected), [projected, printMode])
  function focusRail() {
    const items = projected.items.filter((item) => item.rail === heightRail)
    if (!items.length) return
    const rail = projectedTrackBounds({ ...projected, items })
    const full = trackViewport(fittedBounds, viewport)
    setCamera((c) => ({
      ...c,
      zoom: clamp(Math.min(full[2] / (rail.width + 350), full[3] / (rail.depth + 350)), 1, 8),
      pan: {
        x: rail.x + rail.width / 2 - fittedBounds.x - fittedBounds.width / 2,
        y: rail.y + rail.depth / 2 - fittedBounds.y - fittedBounds.depth / 2,
      },
    }))
  }
  const box = trackViewport(fittedBounds, viewport, camera.zoom, camera.pan)
  const [rampsOpen, setRampsOpen] = useState(false)
  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    const update = () => {
      // Preserve the preview viewBox while the browser lays out the physical sheet.
      if (printMode && window.matchMedia('print').matches) return
      const b = svg.getBoundingClientRect()
      setViewport((v) => v.width === b.width && v.height === b.height ? v : { width: b.width, height: b.height })
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(svg)
    const wheel = (e) => {
      e.preventDefault()
      const rect = svg.getBoundingClientRect()
      const x = (e.clientX - rect.left) / rect.width
      const y = (e.clientY - rect.top) / rect.height
      setCamera((c) => zoomAtPointer(c, trackViewport(fittedBounds, rect, c.zoom, c.pan),
        x, y, clamp(c.zoom * Math.exp(-e.deltaY * 0.0015), 0.3, 8)))
    }
    svg.addEventListener('wheel', wheel, { passive: false })
    return () => {
      ro.disconnect()
      svg.removeEventListener('wheel', wheel)
    }
  }, [fittedBounds, svgRef, printMode])
  function reset() {
    setCamera({ ...initial, ...preset })
  }
  function art(item) {
    const housing = item.kind === 'unit-top',
      clip = `${id}-${item.id}`
    return (
      <g key={item.id} transform={item.matrix} pointerEvents="none" data-3d-art={item.kind}>
        {item.kind === 'fuel' ? (
          <FuelDetail index={`3d-${item.index}`} pose={{ xMm: 0, yMm: 0, headingDegrees: 0 }} article="30361" />
        ) : item.kind === 'pit-switch' ? (
          <PitSwitchDetail entry native pose={{ xMm: 0, yMm: 0, headingDegrees: 0 }} />
        ) : (
          <>
            <defs>
              <clipPath id={clip}>
                <rect x="0" y={housing ? -238 : -99} width="345" height={housing ? 139 : 198} />
              </clipPath>
            </defs>
            <g clipPath={`url(#${clip})`}>
              <UnitDetails segment={{ index: item.index, type: item.type, start: { x: 0, y: 0, h: 0 } }} />
              {item.type === 'Pit_stop_weiche_anfang' && (
                <PitSwitchDetail entry pose={{ xMm: 0, yMm: 0, headingDegrees: 0 }} />
              )}
              <SwitchDiodeDetails segment={{ index: item.index, type: item.type, start: { x: 0, y: 0, h: 0 } }} />
            </g>
          </>
        )}
      </g>
    )
  }
  return (
    <section data-testid="room-track-3d" className={`planner-3d-pane ${printMode ? 'planner-print-3d' : ''}`}>
      {printMode && printTools && createPortal(
        <div className="print-camera" data-testid="print-camera">
          {['yaw', 'pitch', 'zoom'].map((key) => {
            const min = key === 'yaw' ? -180 : key === 'pitch' ? 0 : 30
            const max = key === 'yaw' ? 180 : key === 'pitch' ? 90 : 800
            const factor = key === 'zoom' ? 100 : 1
            const value = Math.round(camera[key] * factor)
            return (
              <label key={key}>
                <span>{t(key)}</span>
                <input type="range" min={min} max={max} value={value}
                  data-testid={`print-camera-${key}`}
                  onChange={(e) => {
                    const next = Number(e.target.value) / factor
                    setCamera((c) => ({ ...c, [key]: next }))
                  }} />
                <output>{value}{key === 'zoom' ? '%' : '°'}</output>
              </label>
            )
          })}
          <p>{t('interaction')}</p>
          <Button type="button" variant="outline" data-testid="print-camera-reset" onClick={reset}>
            {t('reset')}
          </Button>
        </div>, printTools)}
      <div className="planner-3d-controls" role="toolbar" aria-label={t('controls')}>
        <label>
          {ui('projection')}{' '}
          <select
            data-testid="three-view"
            value={
              Object.keys(cameraViews).find(
                (k) => cameraViews[k].yaw === camera.yaw && cameraViews[k].pitch === camera.pitch,
              ) || 'custom'
            }
            onChange={(e) => setCamera({ ...initial, ...cameraViews[e.target.value] })}
          >
            {Object.keys(cameraViews).map((k) => (
              <option key={k} value={k} disabled={k === 'cu' && !cuView.available}>
                {ui(k)}
              </option>
            ))}
            <option value="custom" disabled>
              {ui('custom')}
            </option>
          </select>
        </label>
        <Button
          type="button"
          data-testid="three-center"
          className="planner-3d-center"
          title={t('centerHelp')}
          onClick={() => {
            setRampsOpen(false)
            setCamera((c) => ({ ...c, zoom: 1, pan: { x: 0, y: 0 } }))
          }}
        >
          <Focus size={16} aria-hidden="true" />
          {t('center')}
        </Button>
        <Button type="button" data-testid="three-focus-rail" variant="outline" disabled={!selectedPiece}
          onClick={focusRail}>{selectedPiece ? `${ui('focusRail')} · ${heightRail + 1}` : ui('focusRail')}</Button>
        <Button type="button" data-testid="three-back-editor" variant="outline" onClick={onEditor}>
          {t('editor')}
        </Button>
        <Button type="button" variant="outline" onClick={onRoom}>
          {t('room')}
        </Button>
        <Button type="button" data-testid="three-reset" variant="outline" onClick={reset}>
          {t('reset')}
        </Button>
        <Button
          type="button"
          data-testid="three-top"
          variant="outline"
          onClick={() => setCamera((c) => ({ ...c, yaw: 0, pitch: 90, zoom: 1, pan: { x: 0, y: 0 } }))}
        >
          {t('top')}
        </Button>
        {[
          ['yaw', -180, 180],
          ['pitch', 0, 90],
          ['zoom', 0.3, 8],
        ].map(([key, min, max]) => (
          <label key={key}>
            {t(key)}
            <input
              data-testid={`three-${key}`}
              type="range"
              min={min}
              max={max}
              step="any"
              value={camera[key]}
              onChange={(e) => setCamera((c) => ({ ...c, [key]: Number(e.target.value) }))}
            />
          </label>
        ))}
      </div>
      <aside className="scene-tools">
        <details data-testid="three-display-settings">
          <summary>{t('display')}</summary>
          <div className="planner-3d-settings">
            {['walls', 'cutaway', 'obstacles', 'labels', 'dimensions'].map((key) => (
              <label key={key}>
                <input
                  data-testid={`three-${key}`}
                  type="checkbox"
                  checked={settings[key]}
                  onChange={(e) => setSettings((s) => ({ ...s, [key]: e.target.checked }))}
                />
                {t(key)}
              </label>
            ))}
            {[
              ['wallHeight', 500, 4000],
              ['obstacleHeight', 50, 4000],
              ['baseHeight', 0, 1500],
              ['clearance', 50, 500],
            ].map(([key, min, max]) => (
              <label key={key}>
                {t(key)}
                <input
                  data-testid={`three-${key}`}
                  type="number"
                  min={min}
                  max={max}
                  step="any"
                  value={height[key]}
                  onChange={(e) => {
                    const value = clamp(Number(e.target.value), min, max)
                    if (Number.isFinite(value)) onChange({ ...plan, sceneHeights: { ...height, [key]: value } })
                  }}
                />
              </label>
            ))}
            {['ascentLengthMm', 'descentLengthMm'].map((key) => (
              <label key={key}>
                {t(key)}
                <input
                  data-testid={`three-${key}`}
                  type="number"
                  min="100"
                  max="20000"
                  step="any"
                  value={rampSettings[key]}
                  onChange={(e) => {
                    const v = Number(e.target.value)
                    if (Number.isFinite(v))
                      onChange({ ...plan, sceneRamps: { ...rampSettings, [key]: clamp(v, 100, 20000) } })
                  }}
                />
              </label>
            ))}
            <fieldset>
              <legend>{t('heightProfile')}</legend>
              <label>
                {t('rail')}
                <select
                  data-testid="three-height-rail"
                  value={heightRail}
                  onChange={(e) => chooseRail(Number(e.target.value))}
                >
                  {plan.pieces.map((p, i) => (
                    <option key={i} value={i}>
                      {i + 1} · {p.type}
                    </option>
                  ))}
                </select>
              </label>
              {!!selectedPiece && (
                <>
                  <label>
                    {t('railHeight')}
                    <input
                      data-testid="three-rail-height"
                      type="number"
                      min="0"
                      max="3000"
                      step="any"
                      value={elevation.heightMm}
                      onChange={(e) => {
                        const n = Number(e.target.value)
                        if (Number.isFinite(n)) setElevation({ ...elevation, heightMm: clamp(n, 0, 3000) })
                      }}
                    />
                  </label>
                  <label>
                    <input
                      data-testid="three-rail-flat"
                      type="checkbox"
                      checked={elevation.flat}
                      onChange={(e) => setElevation({ ...elevation, flat: e.target.checked })}
                    />
                    {t('railFlat')}
                  </label>
                  {selectedCrossing && (
                    <label>
                      {t('localClearance')}
                      <input
                        data-testid="three-local-clearance"
                        type="number"
                        min="0"
                        max="3000"
                        step="any"
                        value={Math.round(selectedCrossing.clearanceMm * 100) / 100}
                        onChange={(e) => {
                          const v = Number(e.target.value)
                          if (Number.isFinite(v))
                            setElevation({
                              heightMm: clamp(selectedCrossing.lowerBaseHeight - scene.baseHeight + 10 + v, 0, 3000),
                              flat: true,
                            })
                        }}
                      />
                    </label>
                  )}
                  <Button type="button" data-testid="three-set-height" onClick={() => setElevation(elevation)}>
                    {t('setHeight')}
                  </Button>
                  <Button
                    type="button"
                    data-testid="three-remove-height"
                    disabled={!selectedPiece.elevation}
                    onClick={() => setElevation(null)}
                  >
                    {t('removeHeight')}
                  </Button>
                </>
              )}
              <p>{t('profileHelp')}</p>
              {plan.pieces.flatMap((p, i) =>
                p.elevation
                  ? [
                      <button type="button" key={i} data-testid="three-height-point" onClick={() => chooseRail(i)}>
                        {t('rail')} {i + 1}: {p.elevation.heightMm} mm {p.elevation.flat ? '—' : ''}
                      </button>,
                    ]
                  : [],
              )}
            </fieldset>
            {!plan.sceneRamps && (
              <Button
                type="button"
                data-testid="three-enable-ramps"
                onClick={() => onChange({ ...plan, sceneRamps: { ...DEFAULT_RAMPS } })}
              >
                {t('applyRamps')}
              </Button>
            )}
          </div>
        </details>
      <p className="text-xs">
        {t('interaction')} · {t('levels', { height: scene.clearance, spacing: scene.levelHeight })}
      </p>
      {!!scene.ramps.length && (
        <details
          open={rampsOpen}
          onToggle={(e) => setRampsOpen(e.currentTarget.open)}
          data-testid="three-ramp-suggestions"
        >
          <summary>{t('suggestions')}</summary>
          <p>{t(suggestion.custom ? 'customSuggestionHelp' : 'suggestHelp')}</p>
          <label className="planner-ramp-shift-step">
            {t('shiftStep')}{' '}
            <select
              data-testid="three-shift-unit"
              value={shiftUnit}
              onChange={(e) => {
                setShiftUnit(e.target.value)
                setShiftStep(e.target.value === 'parts' ? 1 : 100)
              }}
            >
              <option value="mm">mm</option>
              <option value="parts">{t('shiftParts')}</option>
            </select>
            <input
              type="number"
              min="1"
              max={shiftUnit === 'parts' ? 10 : 1000}
              step="1"
              data-testid="three-shift-step"
              value={shiftStep}
              onChange={(e) => {
                const n = Number(e.target.value)
                if (
                  Number.isFinite(n) &&
                  n >= 1 &&
                  n <= (shiftUnit === 'parts' ? 10 : 1000) &&
                  (shiftUnit === 'mm' || Number.isInteger(n))
                )
                  setShiftStep(n)
              }}
            />{' '}
            {shiftUnit === 'mm' ? 'mm' : ''}
          </label>
          <p className="text-xs">{t('shiftHelp')}</p>
          <table className="planner-ramp-table">
            <thead>
              <tr>
                <th>{t('ramp')}</th>
                <th>{t('targetSlope')}</th>
                <th>{t('actualLength')}</th>
                <th>{t('currentMax')}</th>
                <th>{t('suggestedMax')}</th>
                <th>{t('affectedRails')}</th>
                <th>{t('applySuggestion')}</th>
              </tr>
            </thead>
            <tbody>
              {suggestion.directions.map((r) => (
                <tr key={r.key} data-testid={`three-suggestion-${r.up ? 'ascent' : 'descent'}`}>
                  <td data-label={t('ramp')}>{t(r.up ? 'ascent' : 'descent')}</td>
                  <td data-label={t('targetSlope')}>
                    <input
                      type="number"
                      min="1"
                      max="100"
                      step="0.1"
                      data-testid={`three-target-${r.up ? 'ascent' : 'descent'}`}
                      aria-label={t(r.up ? 'ascentPercent' : 'descentPercent')}
                      aria-invalid={!validTarget(r.up ? 'ascent' : 'descent')}
                      value={targetSlope[r.up ? 'ascent' : 'descent']}
                      onChange={(e) =>
                        setTargetSlope((previous) => ({ ...previous, [r.up ? 'ascent' : 'descent']: e.target.value }))
                      }
                      style={{ width: '6rem' }}
                    />
                    {!validTarget(r.up ? 'ascent' : 'descent') && <p role="alert">{t('invalidPercent')}</p>}
                  </td>
                  <td data-label={t('actualLength')}>{Math.round(r.lengthMm)} mm</td>
                  <td data-label={t('currentMax')}>{r.currentMaxPercent.toFixed(1)} %</td>
                  <td data-label={t('suggestedMax')}>
                    {r.maxPercent.toFixed(1)} % {r.limited && <span>{t('limited')}</span>}
                  </td>
                  <td data-label={t('affectedRails')}>
                    <span data-testid={`three-affected-${r.up ? 'ascent' : 'descent'}`}>{r.rails.join(', ')}</span>
                    <div className="planner-ramp-shift-controls">
                      {[-1, 1].map((sign, i) => (
                        <Button
                          key={sign}
                          type="button"
                          variant="outline"
                          data-testid={`three-shift-${r.up ? 'ascent' : 'descent'}-${sign < 0 ? 'left' : 'right'}`}
                          title={t(sign < 0 ? 'shiftEarlier' : 'shiftLater')}
                          aria-label={
                            t(sign < 0 ? 'shiftEarlier' : 'shiftLater') + ' · ' + t(r.up ? 'ascent' : 'descent')
                          }
                          disabled={!shifts[r.up ? 'ascent' : 'descent'][i]}
                          onClick={() => onChange(shifts[r.up ? 'ascent' : 'descent'][i])}
                        >
                          {sign < 0 ? '←' : '→'}
                        </Button>
                      ))}
                      <span>
                        {(rampSettings[r.up ? 'ascentShiftMm' : 'descentShiftMm'] || 0) > 0 ? '+' : ''}
                        {Math.round(rampSettings[r.up ? 'ascentShiftMm' : 'descentShiftMm'] || 0)} mm
                      </span>
                    </div>
                  </td>
                  <td data-label={t('applySuggestion')}>
                    <Button
                      type="button"
                      disabled={suggestion.custom || !validTarget(r.up ? 'ascent' : 'descent')}
                      data-testid={`three-apply-${r.up ? 'ascent' : 'descent'}`}
                      onClick={() =>
                        onChange({ ...plan, sceneRamps: { ...rampSettings, [r.key]: suggestion.settings[r.key] } })
                      }
                    >
                      {t('applySuggestion')}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Button
            type="button"
            data-testid="three-suggest-ramps"
            disabled={suggestion.custom || !validTarget('ascent') || !validTarget('descent')}
            onClick={() => onChange({ ...plan, sceneRamps: suggestion.settings })}
          >
            {t('suggestRamps')}
          </Button>
        </details>
      )}
      {!!scene.ramps.length && (
        <details data-testid="three-ramp-gradients">
          <summary>{t('gradients')}</summary>
          <div style={{ maxHeight: 150, overflow: 'auto' }}>
            <table className="planner-ramp-table">
              <thead>
                <tr>
                  <th>{t('ramp')}</th>
                  <th>{t('actualLength')}</th>
                  <th>{t('rise')}</th>
                  <th>{t('meanSlope')}</th>
                  <th>{t('maxSlope')}</th>
                </tr>
              </thead>
              <tbody>
                {scene.ramps.map((r) => (
                  <tr key={r.index} data-testid="three-ramp-row">
                    <td>
                      {t(r.up ? 'ascent' : 'descent')} {r.index + 1}
                    </td>
                    <td>
                      {Math.round(r.lengthMm)} mm {r.clipped && <span title={t('limited')}>⚠ {t('limited')}</span>}
                    </td>
                    <td>{Math.round(r.riseMm)} mm</td>
                    <td>{r.meanPercent === null ? '—' : (r.up ? '' : '−') + r.meanPercent.toFixed(1) + ' %'}</td>
                    <td>{r.maxPercent === null ? '—' : (r.up ? '' : '−') + r.maxPercent.toFixed(1) + ' %'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p>{t('slopeNote')}</p>
          </div>
        </details>
      )}
      {!scene.hasRoom && (
        <p role="status" data-testid="three-no-room">
          {t('noRoom')}
        </p>
      )}
      <p className="text-xs" data-testid="three-model-note">
        {t('note')}
      </p>
      </aside>
      <TrackImageExport className="planner-3d-export" name={`${name || 'Carrera'}-3D`}>
        <svg
          ref={svgRef}
          data-testid="room-3d-canvas"
          data-rail-count={scene.railCount}
          data-yaw={camera.yaw}
          data-pitch={camera.pitch}
          viewBox={box.join(' ')}
          className="planner-3d-canvas"
          tabIndex="0"
          role="img"
          aria-label={t('title')}
          onContextMenu={(e) => e.preventDefault()}
          onPointerDown={(e) => {
            if (![0, 1, 2].includes(e.button)) return
            e.preventDefault()
            drag.current = {
              x: e.clientX,
              y: e.clientY,
              camera,
              pan: e.shiftKey || e.button !== 0,
              box,
              rail: e.target.getAttribute('data-3d-rail'),
            }
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onPointerMove={(e) => {
            const d = drag.current
            if (!d) return
            const dx = e.clientX - d.x,
              dy = e.clientY - d.y
            if (Math.abs(dx) + Math.abs(dy) > 4) d.moved = true
            if (!d.moved) return
            if (d.pan)
              setCamera({
                ...d.camera,
                pan: {
                  x: d.camera.pan.x - (dx * d.box[2]) / viewport.width,
                  y: d.camera.pan.y - (dy * d.box[3]) / viewport.height,
                },
              })
            else
              setCamera({
                ...d.camera,
                yaw: ((d.camera.yaw + dx * 0.4 + 540) % 360) - 180,
                pitch: clamp(d.camera.pitch - dy * 0.3, 0, 90),
              })
          }}
          onPointerUp={(e) => {
            if (drag.current && !drag.current.moved) {
              const rail = drag.current.rail
              if (!printMode && rail !== null && rail !== '') chooseRail(Number(rail))
            }
            drag.current = null
          }}
          onPointerCancel={() => {
            drag.current = null
          }}
          onKeyDown={(e) => {
            if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', '+', '-', '0'].includes(e.key)) {
              e.preventDefault()
              if (e.key === '0') reset()
              else
                setCamera((c) => ({
                  ...c,
                  yaw: ((c.yaw + (e.key === 'ArrowRight' ? 5 : e.key === 'ArrowLeft' ? -5 : 0) + 540) % 360) - 180,
                  pitch: clamp(c.pitch + (e.key === 'ArrowUp' ? 5 : e.key === 'ArrowDown' ? -5 : 0), 0, 90),
                  zoom: clamp(c.zoom * (e.key === '+' ? 1.2 : e.key === '-' ? 1 / 1.2 : 1), 0.3, 8),
                }))
            }
          }}
        >
          <title>{t('title')}</title>
          <desc>{t('note')}</desc>
          {projected.items.map((item, i) =>
            item.render === 'face' ? (
              <path
                key={item.id}
                data-3d-kind={item.kind}
                data-3d-rail={item.rail}
                data-height-selected={!printMode && item.rail === heightRail ? 'true' : undefined}
                d={path(item.points) + 'Z'}
                fill={shade(item.color, item)}
                fillOpacity={item.kind === 'wall' ? 0.55 : 1}
                stroke={
                  item.mesh ? shade(item.color, item) : item.kind === 'wall' ? '#9aaabd' : item.kind === 'floor' ? '#d2cabe' : '#1e293b'
                }
                vectorEffect={item.mesh ? 'non-scaling-stroke' : undefined}
                strokeLinejoin={item.mesh ? 'round' : undefined}
                strokeWidth={item.mesh ? 0.8 : item.kind === 'wall' ? 5 : item.kind === 'floor' ? 2 : 1}
              />
            ) : item.render === 'line' ? (
              <path
                key={item.id}
                data-3d-kind={item.kind}
                d={path(item.points)}
                fill="none"
                stroke={item.color}
                strokeWidth={item.width}
                strokeDasharray={item.dash}
                pointerEvents="none"
              />
            ) : item.render === 'art' ? (
              art(item)
            ) : (
              <text
                key={`label-${i}`}
                x={item.point.x}
                y={item.point.y}
                fill="#334155"
                fontSize="90"
                fontWeight="600"
                textAnchor="middle"
                paintOrder="stroke"
                stroke="#fff"
                strokeWidth="12"
              >
                {item.text}
              </text>
            ),
          )}
        </svg>
      </TrackImageExport>
    </section>
  )
}
