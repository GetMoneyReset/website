import { budgetingSystemDownloadPath, starterKitDownloadPath, starterKitRetryPath } from '../content/funnel-routes.mjs'
import { accessSeconds, budgetingSystem, cookieName, product, protectResponse, verifyPurchase } from '../server/starter-kit.mjs'

export default async function access(req, res) {
  protectResponse(res)
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).end()
  }
  const id = req.query?.session_id
  const isPostSale = req.query?.offer === budgetingSystem.sku
  const orderCookie = isPostSale ? budgetingSystem.cookie : cookieName
  try {
    const purchase = await verifyPurchase(id, isPostSale ? budgetingSystem : product)
    if (purchase) {
      res.setHeader('Set-Cookie', `${orderCookie}=${id}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=${accessSeconds}`)
      if (isPostSale) return res.redirect(303, budgetingSystemDownloadPath)
      return res.redirect(303, starterKitDownloadPath + (purchase.hasSpreadsheet ? '?spreadsheet=1' : ''))
    }
  } catch {
    // The help page gives paid customers a recovery path.
  }
  return res.redirect(303, starterKitRetryPath)
}
