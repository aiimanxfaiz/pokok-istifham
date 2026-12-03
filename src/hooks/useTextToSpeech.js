import { useCallback, useState } from 'react'

// Baca contoh ayat Arab guna Web Speech API (ar-SA).
export function useTextToSpeech() {
  const [speakingId, setSpeakingId] = useState(null)
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window

  const speak = useCallback(
    (text, id) => {
      if (!supported) return
      const synth = window.speechSynthesis
      synth.cancel()

      const utter = new SpeechSynthesisUtterance(text)
      const voices = synth.getVoices()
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
      utter.onend = () => setSpeakingId(null)
      utter.onerror = () => setSpeakingId(null)
      synth.speak(utter)
    },
    [supported],
  )

  const stop = useCallback(() => {
    if (!supported) return
    window.speechSynthesis.cancel()
    setSpeakingId(null)
  }, [supported])

  return { speak, stop, speakingId, supported }
}
