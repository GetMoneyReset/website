import { campaignParams } from '../assets/funnel-tracking.js'
import { checklistInboxPath as confirmation, checklistRetryPath as retry } from '../content/funnel-routes.mjs'

export default async function subscribe(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).end()
  }
  if (process.env.ENABLE_EMAIL_SIGNUP !== 'true') return res.redirect(303, retry)

  const origin = req.headers.origin
  const trustedOrigin = process.env.SIGNUP_ORIGIN ?? 'https://getmoneyreset.com'
  if (origin !== trustedOrigin) return res.status(403).end()

  const body = typeof req.body === 'string' ? new URLSearchParams(req.body) : null
  const campaign = campaignParams(body ?? req.body)
  const withCampaign = path => campaign.size ? `${path}?${campaign}` : path
  const tags = ['GMR 25-Day Checklist']
  const source = campaign.get('utm_source') ?? 'direct'
  const knownSources = ['direct', 'meta', 'facebook', 'instagram', 'pinterest', 'email', 'mailchimp', 'website']
  tags.push(`GMR Checklist Source: ${knownSources.includes(source) ? source : 'other'}`)
  const email = body ? body.get('email') : req.body?.email
  const trap = body ? body.get('website') : req.body?.website
  if (trap) return res.redirect(303, withCampaign(confirmation))
  if (typeof email !== 'string') return res.redirect(303, withCampaign(retry))

  const address = email.trim().toLowerCase()
  const validAddress = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (address.length > 254 || !validAddress.test(address)) return res.redirect(303, withCampaign(retry))

  const { MAILCHIMP_API_KEY: key, MAILCHIMP_AUDIENCE_ID: audience } = process.env
  const region = key?.split('-').at(-1)
  if (!key || !audience || !/^us\d+$/.test(region ?? '')) return res.redirect(303, withCampaign(retry))

  try {
    const response = await fetch(`https://${region}.api.mailchimp.com/3.0/lists/${encodeURIComponent(audience)}/members`, {
      method: 'POST',
      headers: {
        Authorization: 'Basic ' + Buffer.from('get-money-reset:' + key).toString('base64'),
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email_address: address, status: 'pending', tags }),
      signal: AbortSignal.timeout(8000)
    })
    if (response.ok) return res.redirect(303, withCampaign(confirmation))
    const error = await response.json()
    if (error.title === 'Member Exists') return res.redirect(303, withCampaign(confirmation))
    console.error('Mailchimp signup returned HTTP', response.status)
  } catch {
    console.error('Mailchimp signup request failed')
  }
  return res.redirect(303, withCampaign(retry))
}
