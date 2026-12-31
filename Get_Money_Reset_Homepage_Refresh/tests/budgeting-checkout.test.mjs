// Run with: npm test. Stripe and Blob storage are stand-ins, so no checkout is created.
import assert from 'node:assert/strict'
import { after, beforeEach, test } from 'node:test'
import { startStorage } from './storage.mjs'

const origin = 'https://www.getmoneyreset.com'
Object.assign(process.env, {
  CHECKOUT_ORIGIN: origin, STRIPE_SECRET_KEY: 'sk', BLOB_READ_WRITE_TOKEN: 'vercel_blob_rw_store_secret', VERCEL_BLOB_RETRIES: '0', STARTER_KIT_SPREADSHEET_BLOB_PATH: 's.xlsx', ENABLE_STARTER_KIT_CHECKOUT: 'true', STARTER_KIT_BLOB_PATH: 'kit.pdf',
  BUDGETING_SYSTEM_PRICE_CENTS: '2495', BUDGETING_SYSTEM_WORKBOOK_BLOB_PATH: 'a.pdf', BUDGETING_SYSTEM_SPREADSHEET_BLOB_PATH: 'b.xlsx'
})
const { default: checkout } = await import('../api/starter-kit-checkout.js')

const storage = await startStorage()
after(storage.close)
let created, paidOrder
globalThis.fetch = async (url, options = {}) => {
  if (options.method === 'POST' || options.body) {
    created = new URLSearchParams(options.body)
    return Response.json({ url: 'https://checkout.stripe.com/c/pay/cs_test_new' })
  }
  return paidOrder ? Response.json(paidOrder) : new Response('{}', { status: 500 })
}
beforeEach(() => { created = undefined; paidOrder = undefined; storage.missing = undefined })

async function order(fields, cookie) {
  const result = {}
  const res = { setHeader() {}, status(code) { result.code = code; return res }, end() {}, redirect(code, to) { Object.assign(result, { code, to }) } }
  await checkout({ method: 'POST', headers: { origin, cookie }, body: { offer: 'GMR-1008', ...fields } }, res)
  return result
}

test('a new visitor can buy from the campaign page without a Starter Kit order', async () => {
  const result = await order({ offer_source: 'funnel', utm_source: 'pinterest' })
  assert.equal(result.to, 'https://checkout.stripe.com/c/pay/cs_test_new')
  assert.equal(created.get('line_items[0][price_data][unit_amount]'), '2495')
  assert.equal(created.get('metadata[offer_placement]'), 'funnel')
  assert.equal(created.get('metadata[funnel_id]'), 'complete-personal-budgeting-system')
  assert.equal(created.get('cancel_url'), `${origin}/go/complete-personal-budgeting-system/?utm_source=pinterest`)
})

test('the product page keeps its own source and return page', async () => {
  await order({ offer_source: 'direct' })
  assert.equal(created.get('metadata[offer_placement]'), 'direct')
  assert.equal(created.get('cancel_url'), `${origin}/products/complete-personal-budgeting-system/`)
})

test('a Starter Kit buyer on the campaign page is recorded as a follow-up order', async () => {
  paidOrder = {
    id: 'cs_test_kit', mode: 'payment', status: 'complete', payment_status: 'paid', amount_total: 795, currency: 'usd', created: Math.floor(Date.now() / 1000) - 5,
    metadata: { product: 'GMR-1006' }, payment_intent: { id: 'pi_1', latest_charge: { paid: true, amount_refunded: 0, disputed: false } }
  }
  await order({ offer_source: 'funnel' }, '__Host-gmr-starter-kit=cs_test_kit')
  assert.equal(created.get('metadata[offer_placement]'), 'starter_kit_post_purchase')
})

test('a failed Starter Kit lookup does not block the sale', async () => {
  const result = await order({ offer_source: 'funnel' }, '__Host-gmr-starter-kit=cs_test_kit')
  assert.equal(result.to, 'https://checkout.stripe.com/c/pay/cs_test_new')
  assert.equal(created.get('metadata[offer_placement]'), 'funnel')
})

const kit = { offer: undefined }
const kitAndSpreadsheet = { offer: undefined, order_bump: 'GMR-1007' }

test('the Starter Kit can be bought with or without the spreadsheet', async () => {
  assert.equal((await order(kit)).to, 'https://checkout.stripe.com/c/pay/cs_test_new')
  assert.equal(created.has('line_items[1][quantity]'), false)
  assert.equal((await order(kitAndSpreadsheet)).to, 'https://checkout.stripe.com/c/pay/cs_test_new')
  assert.equal(created.get('line_items[1][price_data][unit_amount]'), '395')
})

test('no payment is taken when any file in the order is missing', async () => {
  const cases = [[kit, 'kit.pdf'], [kitAndSpreadsheet, 'kit.pdf'], [kitAndSpreadsheet, 's.xlsx'], [{ offer_source: 'direct' }, 'a.pdf'], [{ offer_source: 'funnel' }, 'b.xlsx']]
  for (const [fields, path] of cases) {
    storage.missing = path
    assert.equal((await order(fields)).to, '/go/frugal-living-starter-kit/checkout-help/', path)
    assert.equal(created, undefined, path)
  }
})

test('a missing spreadsheet does not stop someone buying the Starter Kit alone', async () => {
  storage.missing = 's.xlsx'
  assert.equal((await order(kit)).to, 'https://checkout.stripe.com/c/pay/cs_test_new')
})
