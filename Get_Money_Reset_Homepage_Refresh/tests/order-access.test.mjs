// Run with: npm test. Stripe is a stand-in. Checks where buyers land after paying, and that each sale is counted once.
import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'

process.env.STRIPE_SECRET_KEY = 'sk'
const { default: access } = await import('../api/starter-kit-access.js')
const { catalogProducts } = await import('../server/catalog-checkout.mjs')
const item = catalogProducts.find(entry => entry.approved)

let session, failUpdate, slowUpdate
globalThis.fetch = async (url, options = {}) => {
  if (options.method !== 'POST') return Response.json(session)
  if (slowUpdate) await new Promise(resolve => setTimeout(resolve, 4000))
  if (failUpdate) return new Response('{}', { status: 500 })
  for (const [key, value] of options.body) session.metadata[key.slice(9, -1)] = value
  return Response.json(session)
}
const order = (id, metadata, total) => ({
  id, mode: 'payment', status: 'complete', payment_status: 'paid', amount_total: total, currency: 'usd', created: Math.floor(Date.now() / 1000) - 5,
  metadata, payment_intent: { latest_charge: { paid: true, amount_refunded: 0, disputed: false } }
})
beforeEach(() => {
  failUpdate = slowUpdate = false
  session = order('cs_live_abc', { product: item.sku, offer_price_cents: String(item.cents), file_revision: item.fileRevision, utm_source: 'meta', utm_content: 'challenge' }, item.cents)
})
async function open(offer) {
  const result = { headers: {} }
  const res = { setHeader(name, value) { result.headers[name] = value }, status(code) { result.code = code; return res }, end() {}, redirect(code, to) { Object.assign(result, { code, to }) } }
  await access({ method: 'GET', query: { session_id: session.id, ...(offer ? { offer } : {}) }, headers: {} }, res)
  return result
}

test('marks a new sale with its product and ad, but only the first time', async () => {
  const first = await open(item.sku)
  assert.equal(first.to, `/order/status/?order=${item.sku}&via=meta&ad=challenge`)
  assert.match(first.headers['Set-Cookie'], /cs_live_abc/)
  assert.equal((await open(item.sku)).to, '/order/status/')
})

test('still opens the order when the sale cannot be marked', async () => {
  failUpdate = true
  const result = await open(item.sku)
  assert.equal(result.to, '/order/status/')
  assert.match(result.headers['Set-Cookie'], /cs_live_abc/)
})

test('does not keep the buyer waiting when Stripe is slow to answer', async () => {
  slowUpdate = true
  const start = Date.now()
  assert.equal((await open(item.sku)).to, '/order/status/')
  assert.ok(Date.now() - start < 3000)
})

test('does not count test orders, and drops campaign values that are not plain names', async () => {
  session.id = 'cs_test_abc'
  assert.equal((await open(item.sku)).to, '/order/status/')
  session.id = 'cs_live_abc'
  session.metadata.utm_content = 'buyer@example.com'
  assert.equal((await open(item.sku)).to, `/order/status/?order=${item.sku}&via=meta`)
})

test('keeps the spreadsheet download for Starter Kit buyers who added it', async () => {
  session = order('cs_live_kit', { product: 'GMR-1006', order_bump: 'GMR-1007' }, 1190)
  const query = new URL((await open()).to, 'https://x.test').searchParams
  assert.equal(query.get('spreadsheet'), '1')
  assert.equal(query.get('order'), 'GMR-1006')
  assert.match((await open()).to, /\?spreadsheet=1$/)
})
