import { useRef } from 'react'
import { useWords } from './studio'
export default function PanelGrip({ title, position, move, hide }) {
  const origin = useRef(null),
    w = useWords()
  return (
    <div className="panel-grip">
      <button
        type="button"
        className="move-panel"
        title={w('Ziehen zum Verschieben', 'Drag to move', 'Glisser pour déplacer')}
        onPointerDown={(e) => {
          if (e.button !== 0) return
          const rect = e.currentTarget.closest('aside').getBoundingClientRect()
          origin.current = { x: e.clientX - rect.x, y: e.clientY - rect.y, width: rect.width }
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          const start = origin.current
          if (!start || !(e.buttons & 1)) return
          move({
            x: Math.max(0, Math.min(innerWidth - start.width, e.clientX - start.x)),
            y: Math.max(0, Math.min(innerHeight - 155, e.clientY - start.y)),
          })
        }}
        onLostPointerCapture={() => (origin.current = null)}
        onDoubleClick={() => move(null)}
      >
        ⠿ {title}
      </button>
      {position && (
        <button type="button" title={w('Andocken', 'Dock', 'Ancrer')} onClick={() => move(null)}>
          ↩
        </button>
      )}
      <button type="button" title={w('Ausblenden', 'Hide', 'Masquer')} onClick={hide}>
        −
      </button>
    </div>
  )
}
