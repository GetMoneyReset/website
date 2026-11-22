import { starterKitDownloadPath, starterKitRetryPath } from '../content/funnel-routes.mjs'
import { accessSeconds, cookieName, protectResponse, verifyPurchase } from '../server/starter-kit.mjs'

export default async function access(req, res) {
  protectResponse(res)
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).end()
  }
  const id = req.query?.session_id
  try {
    const purchase = await verifyPurchase(id)
    if (purchase) {
      res.setHeader('Set-Cookie', `${cookieName}=${id}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=${accessSeconds}`)
      return res.redirect(303, starterKitDownloadPath + (purchase.hasSpreadsheet ? '?spreadsheet=1' : ''))
    }
  } catch {
    // The help page gives paid customers a recovery path.
  }
  return res.redirect(303, starterKitRetryPath)
}
