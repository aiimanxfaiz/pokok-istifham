import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ChevronsUp,
  Crosshair,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Upload,
  Volume1,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { MindMapCanvas } from './components/MindMapCanvas'
import { DetailModal } from './components/DetailModal'
import { NODES, WORLD, getChildren } from './data/istifhamData'
import { useChime } from './hooks/useChime'
import { useTextToSpeech } from './hooks/useTextToSpeech'

const STORAGE_KEY = 'pokok-istifham-expanded-v1'

function loadExpanded() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? new Set(JSON.parse(raw)) : new Set()
  } catch {
    return new Set()
  }
}

export default function App() {
  const [expanded, setExpanded] = useState(loadExpanded)
  const [modalNode, setModalNode] = useState(null)
  const [zoomLevel, setZoomLevel] = useState(1)
  const [pendingPan, setPendingPan] = useState(null)
  const [pendingPanNode, setPendingPanNode] = useState(null)
  const [volOpen, setVolOpen] = useState(false)
  const viewRef = useRef({})
  const volWrapRef = useRef(null)
  const lastVolRef = useRef(0.35)

  const { speak, stop: speakStop, speakingId, error: ttsError } = useTextToSpeech()
  const { playGrow, start, stop, toggle, loadCustom, playing, title, volume, setVolume } =
    useChime(Boolean(speakingId))
  const fileRef = useRef(null)

  useEffect(() => {
    if (!volOpen) return
    const onDown = (e) => {
      if (!volWrapRef.current?.contains(e.target)) setVolOpen(false)
    }
    window.addEventListener('pointerdown', onDown)
    return () => window.removeEventListener('pointerdown', onDown)
  }, [volOpen])

  const VolumeIcon = volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2
  const toggleMute = () => {
    if (volume > 0) {
      lastVolRef.current = volume
      setVolume(0)
    } else {
      setVolume(lastVolRef.current || 0.35)
    }
  }

  // STABIL — jangan cipta arrow baru setiap render (punca reset ke root).
  const handleViewChange = useCallback((v) => setZoomLevel(v.scale), [])

  // Simpan expanded ke localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...expanded]))
    } catch {
      /* ignore */
    }
  }, [expanded])

  // Auto-pan selepas DOM nod baru siap dirender (deterministik, sekali sahaja).
  useEffect(() => {
    if (!pendingPan) return
    const id = pendingPan
    const raf = requestAnimationFrame(() => {
      viewRef.current.panTo?.(id)
      setPendingPan(null)
    })
    return () => cancelAnimationFrame(raf)
  }, [pendingPan])

  // Auto-pan tepat ke parent node selepas collapse (c->b, b->a).
  useEffect(() => {
    if (!pendingPanNode) return
    const id = pendingPanNode
    const raf = requestAnimationFrame(() => {
      viewRef.current.panToNode?.(id)
      setPendingPanNode(null)
    })
    return () => cancelAnimationFrame(raf)
  }, [pendingPanNode])

  const revealChild = useCallback((parentId) => {
    setExpanded((prev) => {
      const next = new Set(prev)
      next.add(parentId)
      return next
    })
  }, [])

  const handleNodeClick = useCallback(
    (node) => {
      // Leaf -> buka modal + auto TTS
      if (node.type === 'leaf') {
        setModalNode(node)
        speak(node.exampleAr, node.id, `ex-${node.id}`)
        return
      }

      const kids = getChildren(node.id)
      if (kids.length === 0) return

      const isOpen = expanded.has(node.id)
      if (!isOpen) {
        revealChild(node.id)
        playGrow()
        if (node.triggerMusic) {
          start()
        }
        // Auto-pan deterministik: hantar ke effect di bawah (bukan setTimeout race)
        setPendingPan(node.id)
      } else {
        // Tutup subtree
        setExpanded((prev) => {
          const next = new Set(prev)
          const collapse = (id) => {
            next.delete(id)
            getChildren(id).forEach((c) => collapse(c.id))
          }
          collapse(node.id)
          return next
        })
        // Pan balik ke PARENT node (c->b, b->a).
        const parent = NODES.find((n) => n.id === node.parentId)
        if (parent) {
          setPendingPanNode(parent.id)
        } else {
          setPendingPanNode('root')
        }
      }
    },
    [expanded, revealChild, playGrow, start, speak],
  )

  // Tap kanvas kosong → buka node seterusnya ikut urutan (stop di hujung).
  const follow = useCallback(() => {
    const order = [
      'root',
      'adawat',
      'aghrad',
      'agh_inkar',
      'tasdiq',
      'tasdiq_hamzah',
      'tasawwur',
      'tas_hamzah',
      'tas_anna',
    ]
    const nextId = order.find((id) => !expanded.has(id))
    if (!nextId) return
    const node = NODES.find((n) => n.id === nextId)
    if (node) handleNodeClick(node)
  }, [expanded, handleNodeClick])

  // Butang 🔊 pada kad nod — baca perkataan Arab sahaja.
  const handleSpeakWord = useCallback(
    (node) => {
      speak(node.arabic, node.id, `word-${node.id}`)
    },
    [speak],
  )

  const expandAll = useCallback(() => {
    playGrow()
    const all = new Set()
    NODES.forEach((n) => {
      if (n.parentId) all.add(n.parentId)
    })
    setExpanded(all)
    const w = window.innerWidth
    const h = window.innerHeight
    const scale = w < 768 ? 0.42 : 0.62
    viewRef.current.setView?.(
      {
        scale,
        x: (w - WORLD.width * scale) / 2,
        y: (h - WORLD.height * scale) / 2 + 20,
      },
      true,
    )
    setZoomLevel(scale)
  }, [playGrow])

  const reset = useCallback(() => {
    stop()
    setExpanded(new Set())
    setModalNode(null)
    speakStop()
    viewRef.current.center?.()
  }, [stop, speakStop])

  const onUpload = useCallback(
    (e) => {
      const file = e.target.files?.[0]
      if (!file) return
      loadCustom(file)
      e.target.value = ''
    },
    [loadCustom],
  )

  const handleSpeak = useCallback(
    (node) => {
      speak(node.exampleAr, node.id, `ex-${node.id}`)
    },
    [speak],
  )

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brand__mark">
            <span className="brand__leaf" />
          </div>
          <div className="brand__text">
            <h1 className="brand__title">
              Nota Interaktif Balaghah
              <span className="arabic brand__arabic">الاستفهام</span>
            </h1>
            <p className="brand__sub">
              Tekan nod untuk tumbuhkan dahan · tekan contoh untuk dengar bacaan
            </p>
          </div>
        </div>

        <div className="topbar__actions">
          <button type="button" className="btn btn--green" onClick={expandAll} title="Buka semua dahan">
            <ChevronsUp size={15} /> <span className="btn__label">Buka Semua</span>
          </button>
          <button type="button" className="btn btn--gold" onClick={reset} title="Mula semula">
            <RotateCcw size={15} /> <span className="btn__label">Mula Semula</span>
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => viewRef.current.center?.()}
            title="Pusatkan paparan"
          >
            <Crosshair size={15} /> <span className="btn__label">Tengah</span>
          </button>
        </div>
      </header>

      <MindMapCanvas
        expanded={expanded}
        onNodeClick={handleNodeClick}
        onSpeakWord={handleSpeakWord}
        speakingId={speakingId}
        viewRef={viewRef}
        onViewChange={handleViewChange}
        activeLeafId={modalNode?.id}
        onFollow={follow}
      />

      {/* Music bar */}
      <div className="music-bar">
        <button
          type="button"
          className="music-bar__play"
          onClick={toggle}
          aria-label={playing ? 'Jeda lagu' : 'Main lagu'}
        >
          {playing ? <Pause size={16} /> : <Play size={16} />}
        </button>
        <div className="music-bar__info">
          <div className="music-bar__row">
            <span className="music-bar__title">{title}</span>
            {playing && (
              <span className="visualizer">
                <span className="wave-bar" />
                <span className="wave-bar" />
                <span className="wave-bar" />
                <span className="wave-bar" />
              </span>
            )}
          </div>
          <p className="music-bar__sub">
            {playing ? 'Sedang dimainkan…' : 'Tekan Play atau klik skrin untuk mula'}
          </p>
        </div>
        <div className="music-bar__vol" ref={volWrapRef}>
          {volOpen && (
            <div className="vol-popover" role="group" aria-label="Kawalan bunyi lagu latar">
              <button
                type="button"
                className="vol-popover__mute"
                onClick={toggleMute}
                aria-label={volume === 0 ? 'Nyahbisu lagu' : 'Bisu lagu'}
                title={volume === 0 ? 'Nyahbisu' : 'Bisu'}
              >
                <VolumeIcon size={14} />
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={volume}
                onChange={(e) => setVolume(e.target.value)}
                className="vol-popover__slider"
                aria-label="Tahap bunyi lagu latar"
              />
              <span className="vol-popover__pct">{Math.round(volume * 100)}%</span>
            </div>
          )}
          <button
            type="button"
            className={`music-bar__volbtn ${volOpen ? 'is-open' : ''}`}
            onClick={() => setVolOpen((v) => !v)}
            aria-label="Laras bunyi lagu latar"
            title={`Volume ${Math.round(volume * 100)}%`}
          >
            <VolumeIcon size={15} />
          </button>
        </div>
        <button
          type="button"
          className="music-bar__upload"
          onClick={() => fileRef.current?.click()}
          title="Muat naik lagu MP3 sendiri"
        >
          <Upload size={14} /> <span className="music-bar__upload-label">Lagu Sendiri</span>
        </button>
        <input ref={fileRef} type="file" accept="audio/*" className="hidden" onChange={onUpload} />
      </div>

      {/* Zoom controls */}
      <div className="zoom">
        <button type="button" onClick={() => viewRef.current.zoom?.(0.15)} title="Zum Masuk">
          <Plus size={16} />
        </button>
        <span className="zoom__level">{Math.round(zoomLevel * 100)}%</span>
        <button type="button" onClick={() => viewRef.current.zoom?.(-0.15)} title="Zum Keluar">
          <Minus size={16} />
        </button>
      </div>

      <DetailModal
        node={modalNode}
        onClose={() => {
          setModalNode(null)
          speakStop()
        }}
        onSpeak={handleSpeak}
        speaking={modalNode ? speakingId === modalNode.id : false}
        ttsError={ttsError}
      />
    </div>
  )
}
