import { inject, track } from './vercel-analytics.mjs'
import { campaignValue } from './funnel-tracking.js'

// Counts page views and three custom events in Vercel Web Analytics: Checkout Started, Purchase, and Checklist Requested.
// Each event has at most two properties. Vercel discards events that go over the plan's limit.
// Never add an email address, an order number, or anything typed into a tool.
const { analyticsScript, orderPage, products } = document.querySelector('script[data-analytics]').dataset
const settings = { mode: 'production', scriptSrc: analyticsScript }
const query = new URLSearchParams(location.search)
const from = (source, ad) => [campaignValue(source) || 'direct', campaignValue(ad)].filter(Boolean).join(' / ')
const withSpreadsheet = (name, added) => added ? name + ' + Spreadsheet' : name

if (orderPage === undefined) {
  inject(settings)

  for (const form of document.querySelectorAll('form[data-product]')) {
    form.addEventListener('submit', () => {
      const data = new FormData(form)
      track('Checkout Started', {
        product: withSpreadsheet(form.dataset.product, data.has('order_bump')),
        from: from(data.get('utm_source'), data.get('utm_content'))
      })
    })
  }

  // People land here from the signup form. Reloading the page or going back to it doesn't count again.
  const arrived = performance.getEntriesByType('navigation')[0]?.type === 'navigate' && document.referrer.startsWith(location.origin + '/')
  if (location.pathname === '/go/25-day-checklist/check-your-inbox/' && arrived) {
    track('Checklist Requested', { from: from(query.get('utm_source'), query.get('utm_content')) })
  }
} else if (query.has('order')) {
  // Order pages don't count page views. They only report a new purchase, which api/starter-kit-access.js marks once.
  const product = JSON.parse(products)[query.get('order')]
  const purchase = { product: withSpreadsheet(product, query.has('spreadsheet')), from: from(query.get('via'), query.get('ad')) }
  const clean = new URL(location.href)
  for (const key of ['order', 'via', 'ad']) clean.searchParams.delete(key)
  history.replaceState(null, '', clean)
  if (product) {
    inject({ ...settings, disableAutoTrack: true })
    track('Purchase', purchase)
  }
}
