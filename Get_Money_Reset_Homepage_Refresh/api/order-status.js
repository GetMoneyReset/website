import { catalogProducts } from '../server/catalog-checkout.mjs'
import { budgetingSystem, cookieName, product, protectResponse, readOrderCookie, roommateToolkit, spreadsheet, verifyPurchase } from '../server/starter-kit.mjs'

export default async function orderStatus(req, res) {
  protectResponse(res)
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).end()
  }

  const results = await Promise.allSettled([product, roommateToolkit, budgetingSystem, ...catalogProducts.filter(item => item.approved && readOrderCookie(req, item.cookie))].map(async item => {
    const purchase = await verifyPurchase(readOrderCookie(req, item.cookie ?? cookieName), item)
    if (!purchase) return []
    const endpoint = '/api/starter-kit-download'
    if (item.fileRevision) return item.files.map((path, index) => ({
      name: path.split('/').at(-1),
      href: endpoint + '?' + new URLSearchParams({ sku: item.sku, index: String(index) })
    }))
    if (item === roommateToolkit) return [{ name: item.name + ' PDF', href: endpoint + '?file=roommate-toolkit' }]
    if (item === budgetingSystem) return [
      { name: 'Budgeting System Workbook PDF', href: endpoint + '?file=budgeting-workbook' },
      { name: 'Budgeting System Spreadsheet', href: endpoint + '?file=budgeting-spreadsheet' }
    ]

    const files = [{ name: item.name + ' PDF', href: endpoint }]
    if (purchase.hasSpreadsheet) files.push({ name: spreadsheet.name, href: endpoint + '?file=spreadsheet' })
    return files
  }))
  const files = results.flatMap(result => result.status === 'fulfilled' ? result.value : [])
  const lookupIncomplete = results.some(result => result.status === 'rejected')
  return res.status(lookupIncomplete && !files.length ? 503 : 200).json({ files, lookupIncomplete })
}
