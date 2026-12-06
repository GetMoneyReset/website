import { catalogOffer } from '../server/catalog-checkout.mjs'
import { orderStatusPath } from '../content/funnel-routes.mjs'
import { budgetingSystemDownloadPath, roommateToolkitDownloadPath, starterKitDownloadPath, starterKitRetryPath } from '../content/funnel-routes.mjs'
import { accessSeconds, cookieName, postSaleOffer, product, roommateToolkit, protectResponse, verifyPurchase } from '../server/starter-kit.mjs'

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
      if (catalogItem) return res.redirect(303, orderStatusPath)
      if (offer) return res.redirect(303, offer === roommateToolkit ? roommateToolkitDownloadPath : budgetingSystemDownloadPath)
      return res.redirect(303, starterKitDownloadPath + (purchase.hasSpreadsheet ? '?spreadsheet=1' : ''))
    }
  } catch {
    // The help page gives paid customers a recovery path.
  }
  return res.redirect(303, starterKitRetryPath)
}
