import { useEffect, useState } from 'react'

export function useOnline() {
  const [online, setOnline] = useState(
    typeof navigator === 'undefined' ? true : navigator.onLine,
  )
  useEffect(() => {
    const up = () => setOnline(true)
    const down = () => setOnline(false)
    window.addEventListener('online', up)
    window.addEventListener('offline', down)
    return () => {
      window.removeEventListener('online', up)
      window.removeEventListener('offline', down)
    }
  }, [])
  return online
}

export function useInstallPrompt() {
  const [event, setEvent] = useState(null)
  useEffect(() => {
    function handler(e) {
      e.preventDefault()
      setEvent(e)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const promptInstall = async () => {
    if (!event) return false
    event.prompt()
    const result = await event.userChoice
    setEvent(null)
    return result?.outcome === 'accepted'
  }

  return { canInstall: Boolean(event), promptInstall }
}
