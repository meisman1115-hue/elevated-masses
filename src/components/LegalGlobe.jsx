import { useEffect, useRef, useState } from 'react'
import { geoContains, geoGraticule, geoOrthographic, geoPath } from 'd3-geo'
import { STATUS } from '../lib/cannabisLaws.js'
import { Minus, Pause, Play, Plus, RotateCcw } from 'lucide-react'

// Home view looks across North America (lng -95, lat 28). It is applied once,
// and again only when the user presses Reset. Hover, selection, and React
// re-renders never write it — a camera effect tied to hover state is one way
// the old globe appeared to jump back to the eastern US.
const HOME_ROTATE = [95, -28, 0]
const MIN_ZOOM = 1
const MAX_ZOOM = 5.5
const AUTO_DEG_PER_SEC = 7
const RESUME_DELAY_MS = 2400

// Fraction of the shorter canvas edge used as the globe radius at zoom 1.
// Atmosphere is drawn a little outside this, so keep it under 0.5.
const RADIUS_RATIO = 0.4

const LEGAL_FILL = 'rgba(139, 255, 60, 0.60)'
const LEGAL_FILL_HOT = 'rgba(139, 255, 60, 0.96)'
const ILLEGAL_FILL = 'rgba(239, 68, 68, 0.56)'
const ILLEGAL_FILL_HOT = 'rgba(252, 129, 129, 0.96)'
const LEGAL_STROKE = '#8BFF3C'
const ILLEGAL_STROKE = '#ef4444'

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function shortestTarget(from, to) {
  const delta = ((to - from + 540) % 360) - 180
  return from + delta
}

// Douglas–Peucker in degrees. US states stay full resolution so their borders
// (and hit testing) stay exact; Canada’s fjords and world coastlines are far
// denser than a globe can show and dominated frame time when left raw.
function simplifyRing(ring, tolerance) {
  if (!ring || ring.length < 8) return ring
  let minLon = Infinity
  let maxLon = -Infinity
  for (let i = 0; i < ring.length; i++) {
    const lon = ring[i][0]
    if (lon < minLon) minLon = lon
    if (lon > maxLon) maxLon = lon
  }
  // Leave antimeridian rings alone — simplifying them in lon/lat shears them.
  if (maxLon - minLon > 180) return ring

  const sq = tolerance * tolerance
  const keep = new Uint8Array(ring.length)
  keep[0] = 1
  keep[ring.length - 1] = 1
  const stack = [[0, ring.length - 1]]
  while (stack.length) {
    const [start, end] = stack.pop()
    const a = ring[start]
    const b = ring[end]
    const dx = b[0] - a[0]
    const dy = b[1] - a[1]
    const len = dx * dx + dy * dy || 1
    let maxDist = 0
    let index = -1
    for (let i = start + 1; i < end; i++) {
      const px = ring[i][0] - a[0]
      const py = ring[i][1] - a[1]
      const t = (px * dx + py * dy) / len
      const cx = a[0] + t * dx
      const cy = a[1] + t * dy
      const dist = (ring[i][0] - cx) ** 2 + (ring[i][1] - cy) ** 2
      if (dist > maxDist) {
        maxDist = dist
        index = i
      }
    }
    if (index > 0 && maxDist > sq) {
      keep[index] = 1
      stack.push([start, index], [index, end])
    }
  }

  const out = []
  for (let i = 0; i < ring.length; i++) if (keep[i]) out.push(ring[i])
  if (out.length >= 4 && (out[0][0] !== out[out.length - 1][0] || out[0][1] !== out[out.length - 1][1])) {
    out.push(out[0])
  }
  return out.length >= 4 ? out : ring
}

function simplifyGeometry(geometry, tolerance) {
  if (!tolerance) return geometry
  const mapRings = (rings) => rings.map((ring) => simplifyRing(ring, tolerance)).filter((ring) => ring && ring.length >= 4)
  if (geometry.type === 'Polygon') {
    return { ...geometry, coordinates: mapRings(geometry.coordinates) }
  }
  if (geometry.type === 'MultiPolygon') {
    return {
      ...geometry,
      coordinates: geometry.coordinates.map(mapRings).filter((rings) => rings.length > 0 && rings[0].length >= 4),
    }
  }
  return geometry
}

function toleranceFor(feature) {
  if (feature.properties.kind === 'us-state') return 0
  if (feature.properties.kind === 'ca-province') return 0.16
  return 0.08
}

function bboxOf(geometry) {
  let minLon = Infinity
  let maxLon = -Infinity
  let minLat = Infinity
  let maxLat = -Infinity
  const walk = (coords) => {
    if (typeof coords[0] === 'number') {
      const lon = coords[0]
      const lat = coords[1]
      if (lon < minLon) minLon = lon
      if (lon > maxLon) maxLon = lon
      if (lat < minLat) minLat = lat
      if (lat > maxLat) maxLat = lat
      return
    }
    for (let i = 0; i < coords.length; i++) walk(coords[i])
  }
  walk(geometry.coordinates)
  return { minLon, maxLon, minLat, maxLat, crosses: maxLon - minLon > 180 }
}

function angularDistance(lon1, lat1, lon2, lat2) {
  const r = Math.PI / 180
  const p1 = lat1 * r
  const p2 = lat2 * r
  const dLat = (lat2 - lat1) * r
  let dLon = (lon2 - lon1) * r
  dLon = Math.atan2(Math.sin(dLon), Math.cos(dLon))
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dLon / 2) ** 2
  return 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)))
}

// Features clearly on the back of the sphere are skipped. The threshold is
// past the limb so a country half in view is never dropped.
function onFront(bbox, centerLon, centerLat) {
  if (bbox.crosses) return true
  if (bbox.maxLon - bbox.minLon > 50 || bbox.maxLat - bbox.minLat > 50) return true
  const corners = [
    [bbox.minLon, bbox.minLat],
    [bbox.minLon, bbox.maxLat],
    [bbox.maxLon, bbox.minLat],
    [bbox.maxLon, bbox.maxLat],
  ]
  for (let i = 0; i < corners.length; i++) {
    if (angularDistance(corners[i][0], corners[i][1], centerLon, centerLat) < 1.85) return true
  }
  return false
}

function bboxContains(bbox, lon, lat) {
  if (lat < bbox.minLat || lat > bbox.maxLat) return false
  if (bbox.crosses) return true
  return lon >= bbox.minLon && lon <= bbox.maxLon
}

function prepareFeatures(features) {
  const prepared = []
  for (const feature of features) {
    const geometry = simplifyGeometry(feature.geometry, toleranceFor(feature))
    if (!geometry || (geometry.type === 'Polygon' && geometry.coordinates.length === 0)) continue
    if (geometry.type === 'MultiPolygon' && geometry.coordinates.length === 0) continue
    const legal = feature.properties.status === STATUS.LEGAL
    prepared.push({
      ...feature,
      geometry,
      bbox: bboxOf(geometry),
      fill: legal ? LEGAL_FILL : ILLEGAL_FILL,
      fillHot: legal ? LEGAL_FILL_HOT : ILLEGAL_FILL_HOT,
      stroke: legal ? LEGAL_STROKE : ILLEGAL_STROKE,
      legal,
    })
  }

  // Last line of defense. A ring that survives sanitizing and still makes
  // d3-geo emit a hemisphere-sized polygon is dropped instead of painted,
  // so it cannot sit on top of the globe and steal every hit. Real
  // countries top out around 12% of the disc (measured); artifacts are ~100%.
  const probe = geoOrthographic().translate([120, 120]).scale(80).rotate(HOME_ROTATE).clipAngle(90).precision(0.6)
  const probePath = geoPath(probe)
  const disc = Math.PI * 80 * 80
  const safe = prepared.filter((feature) => {
    const ratio = probePath.area(feature) / disc
    if (ratio > 0.45) {
      console.error(
        `Legal globe: dropping ${feature.properties.name} — its projected area is ${(ratio * 100).toFixed(0)}% of the disc, which is a degenerate clip artifact.`,
      )
      return false
    }
    return true
  })

  if (import.meta.env.DEV) {
    const virginia = safe.find((feature) => feature.properties.kind === 'us-state' && feature.properties.name === 'Virginia')
    if (virginia && geoContains(virginia, [-119.7, 36.8])) {
      console.error('Legal globe: Virginia geometry contains California. Degenerate-ring filtering failed.')
    }
  }

  return safe
}

function makeStars(width, height) {
  let seed = 0x51f15e
  const rand = () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const count = Math.round(clamp((width * height) / 11000, 40, 110))
  const stars = []
  for (let i = 0; i < count; i++) {
    stars.push({
      x: rand() * width,
      y: rand() * height,
      r: rand() * 1.15 + 0.25,
      a: rand() * 0.45 + 0.2,
    })
  }
  return stars
}

export default function LegalGlobe({ polygons, onSelect }) {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)
  const tipRef = useRef(null)
  const tipNameRef = useRef(null)
  const tipStatusRef = useRef(null)
  const tipSwatchRef = useRef(null)
  const liveRef = useRef(null)
  const onSelectRef = useRef(onSelect)
  const apiRef = useRef(null)
  onSelectRef.current = onSelect

  const [size, setSize] = useState({ width: 0, height: 0 })
  const [autoRotate, setAutoRotate] = useState(() => !prefersReducedMotion())
  const autoRotateRef = useRef(autoRotate)
  autoRotateRef.current = autoRotate

  // Rotation and zoom live here, not in React state. A re-render (opening the
  // law popup, toggling the button) must not rebuild the camera or the polygons.
  const viewRef = useRef({
    rotate: [...HOME_ROTATE],
    zoom: 1,
    vx: 0,
    vy: 0,
  })

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => {
      if (mq.matches) setAutoRotate(false)
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    const el = wrapRef.current
    if (!el) return undefined
    const apply = () => {
      const width = el.clientWidth
      if (!width) return
      const height = Math.round(Math.max(420, Math.min(width * 0.72, window.innerHeight * 0.72)))
      setSize((prev) => (prev.width === width && prev.height === height ? prev : { width, height }))
    }
    apply()
    const observer = new ResizeObserver(apply)
    observer.observe(el)
    window.addEventListener('resize', apply)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', apply)
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap || size.width < 10 || !polygons.length) return undefined

    const ctx = canvas.getContext('2d')
    const features = prepareFeatures(polygons)
    const graticule = geoGraticule().step([15, 15])()
    const projection = geoOrthographic().clipAngle(90).precision(0.7)
    const path = geoPath(projection, ctx)
    const stars = makeStars(size.width, size.height)
    const view = viewRef.current

    const pointerInsideRef = { current: false }
    const draggingRef = { current: false }
    const dirtyRef = { current: true }
    const hoverRef = { current: null }
    const cursorRef = { current: null }
    const animRef = { current: null }
    const resumeAtRef = { current: 0 }
    const pointers = new Map()

    let raf = 0
    let lastTime = performance.now()
    let moved = 0
    let suppressClick = false
    let lastX = 0
    let lastY = 0
    let lastMoveAt = 0
    let pinchDist = 0

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(size.width * dpr)
    canvas.height = Math.round(size.height * dpr)
    canvas.style.width = `${size.width}px`
    canvas.style.height = `${size.height}px`

    function radius() {
      return Math.min(size.width, size.height) * RADIUS_RATIO * view.zoom
    }

    function applyProjection() {
      projection.translate([size.width / 2, size.height / 2]).scale(radius()).rotate(view.rotate)
    }

    function publishView() {
      const lng = ((-view.rotate[0] + 180) % 360 + 360) % 360 - 180
      canvas.dataset.lng = lng.toFixed(2)
      canvas.dataset.lat = (-view.rotate[1]).toFixed(2)
      canvas.dataset.zoom = view.zoom.toFixed(3)
      canvas.dataset.radius = radius().toFixed(2)
    }

    function hideTip() {
      hoverRef.current = null
      canvas.dataset.region = ''
      if (!draggingRef.current) canvas.style.cursor = 'grab'
      if (tipRef.current) tipRef.current.style.display = 'none'
      if (liveRef.current) liveRef.current.textContent = ''
    }

    function showTip(feature, x, y) {
      hoverRef.current = feature
      canvas.dataset.region = feature.properties.name
      if (!draggingRef.current) canvas.style.cursor = 'pointer'
      const tip = tipRef.current
      if (!tip) return
      tipNameRef.current.textContent = feature.properties.name
      tipStatusRef.current.textContent = feature.legal ? 'Legal to grow at home' : 'Not legal'
      tipStatusRef.current.style.color = feature.legal ? LEGAL_STROKE : '#f87171'
      tipSwatchRef.current.style.background = feature.legal ? LEGAL_STROKE : ILLEGAL_STROKE
      tip.style.display = 'block'
      const width = tip.offsetWidth
      const height = tip.offsetHeight
      const left = clamp(x, width / 2 + 8, size.width - width / 2 - 8)
      const above = y > height + 28
      tip.style.left = `${left}px`
      tip.style.top = `${y}px`
      tip.style.transform = above ? 'translate(-50%, calc(-100% - 14px))' : 'translate(-50%, 16px)'
      if (liveRef.current && !draggingRef.current) {
        liveRef.current.textContent = `${feature.properties.name}, ${feature.legal ? 'legal to grow at home' : 'not legal'}`
      }
    }

    function hitTest(x, y) {
      const cx = size.width / 2
      const cy = size.height / 2
      const r = radius()
      if ((x - cx) ** 2 + (y - cy) ** 2 > r * r) return null
      applyProjection()
      const coord = projection.invert([x, y])
      if (!coord || !Number.isFinite(coord[0]) || !Number.isFinite(coord[1])) return null
      const [lon, lat] = coord
      for (let i = features.length - 1; i >= 0; i--) {
        const feature = features[i]
        if (!bboxContains(feature.bbox, lon, lat)) continue
        if (geoContains(feature, coord)) return feature
      }
      return null
    }

    function updateHover(x, y) {
      const hit = hitTest(x, y)
      const prev = hoverRef.current
      if (hit === prev) {
        if (hit) showTip(hit, x, y)
        return
      }
      if (!hit) hideTip()
      else showTip(hit, x, y)
      dirtyRef.current = true
      kick()
    }

    function draw() {
      applyProjection()
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, size.width, size.height)

      const bg = ctx.createRadialGradient(size.width * 0.5, size.height * 0.42, 0, size.width * 0.5, size.height * 0.5, size.width * 0.65)
      bg.addColorStop(0, '#1c1033')
      bg.addColorStop(0.55, '#100818')
      bg.addColorStop(1, '#07060d')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, size.width, size.height)

      for (let i = 0; i < stars.length; i++) {
        const star = stars[i]
        ctx.beginPath()
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255,255,255,${star.a})`
        ctx.fill()
      }

      const cx = size.width / 2
      const cy = size.height / 2
      const r = radius()

      const glow = ctx.createRadialGradient(cx, cy, r * 0.92, cx, cy, r * 1.22)
      glow.addColorStop(0, 'rgba(139, 255, 60, 0.16)')
      glow.addColorStop(0.45, 'rgba(139, 255, 60, 0.07)')
      glow.addColorStop(1, 'rgba(139, 255, 60, 0)')
      ctx.beginPath()
      ctx.arc(cx, cy, r * 1.22, 0, Math.PI * 2)
      ctx.fillStyle = glow
      ctx.fill()

      const ocean = ctx.createRadialGradient(cx - r * 0.32, cy - r * 0.38, r * 0.15, cx, cy, r)
      ocean.addColorStop(0, '#8b4fd0')
      ocean.addColorStop(0.42, '#5b21b0')
      ocean.addColorStop(1, '#2a0a4e')
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, Math.PI * 2)
      ctx.fillStyle = ocean
      ctx.fill()

      const spec = ctx.createRadialGradient(cx - r * 0.38, cy - r * 0.42, r * 0.02, cx - r * 0.1, cy - r * 0.16, r * 0.75)
      spec.addColorStop(0, 'rgba(255,255,255,0.22)')
      spec.addColorStop(0.35, 'rgba(255,255,255,0.05)')
      spec.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, Math.PI * 2)
      ctx.fillStyle = spec
      ctx.fill()

      ctx.lineJoin = 'round'
      ctx.lineCap = 'round'
      const centerLon = -view.rotate[0]
      const centerLat = -view.rotate[1]
      const hovered = hoverRef.current

      for (let i = 0; i < features.length; i++) {
        const feature = features[i]
        if (feature === hovered) continue
        if (!onFront(feature.bbox, centerLon, centerLat)) continue
        ctx.beginPath()
        path(feature)
        ctx.fillStyle = feature.fill
        ctx.fill('evenodd')
        ctx.strokeStyle = feature.stroke
        ctx.lineWidth = 0.7
        ctx.stroke()
      }

      ctx.beginPath()
      path(graticule)
      ctx.strokeStyle = 'rgba(255,255,255,0.16)'
      ctx.lineWidth = 0.6
      ctx.stroke()

      ctx.save()
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, Math.PI * 2)
      ctx.clip()
      const limb = ctx.createRadialGradient(cx, cy, r * 0.62, cx, cy, r)
      limb.addColorStop(0, 'rgba(0,0,0,0)')
      limb.addColorStop(1, 'rgba(0,0,0,0.42)')
      ctx.fillStyle = limb
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2)
      ctx.restore()

      if (hovered) {
        ctx.beginPath()
        path(hovered)
        ctx.fillStyle = hovered.fillHot
        ctx.fill('evenodd')
        ctx.strokeStyle = '#ffffff'
        ctx.lineWidth = 1.6
        ctx.stroke()
      }

      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, Math.PI * 2)
      ctx.strokeStyle = 'rgba(139, 255, 60, 0.55)'
      ctx.lineWidth = 1.4
      ctx.stroke()

      publishView()
    }

    function normalizeRotate() {
      const lambda = view.rotate[0]
      if (lambda > 180 || lambda < -180) {
        view.rotate[0] = ((lambda + 180) % 360 + 360) % 360 - 180
      }
      view.rotate[1] = clamp(view.rotate[1], -80, 80)
    }

    function applyDrag(dx, dy) {
      const degPerPx = 180 / (Math.PI * radius())
      view.rotate[0] += dx * degPerPx
      view.rotate[1] -= dy * degPerPx
      normalizeRotate()
    }

    function shouldTick() {
      if (draggingRef.current || animRef.current) return true
      if (view.vx || view.vy) return true
      if (autoRotateRef.current && !pointerInsideRef.current) return true
      return false
    }

    function kick() {
      if (!raf) raf = requestAnimationFrame(frame)
    }

    function frame(now) {
      raf = 0
      const dt = Math.min(34, now - lastTime)
      lastTime = now
      let moving = false

      const anim = animRef.current
      if (anim) {
        const t = clamp((now - anim.start) / anim.dur, 0, 1)
        const e = 1 - (1 - t) ** 3
        view.rotate[0] = anim.fromRot[0] + (anim.toLambda - anim.fromRot[0]) * e
        view.rotate[1] = anim.fromRot[1] + (HOME_ROTATE[1] - anim.fromRot[1]) * e
        view.rotate[2] = 0
        view.zoom = anim.fromZoom + (1 - anim.fromZoom) * e
        moving = true
        if (t >= 1) {
          view.rotate = [...HOME_ROTATE]
          view.zoom = 1
          view.vx = 0
          view.vy = 0
          animRef.current = null
        }
      } else if (!draggingRef.current && (view.vx || view.vy)) {
        const decay = Math.exp(-dt / 280)
        view.vx *= decay
        view.vy *= decay
        const dx = view.vx * dt
        const dy = view.vy * dt
        if (Math.hypot(view.vx, view.vy) < 0.012) {
          view.vx = 0
          view.vy = 0
        } else {
          applyDrag(dx, dy)
          moving = true
        }
      } else if (
        autoRotateRef.current &&
        !pointerInsideRef.current &&
        !draggingRef.current &&
        now >= resumeAtRef.current
      ) {
        view.rotate[0] -= (AUTO_DEG_PER_SEC * dt) / 1000
        normalizeRotate()
        moving = true
      }

      if (moving && pointerInsideRef.current && !draggingRef.current && cursorRef.current) {
        const hit = hitTest(cursorRef.current.x, cursorRef.current.y)
        if (hit !== hoverRef.current) {
          if (hit) showTip(hit, cursorRef.current.x, cursorRef.current.y)
          else hideTip()
        }
      }

      if (moving || dirtyRef.current) {
        dirtyRef.current = false
        draw()
      }

      if (shouldTick()) kick()
    }

    function zoomBy(factor, anchor) {
      animRef.current = null
      view.vx = 0
      view.vy = 0
      view.zoom = clamp(view.zoom * factor, MIN_ZOOM, MAX_ZOOM)
      resumeAtRef.current = performance.now() + RESUME_DELAY_MS
      dirtyRef.current = true
      if (anchor && pointerInsideRef.current) updateHover(anchor.x, anchor.y)
      kick()
    }

    function resetView() {
      const now = performance.now()
      animRef.current = {
        start: now,
        dur: 700,
        fromRot: [...view.rotate],
        toLambda: shortestTarget(view.rotate[0], HOME_ROTATE[0]),
        fromZoom: view.zoom,
      }
      view.vx = 0
      view.vy = 0
      resumeAtRef.current = now + RESUME_DELAY_MS
      kick()
    }

    apiRef.current = { zoomBy, resetView }

    function bumpResume() {
      resumeAtRef.current = performance.now() + RESUME_DELAY_MS
    }

    function onPointerDown(event) {
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
      canvas.setPointerCapture(event.pointerId)
      pointerInsideRef.current = true
      animRef.current = null
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()]
        pinchDist = Math.hypot(a.x - b.x, a.y - b.y)
        suppressClick = true
        draggingRef.current = false
        view.vx = 0
        view.vy = 0
        return
      }
      draggingRef.current = true
      moved = 0
      suppressClick = false
      lastX = event.offsetX
      lastY = event.offsetY
      lastMoveAt = performance.now()
      view.vx = 0
      view.vy = 0
      canvas.style.cursor = 'grabbing'
      kick()
    }

    function onPointerMove(event) {
      const inside = event.offsetX >= 0 && event.offsetY >= 0 && event.offsetX <= size.width && event.offsetY <= size.height
      pointerInsideRef.current = inside || pointers.has(event.pointerId)
      if (pointers.has(event.pointerId)) {
        pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
      }

      if (pointers.size >= 2) {
        const [a, b] = [...pointers.values()]
        const dist = Math.hypot(a.x - b.x, a.y - b.y)
        if (pinchDist > 0) zoomBy(dist / pinchDist)
        pinchDist = dist
        return
      }

      if (draggingRef.current && pointers.has(event.pointerId)) {
        const dx = event.offsetX - lastX
        const dy = event.offsetY - lastY
        moved += Math.hypot(dx, dy)
        if (moved > 4) {
          suppressClick = true
          hideTip()
          dirtyRef.current = true
        }
        const now = performance.now()
        const elapsed = now - lastMoveAt
        // A pause before release cancels the flick. Otherwise the last fast
        // sample would keep coasting even after the pointer had already stopped.
        if (elapsed <= 0 || elapsed >= 80 || Math.hypot(dx, dy) < 0.4) {
          view.vx = 0
          view.vy = 0
        } else {
          view.vx = dx / elapsed
          view.vy = dy / elapsed
          const speed = Math.hypot(view.vx, view.vy)
          const maxSpeed = 0.9
          if (speed > maxSpeed) {
            view.vx = (view.vx / speed) * maxSpeed
            view.vy = (view.vy / speed) * maxSpeed
          }
        }
        lastX = event.offsetX
        lastY = event.offsetY
        lastMoveAt = now
        applyDrag(dx, dy)
        dirtyRef.current = true
        kick()
        return
      }

      if (inside) {
        cursorRef.current = { x: event.offsetX, y: event.offsetY }
        updateHover(event.offsetX, event.offsetY)
      }
    }

    function endPointer(event) {
      pointers.delete(event.pointerId)
      if (pointers.size > 0) return
      const wasDragging = draggingRef.current
      draggingRef.current = false
      pinchDist = 0
      const rect = canvas.getBoundingClientRect()
      const inside = event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom
      pointerInsideRef.current = inside
      canvas.style.cursor = 'grab'
      if (!wasDragging) return
      if (!suppressClick) {
        view.vx = 0
        view.vy = 0
      }
      if (inside) updateHover(event.clientX - rect.left, event.clientY - rect.top)
      else {
        hideTip()
        bumpResume()
        dirtyRef.current = true
      }
      kick()
    }

    function onClick(event) {
      if (suppressClick) {
        suppressClick = false
        return
      }
      const hit = hitTest(event.offsetX, event.offsetY)
      if (hit) onSelectRef.current(hit)
    }

    function onWheel(event) {
      event.preventDefault()
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? canvas.clientHeight : 1
      const dy = clamp(event.deltaY * unit, -90, 90)
      if (!dy) return
      const rect = canvas.getBoundingClientRect()
      zoomBy(Math.exp(-dy * 0.0018), { x: event.clientX - rect.left, y: event.clientY - rect.top })
    }

    function onLeave() {
      if (draggingRef.current || pointers.size > 0) return
      pointerInsideRef.current = false
      hideTip()
      dirtyRef.current = true
      bumpResume()
      kick()
    }

    function onEnter() {
      // Stop auto-rotate before the next frame. A stationary cursor must not
      // have the globe keep turning underneath it.
      pointerInsideRef.current = true
      kick()
    }

    canvas.addEventListener('pointerdown', onPointerDown)
    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerup', endPointer)
    canvas.addEventListener('pointercancel', endPointer)
    canvas.addEventListener('click', onClick)
    canvas.addEventListener('pointerleave', onLeave)
    canvas.addEventListener('pointerenter', onEnter)
    wrap.addEventListener('wheel', onWheel, { passive: false })

    draw()
    dirtyRef.current = false
    if (shouldTick()) kick()

    return () => {
      if (raf) cancelAnimationFrame(raf)
      apiRef.current = null
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerup', endPointer)
      canvas.removeEventListener('pointercancel', endPointer)
      canvas.removeEventListener('click', onClick)
      canvas.removeEventListener('pointerleave', onLeave)
      canvas.removeEventListener('pointerenter', onEnter)
      wrap.removeEventListener('wheel', onWheel)
    }
  }, [polygons, size.width, size.height])

  const api = () => apiRef.current

  return (
    <div
      ref={wrapRef}
      className="relative mt-6 w-full select-none overflow-hidden rounded-3xl border border-white/10 bg-[#07060d]"
    >
      {size.width > 0 && (
        <canvas
          ref={canvasRef}
          data-testid="legal-globe"
          aria-label="3D globe of where home cannabis cultivation is legal. Drag to rotate, scroll or pinch to zoom, and click a region for details."
          className="block touch-none"
          style={{ cursor: 'grab' }}
        />
      )}

      <div
        ref={tipRef}
        style={{ display: 'none' }}
        className="pointer-events-none absolute z-30 rounded-xl border border-white/15 bg-[#10131A]/95 px-3 py-2 shadow-lg backdrop-blur-sm"
      >
        <div className="flex items-center gap-2">
          <span ref={tipSwatchRef} className="h-2.5 w-2.5 shrink-0 rounded-full" />
          <span ref={tipNameRef} className="whitespace-nowrap text-sm font-semibold text-fg" />
        </div>
        <div ref={tipStatusRef} className="mt-0.5 pl-4 text-[11px] text-muted" />
      </div>

      <div className="absolute right-3 top-3 z-20 flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={() => setAutoRotate((value) => !value)}
          className="btn-ghost !px-3 !py-2 text-xs"
          aria-pressed={autoRotate}
          aria-label={autoRotate ? 'Pause rotation' : 'Resume rotation'}
        >
          {autoRotate ? <Pause size={14} /> : <Play size={14} />}
          <span className="hidden sm:inline">{autoRotate ? 'Pause' : 'Resume'}</span>
        </button>
        <button
          type="button"
          onClick={() => api()?.zoomBy(1 / 1.35)}
          className="btn-ghost !px-3 !py-2 text-xs"
          aria-label="Zoom out"
        >
          <Minus size={14} />
        </button>
        <button
          type="button"
          onClick={() => api()?.zoomBy(1.35)}
          className="btn-ghost !px-3 !py-2 text-xs"
          aria-label="Zoom in"
        >
          <Plus size={14} />
        </button>
        <button
          type="button"
          onClick={() => api()?.resetView()}
          className="btn-ghost !px-3 !py-2 text-xs"
          aria-label="Reset view"
        >
          <RotateCcw size={14} />
          <span className="hidden sm:inline">Reset</span>
        </button>
      </div>

      <div ref={liveRef} className="sr-only" role="status" aria-live="polite" />
    </div>
  )
}
