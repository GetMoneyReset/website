import { get } from '@vercel/blob'
import { catalogOnSale, incompleteCatalogProducts } from '../server/catalog-checkout.mjs'
import { budgetingSystemPrice, roommateToolkitPrice } from '../server/starter-kit.mjs'

const existingPaths = [
  'STARTER_KIT_BLOB_PATH', 'STARTER_KIT_SPREADSHEET_BLOB_PATH',
  'BUDGETING_SYSTEM_WORKBOOK_BLOB_PATH', 'BUDGETING_SYSTEM_SPREADSHEET_BLOB_PATH',
  'ROOMMATE_TOOLKIT_BLOB_PATH'
]
let failures = 0
function failed(message) {
  failures++
  console.error(message)
}

for (const item of incompleteCatalogProducts) {
  failed(`Catalog ${item.id} · ${item.name}: approve a USD price in cents and list all private file pathnames.`)
}
for (const key of [...existingPaths, 'BLOB_READ_WRITE_TOKEN', 'STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET', 'RESEND_API_KEY', 'CHECKOUT_ORIGIN']) {
  if (!process.env[key]?.trim()) failed(`Missing ${key}.`)
}
if (!budgetingSystemPrice()) failed('Missing or invalid BUDGETING_SYSTEM_PRICE_CENTS.')
if (!roommateToolkitPrice()) failed('Missing or invalid ROOMMATE_TOOLKIT_PRICE_CENTS.')

if (!failures && process.argv.includes('--verify-blob')) {
  const paths = new Set([...existingPaths.map(key => process.env[key]), ...catalogOnSale.flatMap(item => item.files)])
  for (const path of paths) {
    try {
      const result = await get(path, { access: 'private', token: process.env.BLOB_READ_WRITE_TOKEN })
      if (result?.statusCode !== 200 || !result.stream) throw new Error('Missing private file')
      await result.stream.cancel()
    } catch {
      failed(`Unable to open the private file at ${path}.`)
    }
  }
  if (!failures) console.log(`Verified ${paths.size} distinct private files.`)
}
if (!failures) console.log('Paid catalog configuration passed. Checkout, receipts, and customer delivery still require a deployed test.')
process.exitCode = failures ? 1 : 0
