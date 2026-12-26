// Fit the complete footprint to the actual drawing area, including its aspect
// ratio. UI panels may resize independently; they must never crop the plan.
export function trackViewport(bounds, viewport, zoom = 1, pan = { x: 0, y: 0 }) {
  const aspect = Math.max(1, viewport.width) / Math.max(1, viewport.height)
  let width = Math.max(600, bounds.width + 200)
  let height = Math.max(400, bounds.depth + 200)
  if (width / height < aspect) width = height * aspect
  else height = width / aspect
  width /= zoom
  height /= zoom
  return [
    bounds.x + bounds.width / 2 - width / 2 + pan.x,
    bounds.y + bounds.depth / 2 - height / 2 + pan.y,
    width,
    height,
  ]
}

// Keep an insertion visible without changing scale or moving a comfortable view.
export function followInsertion(box, target, pan) {
  if (!target) return pan
  function shift(start, size, position, span) {
    const margin = size * 0.12
    if (span > size - 2 * margin) return position + span / 2 - start - size / 2
    return Math.min(0, position - start - margin) + Math.max(0, position + span - start - size + margin)
  }
  return {
    x: pan.x + shift(box[0], box[2], target.x, target.width),
    y: pan.y + shift(box[1], box[3], target.y, target.depth),
  }
}

export function zoomAtPointer(camera, box, fractionX, fractionY, zoom) {
  const scale = 1 - camera.zoom / zoom
  return {
    ...camera, zoom,
    pan: {
      x: camera.pan.x + (fractionX - 0.5) * box[2] * scale,
      y: camera.pan.y + (fractionY - 0.5) * box[3] * scale,
    },
  }
}
