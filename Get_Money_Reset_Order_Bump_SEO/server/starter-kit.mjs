export const product = { sku: 'GMR-1006', name: 'Frugal Living Starter Kit', cents: 795, currency: 'usd' }
export const spreadsheet = {
  sku: 'GMR-1007',
  name: 'Advanced Budgeting & Savings Spreadsheet',
  cents: 395
}
export const cookieName = '__Host-gmr-starter-kit'
export const accessSeconds = 7 * 24 * 60 * 60
export const sessionPattern = /^cs_(?:test|live)_[A-Za-z0-9]{1,200}$/

export async function stripe(path, form) {
  const response = await fetch(`https://api.stripe.com/v1/checkout/sessions${path}`, {
    method: form ? 'POST' : 'GET',
    headers: {
      Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`,
      ...(form ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {})
    },
    body: form,
    signal: AbortSignal.timeout(10000)
  })
  if (!response.ok) throw new Error('Stripe Checkout request failed')
  return response.json()
}

export async function verifyPurchase(id) {
  if (typeof id !== 'string' || !sessionPattern.test(id)) return false
  const session = await stripe('/' + id + '?expand[]=payment_intent.latest_charge')
  const charge = session.payment_intent?.latest_charge
  const age = Math.floor(Date.now() / 1000) - session.created
  const hasSpreadsheet = session.metadata?.order_bump === spreadsheet.sku
  const expectedTotal = product.cents + (hasSpreadsheet ? spreadsheet.cents : 0)
  const valid = session.id === id && session.mode === 'payment' && session.status === 'complete' &&
    session.payment_status === 'paid' && session.amount_total === expectedTotal &&
    session.currency === product.currency && session.metadata?.product === product.sku &&
    age >= 0 && age < accessSeconds && charge?.paid === true &&
    charge.amount_refunded === 0 && charge.disputed === false
  return valid ? { hasSpreadsheet } : false
}

export function protectResponse(res) {
  res.setHeader('Cache-Control', 'private, no-store')
  res.setHeader('Referrer-Policy', 'no-referrer')
  res.setHeader('X-Robots-Tag', 'noindex, nofollow')
}
