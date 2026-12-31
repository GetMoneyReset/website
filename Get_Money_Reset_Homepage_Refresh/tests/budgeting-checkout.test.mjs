// Run with: npm test. Stripe is a stand-in, so no checkout is created.
import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'

const origin = 'https://www.getmoneyreset.com'
Object.assign(process.env, {
  CHECKOUT_ORIGIN: origin, STRIPE_SECRET_KEY: 'sk', BLOB_READ_WRITE_TOKEN: 'blob', ENABLE_STARTER_KIT_CHECKOUT: 'true', STARTER_KIT_BLOB_PATH: 'kit.pdf',
  BUDGETING_SYSTEM_PRICE_CENTS: '2495', BUDGETING_SYSTEM_WORKBOOK_BLOB_PATH: 'a.pdf', BUDGETING_SYSTEM_SPREADSHEET_BLOB_PATH: 'b.xlsx'
})
const { default: checkout } = await import('../api/starter-kit-checkout.js')

let created, paidOrder
globalThis.fetch = async (url, options = {}) => {
  if (options.method === 'POST' || options.body) {
    created = new URLSearchParams(options.body)
    return Response.json({ url: 'https://checkout.stripe.com/c/pay/cs_test_new' })
  }
  return paidOrder ? Response.json(paidOrder) : new Response('{}', { status: 500 })
}
beforeEach(() => { created = undefined; paidOrder = undefined })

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
