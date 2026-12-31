import { createHmac, timingSafeEqual } from 'node:crypto'
import catalog from '../content/catalog.json' with { type: 'json' }
import { catalogOffer } from '../server/catalog-checkout.mjs'
import { updateBuyer } from '../server/mailchimp.mjs'
import { sendOrderEmail } from '../server/order-email.mjs'
import { postSaleOffer, product, sessionPattern, stripe, verifyPurchase } from '../server/starter-kit.mjs'

const reply = status => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } })

export function signatureIsValid(payload, header, secret, now = Date.now() / 1000) {
  const parts = (header ?? '').split(',').map(part => part.trim().split('='))
  const time = parts.find(([name]) => name === 't')?.[1]
  if (!/^\d+$/.test(time ?? '') || Math.abs(now - Number(time)) > 300) return false
  const expected = createHmac('sha256', secret).update(`${time}.${payload}`).digest()
  return parts.some(([name, value]) => {
    if (name !== 'v1' || !/^[a-f0-9]{64}$/.test(value ?? '')) return false
    return timingSafeEqual(Buffer.from(value, 'hex'), expected)
  })
}

// Stripe calls this after a payment. It emails the buyer their download link through Resend, then updates Mailchimp.
// Any answer other than 2xx makes Stripe try again later, so temporary failures return 500.
export async function POST(request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim()
  const origin = process.env.CHECKOUT_ORIGIN
  if (!secret || !origin || !process.env.RESEND_API_KEY || !process.env.STRIPE_SECRET_KEY) return reply(503)
  const payload = await request.text()
  if (!signatureIsValid(payload, request.headers.get('stripe-signature'), secret)) return reply(400)

  let event
  try { event = JSON.parse(payload) } catch { return reply(400) }
  if (!['checkout.session.completed', 'checkout.session.async_payment_succeeded'].includes(event?.type)) return reply(200)
  const { id, metadata, payment_status: paid } = event.data?.object ?? {}
  const sku = metadata?.product
  const item = sku === product.sku ? product : postSaleOffer(sku) ?? catalogOffer(sku)
  if (!item || paid !== 'paid' || !sessionPattern.test(id ?? '')) return reply(200)

  try {
    // Check the order with Stripe directly instead of trusting the event's contents.
    const purchase = await verifyPurchase(id, item)
    if (!purchase) {
      console.error('Paid order did not pass verification, so no email was sent. Product', item.sku)
      return reply(200)
    }
    const { session, hasSpreadsheet } = purchase
    const email = session.customer_details?.email
    if (!email) {
      console.error('Paid order has no email address. Product', item.sku)
      return reply(200)
    }
    if (session.metadata.order_email !== 'sent') {
      await sendOrderEmail(email, { item, session, hasSpreadsheet, origin })
      // Remember it on the order, so a retry days later doesn't email the buyer twice.
      await stripe('/' + id, new URLSearchParams({ 'metadata[order_email]': 'sent' })).catch(() => {})
    }
    const productId = item.id ?? Number(item.sku.slice(-4)) - 1000
    const ids = [productId, ...(hasSpreadsheet ? [7] : [])]
    await updateBuyer({ email, products: catalog.filter(entry => ids.includes(entry.id)), optedIn: session.metadata.marketing_opt_in === 'yes' })
    return reply(200)
  } catch (error) {
    console.error('Order email or list update failed:', error.message)
    return reply(500)
  }
}
