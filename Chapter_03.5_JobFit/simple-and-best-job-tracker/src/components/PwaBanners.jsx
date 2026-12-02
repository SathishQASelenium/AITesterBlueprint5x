import { useEffect } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'

export default function PwaBanners({ onOfflineReady }) {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      if (registration) {
        setInterval(() => registration.update?.(), 60 * 60 * 1000)
      }
    },
  })

  useEffect(() => {
    if (offlineReady) {
      onOfflineReady?.()
      setOfflineReady(false)
    }
  }, [offlineReady, onOfflineReady, setOfflineReady])

  if (!needRefresh) return null

  return (
    <div className="fixed inset-x-0 bottom-0 z-[68] border-t border-indigo-300 bg-indigo-600 px-4 py-2.5 text-sm text-white shadow-lg dark:border-indigo-500">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
        <span>A new version is available.</span>
        <div className="flex gap-2">
          <button
            type="button"
            className="rounded-md bg-white px-3 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
            onClick={() => updateServiceWorker(true)}
          >
            Reload
          </button>
          <button
            type="button"
            className="rounded-md border border-white/40 px-3 py-1 text-xs font-semibold hover:bg-white/10"
            onClick={() => setNeedRefresh(false)}
          >
            Later
          </button>
        </div>
      </div>
    </div>
  )
}
