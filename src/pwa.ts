import { registerSW } from 'virtual:pwa-register'

/**
 * Offline support. A new version is downloaded in the background and applied
 * the next time the app goes to the background, so the screen never reloads mid-set.
 */
export function setupPwa() {
  if (!('serviceWorker' in navigator)) return
  let ready = false
  const update = registerSW({
    immediate: true,
    onNeedRefresh() {
      ready = true
    },
  })
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && ready) update(true)
  })
}

/** Running from the home-screen icon (not inside Safari) */
export const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true

export const isIOS = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
