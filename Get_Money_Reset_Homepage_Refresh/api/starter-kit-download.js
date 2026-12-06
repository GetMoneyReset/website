import { catalogOffer } from '../server/catalog-checkout.mjs'
import { get } from '@vercel/blob'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { downloadRecoveryPath } from '../content/funnel-routes.mjs'
import { budgetingSystem, cookieName, product, protectResponse, readOrderCookie, roommateToolkit, verifyPurchase } from '../server/starter-kit.mjs'

export default async function download(req, res) {
  protectResponse(res)
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).end()
  }
  const catalogItem = catalogOffer(req.query?.sku)
  const index = req.query?.index
  if (req.query?.sku !== undefined && (!catalogItem || typeof index !== 'string' || !/^\d{1,2}$/.test(index))) {
    return res.redirect(303, downloadRecoveryPath)
  }
  const requestedFile = req.query?.file
  const isPostSale = requestedFile === 'budgeting-workbook' || requestedFile === 'budgeting-spreadsheet'
  const isRoommate = requestedFile === 'roommate-toolkit'
  const item = catalogItem ?? (isRoommate ? roommateToolkit : isPostSale ? budgetingSystem : product)
  const isSpreadsheet = requestedFile === 'spreadsheet' || requestedFile === 'budgeting-spreadsheet'
  const pathnames = {
    'budgeting-workbook': process.env.BUDGETING_SYSTEM_WORKBOOK_BLOB_PATH,
    'budgeting-spreadsheet': process.env.BUDGETING_SYSTEM_SPREADSHEET_BLOB_PATH,
    'roommate-toolkit': process.env.ROOMMATE_TOOLKIT_BLOB_PATH,
    spreadsheet: process.env.STARTER_KIT_SPREADSHEET_BLOB_PATH
  }
  const pathname = catalogItem ? catalogItem.files[Number(index)] : requestedFile === undefined ? process.env.STARTER_KIT_BLOB_PATH :
    (typeof requestedFile === 'string' && Object.hasOwn(pathnames, requestedFile) ? pathnames[requestedFile] : undefined)
  const id = readOrderCookie(req, item.cookie ?? cookieName)
  try {
    const purchase = await verifyPurchase(id, item)
    if (!purchase || !pathname || (requestedFile === 'spreadsheet' && !purchase.hasSpreadsheet)) {
      return res.redirect(303, downloadRecoveryPath)
    }
    const file = await get(pathname, {
      access: 'private', token: process.env.BLOB_READ_WRITE_TOKEN
    })
    if (file?.statusCode !== 200 || !file.stream) return res.redirect(303, downloadRecoveryPath)
    res.setHeader('Content-Type', catalogItem ? 'application/octet-stream' : isSpreadsheet
      ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      : 'application/pdf')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    const budgetingDisposition = isSpreadsheet
      ? 'attachment; filename="Complete_Personal_Budgeting_System.xlsx"'
      : "attachment; filename=Complete_Personal_Budgeting_System_Workbook.pdf; filename*=UTF-8''GMR-1008%20%E2%80%93%20V2%20%E2%80%93%20Complete_Personal_Budgeting_System_Workbook.pdf"
    const catalogFilename = catalogItem ? encodeURIComponent(pathname.split('/').at(-1)).replace(/['()*]/g, char => '%' + char.charCodeAt(0).toString(16)) : ''
    res.setHeader('Content-Disposition', catalogItem ? "attachment; filename*=UTF-8''" + catalogFilename : isRoommate
      ? 'attachment; filename="Complete_Roommate_Toolkit.pdf"'
      : isPostSale
      ? budgetingDisposition
      : isSpreadsheet
      ? 'attachment; filename="Advanced_Budgeting_Savings_Spreadsheet.xlsx"; filename*=UTF-8\'\'GMR-1007%E2%80%93%20Advanced_Budgeting_Savings_Spreadsheet.xlsx'
      : 'attachment; filename="Frugal-Living-Starter-Kit.pdf"')
    await pipeline(Readable.fromWeb(file.stream), res)
  } catch {
    if (!res.headersSent && !res.destroyed) return res.redirect(303, downloadRecoveryPath)
    res.destroy()
  }
}
