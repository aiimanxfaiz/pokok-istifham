import { useCallback, useRef, useState } from 'react'

// Melodi latar ala oud (Maqam Hijaz) + bunyi tumbuh, guna Web Audio API.
// Sokong upload MP3 sendiri.
export function useChime() {
  const [playing, setPlaying] = useState(false)
  const [title, setTitle] = useState('Lagu Latar Tasdiq & Tasawwur')
  const ctxRef = useRef(null)
  const intervalRef = useRef(null)
  const stepRef = useRef(0)
  const customRef = useRef(null)

  const getCtx = useCallback(() => {
    if (typeof window === 'undefined') return null
    if (!ctxRef.current) {
      const AC = window.AudioContext || window.webkitAudioContext
      if (!AC) return null
      ctxRef.current = new AC()
    }
    if (ctxRef.current.state === 'suspended') ctxRef.current.resume()
    return ctxRef.current
  }, [])

  // Bunyi petikan lembut bila dahan tumbuh
  const playGrow = useCallback(() => {
    const ctx = getCtx()
    if (!ctx) return
    const now = ctx.currentTime
    ;[330, 440, 554.37, 659.25].forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, now + i * 0.055)
      gain.gain.setValueAtTime(0.001, now + i * 0.055)
      gain.gain.exponentialRampToValueAtTime(0.08, now + i * 0.055 + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.055 + 0.35)
      osc.connect(gain).connect(ctx.destination)
      osc.start(now + i * 0.055)
      osc.stop(now + i * 0.055 + 0.36)
    })
  }, [getCtx])

  const playOudNote = useCallback(
    (freq, duration = 0.55) => {
      const ctx = ctxRef.current
      if (!ctx) return
      const now = ctx.currentTime
      const osc = ctx.createOscillator()
      const osc2 = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'triangle'
      osc2.type = 'sine'
      osc.frequency.setValueAtTime(freq, now)
      osc2.frequency.setValueAtTime(freq * 2, now)
      gain.gain.setValueAtTime(0.001, now)
      gain.gain.linearRampToValueAtTime(0.09, now + 0.03)
      gain.gain.exponentialRampToValueAtTime(0.0008, now + duration)
      osc.connect(gain)
      osc2.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc2.start(now)
      osc.stop(now + duration + 0.02)
      osc2.stop(now + duration + 0.02)
    },
    [],
  )

  const start = useCallback(
    (label) => {
      const ctx = getCtx()
      if (!ctx) return
      if (label) setTitle(label)

      if (customRef.current) {
        customRef.current.play().catch(() => {})
        setPlaying(true)
        return
      }

      if (playing) return
      setPlaying(true)

      const melody = [
        293.66, 311.13, 369.99, 392.0, 440.0, 392.0, 369.99, 311.13, 293.66, 440.0, 466.16, 523.25,
        466.16, 440.0, 392.0, 369.99,
      ]
      const tick = () => {
        playOudNote(melody[stepRef.current++ % melody.length], 0.52)
      }
      tick()
      intervalRef.current = setInterval(tick, 420)
    },
    [getCtx, playOudNote, playing],
  )

  const stop = useCallback(() => {
    setPlaying(false)
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    if (customRef.current) customRef.current.pause()
  }, [])

  const toggle = useCallback(() => {
    if (playing || (customRef.current && !customRef.current.paused)) stop()
    else start()
  }, [playing, start, stop])

  const loadCustom = useCallback(
    (file) => {
      if (!file) return
      stop()
      const url = URL.createObjectURL(file)
      customRef.current = new Audio(url)
      customRef.current.loop = true
      start(file.name)
    },
    [start, stop],
  )

  return { playGrow, start, stop, toggle, loadCustom, playing, title }
}
