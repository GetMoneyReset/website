import { head } from '@vercel/blob'
import { detailsFor, isCourse, refundNote } from '../content/checkout-details.mjs'
import { catalogOnSale } from '../server/catalog-checkout.mjs'
import { createHash } from 'node:crypto'
import { campaignParams, checklistFunnel, starterKitFunnel, offerPlacements } from '../assets/funnel-tracking.js'
import { orderStatusPath, budgetingSystemPath, roommateToolkitPath, starterKitPath, starterKitRetryPath } from '../content/funnel-routes.mjs'
import { budgetingSystem, budgetingSystemPrice, cookieName, postSaleOffer, product, protectResponse, readOrderCookie, roommateToolkit, roommateToolkitPrice, spreadsheet, stripe, verifyPurchase } from '../server/starter-kit.mjs'

// Temporary launch check: confirms the uploaded files are the approved versions.
const launchSizes = {
  '30-Day-Spending-Reduction-Challenge-Spreadsheet.xlsx': 93407,
  '30-Day-Spending-Reduction-Challenge-Workbook.pdf': 419370,
  'Bill-Calendar-Payment-Organizer-Spreadsheet.xlsx': 377714,
  'Bill-Calendar-Payment-Organizer-Workbook.pdf': 410441,
  'Irregular-Income-Budgeting-Toolkit-Spreadsheet.xlsx': 86906,
  'Irregular-Income-Budgeting-Toolkit-Workbook.pdf': 395109,
  'Money-Reset-Meal-System-Spreadsheet.xlsx': 102262,
  'Money-Reset-Meal-System-Workbook.pdf': 924876,
  'Subscription-Expense-Audit-Kit-Spreadsheet.xlsx': 98151,
  'Subscription-Expense-Audit-Kit-Workbook.pdf': 471073
}

export default async function checkout(req, res) {
  protectResponse(res)
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).end()
  }
  const origin = process.env.CHECKOUT_ORIGIN
  if (!origin || req.headers.origin !== origin) return res.status(403).end()
  if (!process.env.STRIPE_SECRET_KEY || !process.env.BLOB_READ_WRITE_TOKEN) return res.redirect(303, starterKitRetryPath)

  const body = typeof req.body === 'string' ? new URLSearchParams(req.body) : req.body
  const get = key => body instanceof URLSearchParams ? body.get(key) : body?.[key]
  const offer = get('offer')
  const catalogItem = catalogOnSale.find(entry => entry.sku === offer)
  if (!catalogItem && (process.env.ENABLE_STARTER_KIT_CHECKOUT !== 'true' || !process.env.STARTER_KIT_BLOB_PATH)) {
    return res.redirect(303, starterKitRetryPath)
  }
  const selectedOffer = catalogItem ?? postSaleOffer(offer)
  if (offer && !selectedOffer) return res.redirect(303, starterKitRetryPath)
  const item = selectedOffer ?? product
  const isPostSale = Boolean(selectedOffer)
  const isRoommate = item === roommateToolkit
  // The Budgeting System is sold on its product page ("direct") and on its own campaign page ("funnel").
  const source = item === budgetingSystem && ['direct', 'funnel'].includes(get('offer_source')) ? get('offer_source') : ''
  const cents = catalogItem ? catalogItem.cents : isRoommate ? roommateToolkitPrice() : isPostSale ? budgetingSystemPrice() : product.cents
  const offerPath = catalogItem ? `/products/${catalogItem.slug}/` : isRoommate ? roommateToolkitPath :
    source === 'direct' ? '/products/complete-personal-budgeting-system/' : budgetingSystemPath
  const addSpreadsheet = !isPostSale && get('order_bump') === spreadsheet.sku
  if (addSpreadsheet && !process.env.STARTER_KIT_SPREADSHEET_BLOB_PATH) {
    return res.redirect(303, starterKitRetryPath)
  }
  const placement = get('offer_placement')
  const fromChecklist = get('funnel_id') === checklistFunnel && offerPlacements.includes(placement)
  const campaign = campaignParams(body)
  const attribution = new URLSearchParams(campaign)
  attribution.set('funnel_id', catalogItem?.slug ?? (source ? 'complete-personal-budgeting-system' : fromChecklist ? checklistFunnel : starterKitFunnel))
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
      (isPostSale ? '&offer=' + item.sku : ''),
    cancel_url: origin + (isPostSale ? offerPath + (source === 'funnel' && campaign.size ? '?' + campaign : '') : starterKitPath + '?' + attribution)
  })
  // Shown on the Stripe page, so buyers can see what they're paying for.
  const describe = (index, entry) => {
    const details = detailsFor(entry)
    if (!details) return
    form.set(`line_items[${index}][price_data][product_data][description]`, details.description)
    form.set(`line_items[${index}][price_data][product_data][images][0]`, origin + details.image)
  }
  describe(0, item)
  if (!isCourse(item)) form.set('custom_text[submit][message]', refundNote)
  if (addSpreadsheet) {
    form.set('line_items[1][price_data][currency]', product.currency)
    form.set('line_items[1][price_data][product_data][name]', spreadsheet.name)
    form.set('line_items[1][price_data][unit_amount]', String(spreadsheet.cents))
    form.set('line_items[1][quantity]', '1')
    describe(1, spreadsheet)
    form.set('metadata[order_bump]', spreadsheet.sku)
    form.set('payment_intent_data[metadata][order_bump]', spreadsheet.sku)
  }
  if (get('marketing_opt_in') === 'yes') form.set('metadata[marketing_opt_in]', 'yes')
  if (!attribution.has('utm_source')) attribution.set('utm_source', 'direct')
  for (const [key, value] of attribution) {
    form.set(`metadata[${key}]`, value)
    form.set(`payment_intent_data[metadata][${key}]`, value)
  }
  try {
    if (catalogItem) {
      if (await verifyPurchase(readOrderCookie(req, item.cookie), item)) return res.redirect(303, orderStatusPath)
      // Never take a payment for a file that isn't in storage. head() throws when one is missing.
      const stored = await Promise.all(catalogItem.files.map(path => head(path, { token: process.env.BLOB_READ_WRITE_TOKEN })))
      if (stored.some((file, index) => !file.size || launchSizes[catalogItem.files[index]] !== file.size)) return res.redirect(303, starterKitRetryPath)
      form.set('metadata[offer_price_cents]', String(cents))
      form.set('metadata[file_revision]', catalogItem.fileRevision)
    } else if (isPostSale) {
      const filesConfigured = isRoommate ? Boolean(process.env.ROOMMATE_TOOLKIT_BLOB_PATH?.trim()) :
        Boolean(process.env.BUDGETING_SYSTEM_WORKBOOK_BLOB_PATH?.trim() && process.env.BUDGETING_SYSTEM_SPREADSHEET_BLOB_PATH?.trim())
      if (!cents || !filesConfigured) return res.redirect(303, starterKitRetryPath)
      if (await verifyPurchase(readOrderCookie(req, item.cookie), item)) return res.redirect(303, orderStatusPath)
      if (isRoommate && !await verifyPurchase(readOrderCookie(req, budgetingSystem.cookie), budgetingSystem)) {
        return res.redirect(303, orderStatusPath)
      }
      // Starter Kit buyers are sent to the same campaign page, so check for their order to tell the two apart.
      const afterStarterKit = source === 'funnel' && await verifyPurchase(readOrderCookie(req, cookieName), product).catch(() => null)
      const offerPlacement = isRoommate ? 'budgeting_system_post_purchase' : source && !afterStarterKit ? source : 'starter_kit_post_purchase'
      form.set('metadata[offer_price_cents]', String(cents))
      form.set('metadata[offer_placement]', offerPlacement)
      form.set('payment_intent_data[metadata][offer_placement]', offerPlacement)
    }
    const attempt = get('checkout_attempt')
    const idempotencyKey = typeof attempt === 'string' && /^[a-f0-9-]{36}$/i.test(attempt)
      ? 'gmr-' + createHash('sha256').update(attempt).update(form.toString()).digest('hex')
      : undefined
    const session = await stripe('', form, idempotencyKey)
    const url = new URL(session.url)
    if (url.origin !== 'https://checkout.stripe.com') throw new Error('Unexpected checkout host')
    return res.redirect(303, url.href)
  } catch {
    return res.redirect(303, starterKitRetryPath)
  }
}
