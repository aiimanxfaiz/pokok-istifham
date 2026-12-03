import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Volume2 } from 'lucide-react'
import { NODES, WORLD, getChildren } from '../data/istifhamData'

// Setengah saiz kad (lebar/tinggi) dalam px, ikut jenis nod.
// root = bulatan 11rem; branch/sub 11rem lebar; leaf 9.5rem lebar.
const CARD_HALF = {
  root: 88,
  branch: 88,
  subbranch: 88,
  leaf: 76,
}

// Jarak dari pusat kad ke tepi kotak sepanjang arah (ux,uy) — ray-box intersection.
function edgeDistance(node, ux, uy) {
  const half = CARD_HALF[node.type] ?? 88
  const tx = ux !== 0 ? half / Math.abs(ux) : Infinity
  const ty = uy !== 0 ? half / Math.abs(uy) : Infinity
  return Math.min(tx, ty)
}

function bezierPath(parent, child) {
  const dx = child.x - parent.x
  const dy = child.y - parent.y
  const len = Math.hypot(dx, dy) || 1
  const ux = dx / len
  const uy = dy / len

  // Trim hujung supaya garisan berhenti DI LUAR kad (bukan di dalam).
  // Kira jarak ke tepi kad ikut arah garisan + buffer kecil.
  const BUFFER = 10
  const maxGap = len * 0.45 // jangan lebih separuh jarak (dahan pendek)
  const startGap = Math.min(edgeDistance(parent, ux, uy) + BUFFER, maxGap)
  const endGap = Math.min(edgeDistance(child, -ux, -uy) + BUFFER, maxGap)

  const sx = parent.x + ux * startGap
  const sy = parent.y + uy * startGap
  const ex = child.x - ux * endGap
  const ey = child.y - uy * endGap
  const cdx = ex - sx
  const cdy = ey - sy
  const cx1 = sx + cdx * 0.45
  const cy1 = sy + cdy * 0.05
  const cx2 = sx + cdx * 0.55
  const cy2 = ey - cdy * 0.05
  return `M ${sx} ${sy} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${ex} ${ey}`
}

function branchStyle(node) {
  if (node.level === 1) return { stroke: '#1B4332', width: 5 }
  if (node.level === 2 && node.type === 'subbranch') return { stroke: '#2D6A4F', width: 3.5 }
  return { stroke: '#D4A373', width: 2.5 }
}

const MIN_SCALE = 0.35
const MAX_SCALE = 1.8
const DRAG_THRESHOLD = 6

export function MindMapCanvas({
  expanded,
  onNodeClick,
  onSpeakWord,
  speakingId,
  viewRef,
  onViewChange,
  activeLeafId,
  onFollow,
}) {
  const vpRef = useRef(null)
  const dragRef = useRef(null)
  const pinchRef = useRef(null)
  const movedRef = useRef(false)
  const [view, setView] = useState({ scale: 1, x: 0, y: 0 })
  const viewRefState = useRef(view)
  const rafRef = useRef(0)

  // "Latest ref" supaya callback stabil & tak re-run effect bila App re-render.
  const onViewChangeRef = useRef(onViewChange)
  useEffect(() => {
    onViewChangeRef.current = onViewChange
  }, [onViewChange])

  const setViewState = useCallback((nv, smooth = false) => {
    viewRefState.current = nv
    const world = vpRef.current?.querySelector('.mm-world')
    if (world) {
      world.style.transition = smooth ? 'transform 0.55s cubic-bezier(0.22,1,0.36,1)' : 'none'
    }
    setView(nv)
    onViewChangeRef.current?.(nv)
  }, [])

  const getView = useCallback(() => viewRefState.current, [])

  const center = useCallback(
    (smooth = true) => {
      const vp = vpRef.current
      if (!vp) return
      const w = vp.clientWidth
      const h = vp.clientHeight
      const scale = w < 640 ? 0.8 : 1
      setViewState(
        { scale, x: w / 2 - WORLD.cx * scale, y: h / 2 - WORLD.cy * scale },
        smooth,
      )
    },
    [setViewState],
  )

  // Attach resize listener SEKALI. Center awal sekali sahaja.
  useEffect(() => {
    center(false)
    const onResize = () => center(false)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const panTo = useCallback(
    (nodeId) => {
      const vp = vpRef.current
      if (!vp) return
      const node = NODES.find((n) => n.id === nodeId)
      if (!node) return
      const kids = getChildren(nodeId)
      let sumX = node.x
      let sumY = node.y
      kids.forEach((c) => {
        sumX += c.x
        sumY += c.y
      })
      const ax = sumX / (kids.length + 1)
      const ay = sumY / (kids.length + 1)
      const w = vp.clientWidth
      const h = vp.clientHeight
      let scale = getView().scale
      if (kids.length >= 8 && scale > 0.72) scale = w < 640 ? 0.56 : 0.78
      setViewState({ scale, x: w / 2 - ax * scale, y: h / 2 - ay * scale }, true)
    },
    [setViewState, getView],
  )

  // Pan kamera tepat ke satu nod (untuk collapse → balik ke parent).
  const panToNode = useCallback(
    (nodeId) => {
      const vp = vpRef.current
      if (!vp) return
      const node = NODES.find((n) => n.id === nodeId)
      if (!node) return
      const w = vp.clientWidth
      const h = vp.clientHeight
      const scale = getView().scale
      setViewState({ scale, x: w / 2 - node.x * scale, y: h / 2 - node.y * scale }, true)
    },
    [setViewState, getView],
  )

  const zoomAt = useCallback(
    (delta, screenX, screenY, smooth = true) => {
      const vp = vpRef.current
      if (!vp) return
      const v = getView()
      const old = v.scale
      const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, old + delta))
      if (scale === old) return
      const cx = screenX ?? vp.clientWidth / 2
      const cy = screenY ?? vp.clientHeight / 2
      setViewState(
        {
          scale,
          x: cx - (cx - v.x) * (scale / old),
          y: cy - (cy - v.y) * (scale / old),
        },
        smooth,
      )
    },
    [getView, setViewState],
  )

  const zoomBy = useCallback((delta) => zoomAt(delta), [zoomAt])

  useEffect(() => {
    if (!viewRef) return
    viewRef.current.setView = setViewState
    viewRef.current.panTo = panTo
    viewRef.current.panToNode = panToNode
    viewRef.current.center = center
    viewRef.current.zoom = zoomBy
  }, [viewRef, setViewState, panTo, panToNode, center, zoomBy])

  // ---- Wheel listener stabil (attach sekali) ----
  const zoomAtRef = useRef(zoomAt)
  useEffect(() => {
    zoomAtRef.current = zoomAt
  }, [zoomAt])

  useEffect(() => {
    const vp = vpRef.current
    if (!vp) return
    const handler = (e) => {
      e.preventDefault()
      const rect = vp.getBoundingClientRect()
      zoomAtRef.current(e.deltaY < 0 ? 0.1 : -0.1, e.clientX - rect.left, e.clientY - rect.top)
    }
    vp.addEventListener('wheel', handler, { passive: false })
    return () => vp.removeEventListener('wheel', handler)
  }, [])

  // ---- Tap pada kanvas kosong = follow node seterusnya ----
  const onViewportMouseDown = (e) => {
    if (e.button !== 0) return
    dragRef.current = { sx: e.clientX - getView().x, sy: e.clientY - getView().y }
    movedRef.current = false
  }
  const onMouseMove = (e) => {
    if (!dragRef.current) return
    const v = getView()
    const nx = e.clientX - dragRef.current.sx
    const ny = e.clientY - dragRef.current.sy
    if (Math.abs(nx - v.x) > DRAG_THRESHOLD || Math.abs(ny - v.y) > DRAG_THRESHOLD) {
      movedRef.current = true
    }
    cancelAnimationFrame(rafRef.current)
    rafRef.current = requestAnimationFrame(() => {
      setViewState({ ...getView(), x: nx, y: ny })
    })
  }
  const onMouseUp = () => {
    dragRef.current = null
  }
  const onFollowRef = useRef(onFollow)
  useEffect(() => {
    onFollowRef.current = onFollow
  }, [onFollow])

  // Klik di background (bukan nod) → minta App buka node seterusnya.
  const onViewportClick = (e) => {
    if (e.target !== e.currentTarget) return
    if (movedRef.current) {
      movedRef.current = false
      return
    }
    onFollowRef.current?.()
  }
  const onFollowCb = useCallback(() => onFollowRef.current?.(), [])

  const dist = (a, b) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)

  const onViewportTouchStart = (e) => {
    if (e.touches.length === 1) {
      dragRef.current = {
        sx: e.touches[0].clientX - getView().x,
        sy: e.touches[0].clientY - getView().y,
      }
      movedRef.current = false
      pinchRef.current = null
    } else if (e.touches.length === 2) {
      dragRef.current = null
      const rect = vpRef.current.getBoundingClientRect()
      const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2 - rect.left
      const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2 - rect.top
      pinchRef.current = {
        d: dist(e.touches[0], e.touches[1]),
        scale: getView().scale,
        midX,
        midY,
        vx: getView().x,
        vy: getView().y,
      }
    }
  }
  const onTouchMove = (e) => {
    if (pinchRef.current && e.touches.length === 2) {
      const p = pinchRef.current
      const nd = dist(e.touches[0], e.touches[1])
      const ratio = nd / p.d
      const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, p.scale * ratio))
      setViewState(
        {
          scale,
          x: p.midX - (p.midX - p.vx) * (scale / p.scale),
          y: p.midY - (p.midY - p.vy) * (scale / p.scale),
        },
        false,
      )
      movedRef.current = true
      return
    }
    if (!dragRef.current || e.touches.length !== 1) return
    const v = getView()
    const nx = e.touches[0].clientX - dragRef.current.sx
    const ny = e.touches[0].clientY - dragRef.current.sy
    if (Math.abs(nx - v.x) > DRAG_THRESHOLD || Math.abs(ny - v.y) > DRAG_THRESHOLD) {
      movedRef.current = true
    }
    setViewState({ ...v, x: nx, y: ny })
  }
  const onTouchEnd = (e) => {
    if (e.touches.length === 0) {
      dragRef.current = null
      pinchRef.current = null
      if (!movedRef.current && e.target === vpRef.current) {
        onFollowCb()
      }
    } else if (e.touches.length === 1) {
      pinchRef.current = null
      dragRef.current = {
        sx: e.touches[0].clientX - getView().x,
        sy: e.touches[0].clientY - getView().y,
      }
    }
  }

  const handleNodeClick = (node) => {
    if (movedRef.current) {
      movedRef.current = false
      return
    }
    onNodeClick(node)
  }

  const visible = useMemo(() => {
    const set = new Set(['root'])
    expanded.forEach((id) => {
      getChildren(id).forEach((c) => set.add(c.id))
    })
    return set
  }, [expanded])

  return (
    <main
      ref={vpRef}
      className="mm-viewport"
      onMouseDown={onViewportMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseUp}
      onClick={onViewportClick}
      onTouchStart={onViewportTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      <div
        className="mm-world"
        style={{
          width: WORLD.width,
          height: WORLD.height,
          transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`,
        }}
      >
        <svg className="mm-svg" viewBox={`0 0 ${WORLD.width} ${WORLD.height}`} aria-hidden>
          {NODES.filter((n) => n.parentId).map((node) => {
            const parent = NODES.find((p) => p.id === node.parentId)
            if (!parent) return null
            const st = branchStyle(node)
            const shown = visible.has(node.id)
            return (
              <path
                key={`br-${node.id}`}
                d={bezierPath(parent, node)}
                pathLength={1}
                fill="none"
                stroke={st.stroke}
                strokeWidth={st.width}
                strokeLinecap="round"
                className={`mm-branch ${shown ? 'is-shown' : ''}`}
              />
            )
          })}
        </svg>

        {NODES.map((node) => {
          const shown = visible.has(node.id)
          return (
            <div
              key={node.id}
              className={`mm-node mm-node--${node.type} ${shown ? 'is-visible' : ''} ${
                activeLeafId === node.id ? 'is-active' : ''
              }`}
              style={{ left: node.x, top: node.y }}
              onMouseDown={(e) => {
                e.stopPropagation()
                movedRef.current = false
              }}
              onTouchStart={(e) => {
                e.stopPropagation()
                movedRef.current = false
              }}
              onClick={(e) => {
                e.stopPropagation()
                if (shown) handleNodeClick(node)
              }}
            >
              <NodeBody
                node={node}
                speaking={speakingId === node.id}
                onSpeakWord={() => onSpeakWord?.(node)}
              />
            </div>
          )
        })}
      </div>
    </main>
  )
}

function SpeakButton({ speaking, onClick }) {
  return (
    <button
      type="button"
      className={`node-speak ${speaking ? 'is-speaking' : ''}`}
      onMouseDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation()
        onClick()
      }}
      aria-label="Sebut perkataan"
      title="Sebut perkataan"
    >
      <Volume2 size={13} strokeWidth={2} />
    </button>
  )
}

function NodeBody({ node, speaking, onSpeakWord }) {
  if (node.type === 'root') {
    return (
      <div className="node-root">
        <SpeakButton speaking={speaking} onClick={onSpeakWord} />
        <span className="arabic node-root__arabic">{node.arabic}</span>
        <span className="node-root__malay">{node.malay}</span>
        <span className="node-root__hint">{node.hint}</span>
      </div>
    )
  }
  if (node.type === 'branch') {
    return (
      <div className="node-branch">
        <SpeakButton speaking={speaking} onClick={onSpeakWord} />
        <div className="arabic node-branch__arabic">{node.arabic}</div>
        <div className="node-branch__malay">{node.malay}</div>
        <div className="node-branch__tag">Tekan untuk buka</div>
      </div>
    )
  }
  if (node.type === 'subbranch') {
    return (
      <div className="node-sub">
        <SpeakButton speaking={speaking} onClick={onSpeakWord} />
        <div className="arabic node-sub__arabic">{node.arabic}</div>
        <div className="node-sub__malay">{node.malay}</div>
        <div className="node-sub__tag">Tekan + Lagu</div>
      </div>
    )
  }
  return (
    <div className="node-leaf">
      <SpeakButton speaking={speaking} onClick={onSpeakWord} />
      <div className="arabic node-leaf__arabic">{node.arabic}</div>
      <div className="node-leaf__malay">{node.malay}</div>
      <div className="node-leaf__ex">
        <span className="node-leaf__exlabel">Contoh &amp; Suara</span>
        <span className="arabic node-leaf__exarabic">{node.exampleAr}</span>
      </div>
    </div>
  )
}
