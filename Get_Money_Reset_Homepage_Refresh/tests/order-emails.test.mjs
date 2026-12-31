// Run with: npm test. Stripe, Resend, and Mailchimp are all stand-ins, so nothing is charged or sent.
import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import { beforeEach, test } from 'node:test'

Object.assign(process.env, {
  CHECKOUT_ORIGIN: 'https://www.getmoneyreset.com', STRIPE_SECRET_KEY: 'sk', STRIPE_WEBHOOK_SECRET: 'whsec_test', RESEND_API_KEY: 're_test',
  MAILCHIMP_API_KEY: 'key-us1', MAILCHIMP_AUDIENCE_ID: 'aud', BUDGETING_SYSTEM_PRICE_CENTS: '2495'
})
const { POST } = await import('../api/stripe-webhook.js')
const { orderEmail } = await import('../server/order-email.mjs')

let session, calls, fail
globalThis.fetch = async (url, options = {}) => {
  const host = new URL(url).host
  calls.push({ host, url, method: options.method ?? 'GET', headers: options.headers, body: options.body })
  if (fail === host) return new Response('{}', { status: 500 })
  if (host === 'api.stripe.com') return Response.json(session)
  if (host.endsWith('mailchimp.com')) return new Response(null, { status: 204 })
  return Response.json({ id: 'email_1' })
}
beforeEach(() => {
  calls = []; fail = ''
  session = {
    id: 'cs_test_abc', mode: 'payment', status: 'complete', payment_status: 'paid', amount_total: 1190, currency: 'usd', created: Math.floor(Date.now() / 1000) - 5,
    metadata: { product: 'GMR-1006', order_bump: 'GMR-1007' }, customer_details: { email: 'Buyer@Example.com' },
    payment_intent: { id: 'pi_123', latest_charge: { paid: true, amount_refunded: 0, disputed: false } }
  }
})
const send = (type = 'checkout.session.completed', { secret = 'whsec_test', time = Math.floor(Date.now() / 1000) } = {}) => {
  const payload = JSON.stringify({ type, data: { object: { id: session.id, metadata: session.metadata, payment_status: session.payment_status } } })
  const signature = createHmac('sha256', secret).update(`${time}.${payload}`).digest('hex')
  return POST(new Request('https://x.test/', { method: 'POST', body: payload, headers: { 'stripe-signature': `t=${time},v1=${signature}` } }))
}
const to = host => calls.filter(call => call.host === host)

test('rejects forged and old requests without calling anyone', async () => {
  assert.equal((await send(undefined, { secret: 'wrong' })).status, 400)
  assert.equal((await send(undefined, { time: Math.floor(Date.now() / 1000) - 900 })).status, 400)
  assert.equal(calls.length, 0)
})

test('emails the buyer one link that covers the kit and the add-on', async () => {
  assert.equal((await send()).status, 200)
  const [email] = to('api.resend.com')
  const body = JSON.parse(email.body)
  assert.deepEqual(body.to, ['Buyer@Example.com'])
  assert.equal(body.reply_to, 'operations@getmoneyreset.com')
  assert.equal(email.headers['Idempotency-Key'], 'order-cs_test_abc')
  assert.match(body.text, /starter-kit-access\/\?session_id=cs_test_abc\n/)
  assert.match(body.text, /\$11\.90 USD/)
  assert.match(body.text, /Budgeting & Savings Spreadsheet/)
  assert.ok(to('api.stripe.com').some(call => call.method === 'POST' && call.body.get('metadata[order_email]') === 'sent'))
})

test('sends nothing for refunded, unpaid, already emailed, or unrelated orders', async () => {
  session.payment_intent.latest_charge.amount_refunded = 1190
  await send(); assert.equal(to('api.resend.com').length, 0)
  session.payment_intent.latest_charge.amount_refunded = 0
  session.payment_status = 'unpaid'
  await send(); assert.equal(to('api.resend.com').length, 0)
  session.payment_status = 'paid'; session.metadata.order_email = 'sent'
  await send(); assert.equal(to('api.resend.com').length, 0)
  session.metadata = { product: 'something-else' }
  assert.equal((await send()).status, 200); assert.equal(to('api.resend.com').length, 0)
  assert.equal((await send('charge.refunded')).status, 200)
})

test('asks Stripe to try again when a service is down', async () => {
  for (const host of ['api.stripe.com', 'api.resend.com', 'us1.api.mailchimp.com']) {
    fail = host
    assert.equal((await send()).status, 500, host)
  }
})

test('only adds buyers to the marketing list when they checked the box', async () => {
  await send()
  assert.deepEqual(to('us1.api.mailchimp.com').map(call => call.method), ['POST'])
  assert.deepEqual(JSON.parse(to('us1.api.mailchimp.com')[0].body).tags.map(tag => tag.name),
    ['GMR | STATUS | CUSTOMER', 'GMR | PRODUCT | FRUGAL-STARTER-KIT', 'GMR | FAMILY | BUDGETING', 'GMR | PRODUCT | BUDGET-SPREADSHEET'])
  calls = []; session.metadata.marketing_opt_in = 'yes'
  await send()
  const [added] = to('us1.api.mailchimp.com')
  assert.equal(added.method, 'PUT')
  assert.deepEqual(JSON.parse(added.body), { email_address: 'buyer@example.com', status_if_new: 'subscribed' })
})

test('uses the right link for the Budgeting System and leaves the guarantee off courses', async () => {
  const order = { session: { ...session, amount_total: 2495 }, origin: process.env.CHECKOUT_ORIGIN }
  assert.match(orderEmail({ ...order, item: { sku: 'GMR-1008', name: 'x' } }).text, /offer=GMR-1008/)
  assert.match(orderEmail({ ...order, item: { sku: 'catalog-9', name: 'Bill Calendar', family: 2 } }).text, /within 14 days/)
  assert.doesNotMatch(orderEmail({ ...order, item: { sku: 'catalog-28', name: '30-Day Money Reset', family: 6 } }).text, /within 14 days/)
})
