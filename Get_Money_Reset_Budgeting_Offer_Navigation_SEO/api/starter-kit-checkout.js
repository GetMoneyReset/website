import { campaignParams, checklistFunnel, starterKitFunnel, offerPlacements } from '../assets/funnel-tracking.js'
import { budgetingSystemPath, starterKitPath, starterKitRetryPath } from '../content/funnel-routes.mjs'
import { budgetingSystem, budgetingSystemPrice, cookieName, product, protectResponse, readOrderCookie, spreadsheet, stripe, verifyPurchase } from '../server/starter-kit.mjs'

export default async function checkout(req, res) {
  protectResponse(res)
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).end()
  }
  const origin = process.env.CHECKOUT_ORIGIN
  if (!origin || req.headers.origin !== origin) return res.status(403).end()
  if (process.env.ENABLE_STARTER_KIT_CHECKOUT !== 'true' || !process.env.STRIPE_SECRET_KEY ||
      !process.env.BLOB_READ_WRITE_TOKEN || !process.env.STARTER_KIT_BLOB_PATH) return res.redirect(303, starterKitRetryPath)

  const body = typeof req.body === 'string' ? new URLSearchParams(req.body) : req.body
  const get = key => body instanceof URLSearchParams ? body.get(key) : body?.[key]
  const isPostSale = get('offer') === budgetingSystem.sku
  const item = isPostSale ? budgetingSystem : product
  const cents = isPostSale ? budgetingSystemPrice() : product.cents
  const addSpreadsheet = !isPostSale && get('order_bump') === spreadsheet.sku
  if (addSpreadsheet && !process.env.STARTER_KIT_SPREADSHEET_BLOB_PATH) {
    return res.redirect(303, starterKitRetryPath)
  }
  const placement = get('offer_placement')
  const fromChecklist = get('funnel_id') === checklistFunnel && offerPlacements.includes(placement)
  const campaign = campaignParams(body)
  const attribution = new URLSearchParams(campaign)
  attribution.set('funnel_id', fromChecklist ? checklistFunnel : starterKitFunnel)
  if (fromChecklist) attribution.set('offer_placement', placement)

  const form = new URLSearchParams({
    mode: 'payment',
    'payment_method_types[0]': 'card',
    'line_items[0][price_data][currency]': item.currency,
    'line_items[0][price_data][product_data][name]': item.name,
    'line_items[0][price_data][unit_amount]': String(cents),
    'line_items[0][quantity]': '1',
    'metadata[product]': item.sku,
    'payment_intent_data[metadata][product]': item.sku,
    success_url: origin + '/api/starter-kit-access?session_id={CHECKOUT_SESSION_ID}' +
      (isPostSale ? '&offer=' + budgetingSystem.sku : ''),
    cancel_url: origin + (isPostSale ? budgetingSystemPath : starterKitPath + '?' + attribution)
  })
  if (addSpreadsheet) {
    form.set('line_items[1][price_data][currency]', product.currency)
    form.set('line_items[1][price_data][product_data][name]', spreadsheet.name)
    form.set('line_items[1][price_data][unit_amount]', String(spreadsheet.cents))
    form.set('line_items[1][quantity]', '1')
    form.set('metadata[order_bump]', spreadsheet.sku)
    form.set('payment_intent_data[metadata][order_bump]', spreadsheet.sku)
  }
  if (!attribution.has('utm_source')) attribution.set('utm_source', 'direct')
  for (const [key, value] of attribution) {
    form.set(`metadata[${key}]`, value)
    form.set(`payment_intent_data[metadata][${key}]`, value)
  }
  try {
    if (isPostSale) {
      if (!cents || !process.env.BUDGETING_SYSTEM_WORKBOOK_BLOB_PATH?.trim() ||
          !process.env.BUDGETING_SYSTEM_SPREADSHEET_BLOB_PATH?.trim() ||
          !await verifyPurchase(readOrderCookie(req, cookieName))) {
        return res.redirect(303, starterKitRetryPath)
      }
      form.set('metadata[offer_price_cents]', String(cents))
      form.set('metadata[offer_placement]', 'starter_kit_post_purchase')
      form.set('payment_intent_data[metadata][offer_placement]', 'starter_kit_post_purchase')
    }
    const session = await stripe('', form)
    const url = new URL(session.url)
    if (url.origin !== 'https://checkout.stripe.com') throw new Error('Unexpected checkout host')
    return res.redirect(303, url.href)
  } catch {
    return res.redirect(303, starterKitRetryPath)
  }
}
