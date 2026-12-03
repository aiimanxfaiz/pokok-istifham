import { useCallback, useEffect, useRef, useState } from 'react'

const DEFAULT_AUDIO_SRC = `${import.meta.env.BASE_URL}audio/adawat-istifham.mp3`
const DEFAULT_TITLE = 'Lagu Kata Tanya (أَدَوَاتُ الِاسْتِفْهَام)'
const VOLUME_STORAGE_KEY = 'pokok-istifham-volume-v1'
const DEFAULT_VOLUME = 0.35

function loadVolume() {
  try {
    const raw = localStorage.getItem(VOLUME_STORAGE_KEY)
    if (raw === null) return DEFAULT_VOLUME
    const n = Number(raw)
    return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : DEFAULT_VOLUME
  } catch {
    return DEFAULT_VOLUME
  }
}

// Lagu latar MP3 rasmi (adawat-istifham.mp3) + kawalan volume + auto-ducking semasa TTS.
// Cuba autoplay semasa web dibuka; jika disekat browser, mula pada sentuhan/klik pertama.
export function useChime(ducked = false) {
  const [playing, setPlaying] = useState(false)
  const [title, setTitle] = useState(DEFAULT_TITLE)
  const [volume, setVolumeState] = useState(loadVolume)
  const ctxRef = useRef(null)
  const audioRef = useRef(null)
  const customUrlRef = useRef(null)
  const userPausedRef = useRef(false)
  const volumeRef = useRef(volume)
  const duckedRef = useRef(ducked)

  useEffect(() => {
    volumeRef.current = volume
    duckedRef.current = ducked
    if (audioRef.current) {
      audioRef.current.volume = ducked ? Math.min(volume, 0.08) : volume
    }
  }, [volume, ducked])

  const setVolume = useCallback((next) => {
    const clamped = Math.min(1, Math.max(0, Number(next) || 0))
    setVolumeState(clamped)
    try {
      localStorage.setItem(VOLUME_STORAGE_KEY, String(clamped))
    } catch {
      /* ignore */
    }
  }, [])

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

  const getAudio = useCallback(() => {
    if (typeof window === 'undefined') return null
    if (!audioRef.current) {
      const audio = new Audio(DEFAULT_AUDIO_SRC)
      audio.loop = true
      audio.preload = 'auto'
      audio.volume = duckedRef.current ? Math.min(volumeRef.current, 0.08) : volumeRef.current
      audioRef.current = audio
    }
    return audioRef.current
  }, [])

  useEffect(() => {
    const audio = getAudio()
    if (!audio) return

    let unlocked = false
    const cleanupListeners = () => {
      window.removeEventListener('pointerdown', onFirstGesture)
      window.removeEventListener('keydown', onFirstGesture)
    }

    const tryPlay = () => {
      if (userPausedRef.current) return
      audio
        .play()
        .then(() => {
          if (userPausedRef.current) {
            audio.pause()
            return
          }
          unlocked = true
          setPlaying(true)
          cleanupListeners()
        })
        .catch(() => {
          setPlaying(false)
        })
    }

    const onFirstGesture = () => {
      if (!unlocked && !userPausedRef.current) {
        tryPlay()
      } else {
        cleanupListeners()
      }
    }

    window.addEventListener('pointerdown', onFirstGesture, { passive: true })
    window.addEventListener('keydown', onFirstGesture, { passive: true })
    tryPlay()

    return () => {
      cleanupListeners()
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
      }
      if (customUrlRef.current) {
        URL.revokeObjectURL(customUrlRef.current)
        customUrlRef.current = null
      }
    }
  }, [getAudio])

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

  const start = useCallback(
    (label) => {
      const audio = getAudio()
      if (!audio) return
      userPausedRef.current = false
      if (label && !customUrlRef.current) setTitle(label)

      audio
        .play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false))
    },
    [getAudio],
  )

  const stop = useCallback(() => {
    userPausedRef.current = true
    setPlaying(false)
    if (audioRef.current) {
      audioRef.current.pause()
    }
  }, [])

  const toggle = useCallback(() => {
    const audio = getAudio()
    if (audio && !audio.paused) stop()
    else start()
  }, [getAudio, start, stop])

  const loadCustom = useCallback(
    (file) => {
      if (!file) return
      const audio = getAudio()
      if (!audio) return
      userPausedRef.current = false
      audio.pause()
      if (customUrlRef.current) {
        URL.revokeObjectURL(customUrlRef.current)
      }
      const url = URL.createObjectURL(file)
      customUrlRef.current = url
      audio.src = url
      audio.load()
      setTitle(file.name)
      audio
        .play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false))
    },
    [getAudio],
  )

  return { playGrow, start, stop, toggle, loadCustom, playing, title, volume, setVolume }
}
