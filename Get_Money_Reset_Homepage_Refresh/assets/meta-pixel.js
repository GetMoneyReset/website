// Reports ad results to Meta on the sales, checklist, and order pages. It never loads on the free tools or guides.
// Automatic events stay off, so Meta gets only what is listed in analytics.js: no email addresses, order numbers, or typed amounts.
export const optOutKey = 'gmr-no-ad-tracking'

export function pixelBlocked() {
  if (navigator.globalPrivacyControl) return 'signal'
  try {
    if (localStorage.getItem(optOutKey)) return 'choice'
  } catch {
    return 'choice' // We can't read the visitor's choice, so don't track.
  }
  // Ads run in the US. Visitors in Europe would have to agree first, so the Pixel doesn't load there.
  return /^(Europe|Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe))/.test(Intl.DateTimeFormat().resolvedOptions().timeZone ?? '') ? 'region' : ''
}

export function startPixel(id) {
  if (!id || pixelBlocked()) return () => {}
  const fbq = window.fbq = function (...args) {
    fbq.callMethod ? fbq.callMethod(...args) : fbq.queue.push(args)
  }
  window._fbq ??= fbq
  Object.assign(fbq, { push: fbq, loaded: true, version: '2.0', queue: [], disablePushState: true })
  const script = document.createElement('script')
  script.async = true
  script.src = 'https://connect.facebook.net/en_US/fbevents.js'
  document.head.append(script)
  fbq('set', 'autoConfig', false, id)
  fbq('init', id)
  return (name, data = {}) => fbq('track', name, data)
}
