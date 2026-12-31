import { catalogEmail, orderEmails } from '../content/order-emails.mjs'
import { isCourse } from '../content/checkout-details.mjs'
import { spreadsheet } from './starter-kit.mjs'

const support = 'operations@getmoneyreset.com'
const address = 'Get Money Reset LLC, 2520 Venture Oaks Way, Suite 120, Sacramento, CA 95833'
const escape = value => String(value).replace(/[&<>"']/g, character => `&#${character.charCodeAt(0)};`)

export function accessLink(origin, sessionId, sku) {
  const query = new URLSearchParams({ session_id: sessionId, ...(sku === 'GMR-1006' ? {} : { offer: sku }) })
  return `${origin}/api/starter-kit-access/?${query}`
}

export function orderEmail({ item, session, hasSpreadsheet, origin }) {
  const { subject, preview, title, body, files } = orderEmails[item.sku] ?? catalogEmail(item.name)
  const extra = hasSpreadsheet ? orderEmails[spreadsheet.sku] : { files: [] }
  const paragraphs = [body, extra.body].filter(Boolean)
  const allFiles = [...files, ...extra.files]
  const link = accessLink(origin, session.id, item.sku)
  const amount = new Intl.NumberFormat('en-US', { style: 'currency', currency: session.currency }).format(session.amount_total / 100)
  const order = `Order ${session.payment_intent.id} · ${amount} ${session.currency.toUpperCase()}`
  const deadline = 'The button works for 7 days, on any device. Save your files so you always have them.'
  const refund = isCourse(item) ? '' : 'If it’s not for you, email us within 14 days of buying it and we’ll refund what you paid.'
  const help = `Need help? Reply to this email or write to ${support}, and include your order number.`
  const reason = 'You’re getting this email because you bought something from Get Money Reset.'
  const text = [title, ...paragraphs, `Download your files: ${link}`, allFiles.map(file => `- ${file}`).join('\n'), deadline, order, refund, help, 'The Money Reset Team', `${reason}\n${address}`].filter(Boolean).join('\n\n')

  const font = 'font-family:Arial,Helvetica,sans-serif'
  const paragraph = (value, style = 'margin:0 0 16px') => `<p style="${style}">${value}</p>`
  const small = 'margin:0 0 12px;font-size:14px;line-height:1.6;color:#42536A'
  // Layout from templates/email.html in brand kit v1.0. It's a transactional email, so it has no offers and no unsubscribe link.
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(subject)}</title><style>@media only screen and (max-width:620px){.outer{width:100%!important}.inner{padding:24px 20px!important}}</style></head>
<body style="margin:0;padding:0;background-color:#F5F7FB"><div style="display:none;max-height:0;overflow:hidden">${escape(preview)}</div>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#F5F7FB"><tr><td align="center" style="padding:32px 12px">
<table class="outer" role="presentation" cellpadding="0" cellspacing="0" border="0" width="600" style="width:600px;max-width:100%;border:1px solid #D9E1EC;background:#FFFFFF;border-radius:14px">
<tr><td class="inner" style="padding:31px 42px 24px"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td bgcolor="#2C5FB3" width="44" height="44" align="center" valign="middle" style="width:44px;height:44px;border-radius:10px;color:#FFFFFF;${font};font-weight:700;font-size:34px;line-height:44px;letter-spacing:-2px">r.</td><td width="12">&nbsp;</td>
<td valign="middle" style="${font};font-size:23px;letter-spacing:-.8px;font-weight:700;color:#142B53">Get Money <span style="color:#2C5FB3">Reset</span></td></tr></table></td></tr>
<tr><td style="background-color:#D8EAFB;height:7px;font-size:1px;line-height:7px">&nbsp;</td></tr>
<tr><td class="inner" style="padding:33px 42px 22px;${font};font-size:16px;line-height:1.7;color:#1F2937">
<h1 style="margin:0 0 16px;font-size:24px;line-height:1.3;color:#142B53">${escape(title)}</h1>
${paragraphs.map(value => paragraph(escape(value))).join('')}
<ul style="margin:0 0 24px;padding-left:20px">${allFiles.map(file => `<li>${escape(file)}</li>`).join('')}</ul>
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" bgcolor="#2C5FB3" style="border-radius:12px"><a href="${escape(link)}" style="display:inline-block;padding:15px 25px;${font};font-size:16px;font-weight:700;text-decoration:none;color:#FFFFFF">Open my downloads</a></td></tr></table>
${paragraph(escape(deadline), small.replace('0 0 12px', '18px 0 24px'))}
<div style="border-top:1px solid #D9E1EC;padding-top:20px">${[order, refund, help].filter(Boolean).map(value => paragraph(escape(value), small)).join('')}</div>
${paragraph('The Money Reset Team', 'margin:16px 0')}</td></tr>
<tr><td class="inner" style="padding:22px 42px 26px;text-align:center;background:#F7FAFF;border-top:1px solid #D9E1EC;border-radius:0 0 14px 14px;${font};font-size:12px;line-height:1.7;color:#43536B">
${escape(reason)}<br>${escape(address)}<br><a href="${origin}/legal/privacy/" style="color:#2C5FB3">Privacy</a> &nbsp;|&nbsp; <a href="${origin}/legal/refunds/" style="color:#2C5FB3">Refund policy</a> &nbsp;|&nbsp; <a href="${origin}/support/" style="color:#2C5FB3">Support</a></td></tr>
</table></td></tr></table></body></html>`
  return { subject, html, text }
}

export async function sendOrderEmail(to, order) {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
      // Stripe can deliver the same event more than once. Resend drops a repeat with the same key for 24 hours.
      'Idempotency-Key': `order-${order.session.id}`
    },
    body: JSON.stringify({
      from: process.env.ORDER_EMAIL_FROM?.trim() || 'The Money Reset Team <noreply@getmoneyreset.com>',
      to: [to], reply_to: support, ...orderEmail(order)
    }),
    signal: AbortSignal.timeout(10000)
  })
  if (!response.ok) throw new Error(`Resend returned HTTP ${response.status}`)
}
