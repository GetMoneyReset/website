export const product = { sku: 'GMR-1006', name: 'Frugal Living Starter Kit', cents: 795, currency: 'usd' }
export const spreadsheet = {
  sku: 'GMR-1007',
  name: 'Advanced Budgeting & Savings Spreadsheet',
  cents: 395
}
export const budgetingSystem = {
  sku: 'GMR-1008',
  name: 'Complete Personal Budgeting System',
  currency: 'usd',
  cookie: '__Host-gmr-budgeting-system'
}

export const roommateToolkit = {
  sku: 'GMR-1024',
  name: 'Complete Roommate Toolkit',
  currency: 'usd',
  cookie: '__Host-gmr-roommate-toolkit'
}

export function postSaleOffer(sku) {
  return [budgetingSystem, roommateToolkit].find(item => item.sku === sku)
}

export function roommateToolkitPrice() {
  const value = process.env.ROOMMATE_TOOLKIT_PRICE_CENTS
  return /^\d{2,5}$/.test(value ?? '') && Number(value) >= 50 ? Number(value) : 0
}

export function budgetingSystemPrice() {
  const value = process.env.BUDGETING_SYSTEM_PRICE_CENTS
  return /^\d{2,5}$/.test(value ?? '') && Number(value) >= 50 ? Number(value) : 0
}

export function readOrderCookie(req, name) {
  return req.headers.cookie?.split(';').map(value => value.trim())
    .find(value => value.startsWith(name + '='))?.slice(name.length + 1)
}

export const cookieName = '__Host-gmr-starter-kit'
export const accessSeconds = 7 * 24 * 60 * 60
export const sessionPattern = /^cs_(?:test|live)_[A-Za-z0-9]{1,200}$/

export async function stripe(path, form, idempotencyKey) {
  const response = await fetch(`https://api.stripe.com/v1/checkout/sessions${path}`, {
    method: form ? 'POST' : 'GET',
    headers: {
      Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`,
      ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}),
      ...(form ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {})
    },
    body: form,
    signal: AbortSignal.timeout(10000)
  })
  if (!response.ok) throw new Error('Stripe Checkout request failed')
  return response.json()
}

export async function verifyPurchase(id, item = product) {
  if (typeof id !== 'string' || !sessionPattern.test(id)) return false
  const session = await stripe('/' + id + '?expand[]=payment_intent.latest_charge')
  const charge = session.payment_intent?.latest_charge
  const age = Math.floor(Date.now() / 1000) - session.created
  const hasSpreadsheet = item === product && session.metadata?.order_bump === spreadsheet.sku
  const expectedTotal = item !== product
    ? Number(session.metadata?.offer_price_cents)
    : product.cents + (hasSpreadsheet ? spreadsheet.cents : 0)
  const valid = session.id === id && session.mode === 'payment' && session.status === 'complete' &&
    session.payment_status === 'paid' && Number.isSafeInteger(expectedTotal) && expectedTotal >= 50 && session.amount_total === expectedTotal &&
    session.currency === item.currency && session.metadata?.product === item.sku &&
    (!item.fileRevision || item.fileRevision === session.metadata?.file_revision) &&
    age >= 0 && age < accessSeconds && charge?.paid === true &&
    charge.amount_refunded === 0 && charge.disputed === false
  return valid ? { hasSpreadsheet, session } : false
}

export function protectResponse(res) {
  res.setHeader('Cache-Control', 'private, no-store')
  res.setHeader('Referrer-Policy', 'no-referrer')
  res.setHeader('X-Robots-Tag', 'noindex, nofollow')
}
