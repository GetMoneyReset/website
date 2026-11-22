import { get } from '@vercel/blob'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { starterKitRetryPath } from '../content/funnel-routes.mjs'
import { cookieName, protectResponse, verifyPurchase } from '../server/starter-kit.mjs'

export default async function download(req, res) {
  protectResponse(res)
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).end()
  }
  const id = req.headers.cookie?.split(';').map(value => value.trim())
    .find(value => value.startsWith(cookieName + '='))?.slice(cookieName.length + 1)
  try {
    const purchase = await verifyPurchase(id)
    const isSpreadsheet = req.query?.file === 'spreadsheet'
    const pathname = isSpreadsheet ? process.env.STARTER_KIT_SPREADSHEET_BLOB_PATH : process.env.STARTER_KIT_BLOB_PATH
    if (!purchase || !pathname || (isSpreadsheet && !purchase.hasSpreadsheet)) {
      return res.redirect(303, starterKitRetryPath)
    }
    const file = await get(pathname, {
      access: 'private', token: process.env.BLOB_READ_WRITE_TOKEN
    })
    if (file?.statusCode !== 200 || !file.stream) return res.redirect(303, starterKitRetryPath)
    res.setHeader('Content-Type', isSpreadsheet
      ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      : 'application/pdf')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Content-Disposition', isSpreadsheet
      ? 'attachment; filename="Advanced_Budgeting_Savings_Spreadsheet.xlsx"; filename*=UTF-8\'\'GMR-1007%E2%80%93%20Advanced_Budgeting_Savings_Spreadsheet.xlsx'
      : 'attachment; filename="Frugal-Living-Starter-Kit.pdf"')
    await pipeline(Readable.fromWeb(file.stream), res)
  } catch {
    if (!res.headersSent && !res.destroyed) return res.redirect(303, starterKitRetryPath)
    res.destroy()
  }
}
