import { inject, track } from './vercel-analytics.mjs'
import { campaignValue } from './funnel-tracking.js'
import { startPixel } from './meta-pixel.js'

// Counts page views and four custom events in Vercel Web Analytics: Checkout Started, Purchase, Checklist Requested, and Page Read.
// Each event has at most two properties. Vercel discards events that go over the plan's limit.
// Never add an email address, an order number, or anything typed into a tool.
const { analyticsScript, orderPage, pixel, products } = document.querySelector('script[data-analytics]').dataset
const settings = { mode: 'production', scriptSrc: analyticsScript }
const query = new URLSearchParams(location.search)
const from = (source, ad) => [campaignValue(source) || 'direct', campaignValue(ad)].filter(Boolean).join(' / ')
const withSpreadsheet = (name, added) => added ? name + ' + Spreadsheet' : name

if (orderPage === undefined) {
  inject(settings)
  const tellMeta = startPixel(pixel)
  tellMeta('PageView')
  const offer = document.querySelector('form[data-product]')
  const details = form => ({ content_name: form.dataset.product, content_type: 'product', currency: 'USD', value: Number(form.dataset.price) })
  if (offer) tellMeta('ViewContent', details(offer))

  for (const form of document.querySelectorAll('form[data-product]')) {
    form.addEventListener('submit', () => {
      const data = new FormData(form)
      track('Checkout Started', {
        product: withSpreadsheet(form.dataset.product, data.has('order_bump')),
        from: from(data.get('utm_source'), data.get('utm_content'))
      })
      tellMeta('InitiateCheckout', details(form))
    })
  }

  // On the sales and checklist pages, tell readers apart from people who leave right away. Each step counts once per visit.
  if (document.querySelector('form[data-product], .cl-hero')) {
    const read = action => track('Page Read', { page: location.pathname, action })
    let seconds = 0
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible' && ++seconds === 15) {
        clearInterval(timer)
        read('Stayed 15 seconds')
      }
    }, 1000)
    const onScroll = () => {
      if (scrollY < innerHeight) return
      removeEventListener('scroll', onScroll)
      read('Scrolled past first screen')
    }
    addEventListener('scroll', onScroll, { passive: true })
  }

  // People land here from the signup form. Reloading the page or going back to it doesn't count again.
  const arrived = performance.getEntriesByType('navigation')[0]?.type === 'navigate' && document.referrer.startsWith(location.origin + '/')
  if (location.pathname === '/go/25-day-checklist/check-your-inbox/' && arrived) {
    track('Checklist Requested', { from: from(query.get('utm_source'), query.get('utm_content')) })
    tellMeta('Lead', { content_name: '25-Day Checklist' })
  }
} else if (query.has('order')) {
  // Order pages don't count page views. They only report a new purchase, which api/starter-kit-access.js marks once.
  const { name: product, price, spreadsheet } = JSON.parse(products)[query.get('order')] ?? {}
  const value = price + (query.has('spreadsheet') ? spreadsheet : 0)
  const purchase = { product: withSpreadsheet(product, query.has('spreadsheet')), from: from(query.get('via'), query.get('ad')) }
  const clean = new URL(location.href)
  for (const key of ['order', 'via', 'ad']) clean.searchParams.delete(key)
  history.replaceState(null, '', clean)
  if (product) {
    inject({ ...settings, disableAutoTrack: true })
    track('Purchase', purchase)
    startPixel(pixel)('Purchase', { content_name: purchase.product, content_type: 'product', currency: 'USD', value })
  }
}
