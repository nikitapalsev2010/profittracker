import { useEffect, useState } from 'react'
import { Download } from 'lucide-react'

type InstallPrompt = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

/** Показывается только там, где браузер разрешает установку PWA. */
export default function InstallPWA() {
  const [deferred, setDeferred] = useState<InstallPrompt | null>(null)

  useEffect(() => {
    const onBefore = (event: Event) => {
      event.preventDefault()
      setDeferred(event as InstallPrompt)
    }
    const onInstalled = () => setDeferred(null)
    window.addEventListener('beforeinstallprompt', onBefore)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onBefore)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  if (!deferred) return null

  return (
    <button onClick={() => { void deferred.prompt(); setDeferred(null) }}
      className="cb-btn cb-btn-ink fixed bottom-[124px] right-3 z-40 !h-10 shadow-xl">
      <Download size={15} /> Установить
    </button>
  )
}
