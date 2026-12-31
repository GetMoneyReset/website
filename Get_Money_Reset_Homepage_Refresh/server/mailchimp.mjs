import { createHash } from 'node:crypto'

// Tag names from the November 2026 funnel plan. Catalog families 2 to 7 are the ones the plan covers.
const families = { 2: 'BUDGETING', 3: 'SAVINGS', 4: 'DEBT AND CREDIT', 5: 'HOUSING', 6: 'FINANCIAL EDUCATION', 7: 'FINANCIAL GROWTH' }

export function buyerTags(products) {
  return [...new Set(['GMR | STATUS | CUSTOMER', ...products.flatMap(({ id, family }) => [
    `GMR | PRODUCT | ${1000 + id}`, ...(families[family] ? [`GMR | FAMILY | ${families[family]}`] : [])
  ])])]
}

async function mailchimp(path, method, body) {
  const key = process.env.MAILCHIMP_API_KEY
  const response = await fetch(`https://${key.split('-').at(-1)}.api.mailchimp.com/3.0/lists/${encodeURIComponent(process.env.MAILCHIMP_AUDIENCE_ID)}/members/${path}`, {
    method,
    headers: { Authorization: 'Basic ' + Buffer.from('get-money-reset:' + key).toString('base64'), 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8000)
  })
  if (response.status === 429 || response.status >= 500) throw new Error(`Mailchimp returned HTTP ${response.status}`)
  return response.status
}

// Buyers join the marketing list only if they checked the box on the order form. Everyone else is tagged only if they're
// already on it. status_if_new leaves existing contacts alone, so someone who unsubscribed stays unsubscribed.
export async function updateBuyer({ email, products, optedIn }) {
  const region = process.env.MAILCHIMP_API_KEY?.split('-').at(-1)
  if (!process.env.MAILCHIMP_AUDIENCE_ID || !/^us\d+$/.test(region ?? '')) return
  const address = email.trim().toLowerCase()
  const hash = createHash('md5').update(address).digest('hex')
  if (optedIn) {
    const status = await mailchimp(hash, 'PUT', { email_address: address, status_if_new: 'subscribed' })
    if (status >= 400) console.error('Mailchimp buyer signup returned HTTP', status)
  }
  const status = await mailchimp(`${hash}/tags`, 'POST', { tags: buyerTags(products).map(name => ({ name, status: 'active' })) })
  if (status >= 400 && status !== 404) console.error('Mailchimp buyer tags returned HTTP', status)
}
