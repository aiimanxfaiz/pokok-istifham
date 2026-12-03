import { useCallback, useEffect, useRef, useState } from 'react'

const TTS_BASE = `${import.meta.env.BASE_URL}audio/tts/`

// Baca perkataan & contoh ayat Arab guna fail MP3 terbina (public/audio/tts/),
// dengan fallback Web Speech API jika fail gagal dimuatkan.
export function useTextToSpeech() {
  const [speakingId, setSpeakingId] = useState(null)
  const [error, setError] = useState(null)
  const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window
  const voicesRef = useRef([])
  const audioRef = useRef(null)
  const utterRef = useRef(null)
  const timerRef = useRef(0)

  useEffect(() => {
    if (speechSupported) {
      const synth = window.speechSynthesis
      const syncVoices = () => {
        voicesRef.current = synth.getVoices()
      }
      syncVoices()
      synth.addEventListener?.('voiceschanged', syncVoices)
      return () => {
        synth.removeEventListener?.('voiceschanged', syncVoices)
        clearTimeout(timerRef.current)
        synth.cancel()
        if (audioRef.current) {
          audioRef.current.pause()
          audioRef.current = null
        }
      }
    }
    return () => {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
      }
    }
  }, [speechSupported])

  const speakFallback = useCallback(
    (text, id) => {
      if (!speechSupported || !text) {
        setError('Suara Arab (TTS) tidak disokong pada pelayar/peranti ini.')
        return
      }
      const synth = window.speechSynthesis
      clearTimeout(timerRef.current)
      const wasBusy = synth.speaking || synth.pending
      if (wasBusy) synth.cancel()

      const run = () => {
        if (synth.paused) synth.resume()
        const utter = new SpeechSynthesisUtterance(text)
        const voices = voicesRef.current.length ? voicesRef.current : synth.getVoices()
        const arabic =
          voices.find((v) => v.lang?.toLowerCase().startsWith('ar')) ??
          voices.find((v) => /arab/i.test(v.name))

        if (arabic) {
          utter.voice = arabic
          utter.lang = arabic.lang
        } else {
          utter.lang = 'ar-SA'
        }
        utter.rate = 0.85

        utter.onstart = () => setSpeakingId(id)
        utter.onend = () => {
          utterRef.current = null
          setSpeakingId(null)
        }
        utter.onerror = (e) => {
          utterRef.current = null
          setSpeakingId(null)
          if (e?.error && e.error !== 'interrupted' && e.error !== 'canceled') {
            setError('Suara Arab (TTS) tiada atau disekat pada pelayar/peranti ini.')
          }
        }

        utterRef.current = utter
        synth.speak(utter)
      }

      if (wasBusy) {
        timerRef.current = setTimeout(run, 50)
      } else {
        run()
      }
    },
    [speechSupported],
  )

  const stop = useCallback(() => {
    clearTimeout(timerRef.current)
    if (audioRef.current) {
      audioRef.current.onended = null
      audioRef.current.onerror = null
      audioRef.current.pause()
      audioRef.current = null
    }
    if (speechSupported) {
      utterRef.current = null
      window.speechSynthesis.cancel()
    }
    setSpeakingId(null)
    setError(null)
  }, [speechSupported])

  const speak = useCallback(
    (text, id, audioKey) => {
      if (!text && !audioKey) return
      stop()

      if (audioKey && typeof Audio !== 'undefined') {
        const audio = new Audio(`${TTS_BASE}${audioKey}.mp3`)
        audioRef.current = audio
        setSpeakingId(id)

        audio.onended = () => {
          if (audioRef.current === audio) audioRef.current = null
          setSpeakingId(null)
        }
        audio.onerror = () => {
          if (audioRef.current === audio) audioRef.current = null
          setSpeakingId(null)
          speakFallback(text, id)
        }

        audio.play().catch(() => {
          if (audioRef.current === audio) audioRef.current = null
          setSpeakingId(null)
          speakFallback(text, id)
        })
        return
      }

      speakFallback(text, id)
    },
    [speakFallback, stop],
  )

  return { speak, stop, speakingId, supported: true, error }
}
