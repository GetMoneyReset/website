import { campaignValue } from '../assets/funnel-tracking.js'
import { catalogOffer } from '../server/catalog-checkout.mjs'
import { orderStatusPath } from '../content/funnel-routes.mjs'
import { budgetingSystemDownloadPath, roommateToolkitDownloadPath, starterKitDownloadPath, starterKitRetryPath } from '../content/funnel-routes.mjs'
import { accessSeconds, cookieName, postSaleOffer, product, roommateToolkit, protectResponse, stripe, verifyPurchase } from '../server/starter-kit.mjs'

// Adds the product and ad to the first visit after a purchase, so assets/analytics.js can count the sale.
// Stripe remembers that it was counted. Opening the emailed link later doesn't count it again.
async function countOnce(path, { session, hasSpreadsheet }) {
  const query = new URLSearchParams(hasSpreadsheet ? { spreadsheet: '1' } : {})
  const { metadata } = session
  if (session.id.startsWith('cs_live_') && metadata.purchase_counted !== 'yes') {
    // Counting never holds up a download: after two seconds the buyer goes on without it.
    const saved = await Promise.race([
      stripe('/' + session.id, new URLSearchParams({ 'metadata[purchase_counted]': 'yes' })).then(() => true, () => false),
      new Promise(resolve => setTimeout(resolve, 2000, false).unref())
    ])
    if (saved) {
      query.set('order', metadata.product)
      for (const [key, value] of [['via', campaignValue(metadata.utm_source)], ['ad', campaignValue(metadata.utm_content)]]) if (value) query.set(key, value)
    }
  }
  return query.size ? `${path}?${query}` : path
}

export default async function access(req, res) {
  protectResponse(res)
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).end()
  }
  const id = req.query?.session_id
  const catalogItem = catalogOffer(req.query?.offer)
  const offer = catalogItem ?? postSaleOffer(req.query?.offer)
  if (req.query?.offer && !offer) return res.redirect(303, starterKitRetryPath)
  const orderCookie = offer?.cookie ?? cookieName
  try {
    const purchase = await verifyPurchase(id, offer ?? product)
    if (purchase) {
      res.setHeader('Set-Cookie', `${orderCookie}=${id}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=${accessSeconds}`)
      const path = catalogItem ? orderStatusPath : offer === roommateToolkit ? roommateToolkitDownloadPath : offer ? budgetingSystemDownloadPath : starterKitDownloadPath
      return res.redirect(303, await countOnce(path, purchase))
    }
  } catch {
    // The help page gives paid customers a recovery path.
  }
  return res.redirect(303, starterKitRetryPath)
}
