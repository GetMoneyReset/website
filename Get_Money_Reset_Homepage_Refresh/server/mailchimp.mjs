import { createHash } from 'node:crypto'

// Tag names from the November 2026 funnel plan. Catalog families 2 to 7 are the ones the plan covers.
const families = { 2: 'BUDGETING', 3: 'SAVINGS', 4: 'DEBT AND CREDIT', 5: 'HOUSING', 6: 'FINANCIAL EDUCATION', 7: 'FINANCIAL GROWTH' }

// Mailchimp automations use these product names: "GMR | NURTURE | NAME" for the flow and "GMR | PRODUCT | NAME" for the tag.
// Names for 26 to 29 still need to be copied from Mailchimp. Until then those products use their number.
const productNames = {
  1: 'FREE-CHECKLIST', 2: 'FINANCIAL-SCORECARD', 3: 'SPENDING-AWARENESS', 4: 'GROCERY-SAVINGS', 5: 'NEXT-PAYDAY',
  6: 'FRUGAL-STARTER-KIT', 7: 'BUDGET-SPREADSHEET', 8: 'COMPLETE-BUDGETING-SYSTEM', 9: 'BILL-CALENDAR', 10: 'IRREGULAR-INCOME',
  11: 'SUBSCRIPTION-AUDIT', 12: 'MEAL-SYSTEM', 13: 'SPENDING-CHALLENGE', 14: 'HOUSEHOLD-SAVINGS', 15: 'EMERGENCY-FUND',
  16: 'SINKING-FUNDS', 17: 'EXPENSE-REDUCTION-BUNDLE', 18: 'DEBT-STARTER-KIT', 19: 'DEBT-PAYOFF-SYSTEM', 20: 'CREDIT-EDUCATION',
  21: 'FINANCIAL-HARDSHIP', 22: 'CREDIT-DEBT-BUNDLE', 23: 'ROOMMATE-PACK', 24: 'ROOMMATE-TOOLKIT', 25: 'HOUSING-COST-OPTIMIZER',
  30: 'FINANCIAL-FOUNDATIONS', 31: 'HOUSEHOLD-MANAGEMENT', 32: 'LEARNING-BUNDLE', 33: 'INVESTING-FOUNDATIONS',
  34: 'RETIREMENT-PLANNING', 35: 'MAJOR-LIFE-CHANGE', 36: 'FRAUD-PREVENTION'
}

export function buyerTags(products) {
  return [...new Set(['GMR | STATUS | CUSTOMER', ...products.flatMap(({ id, family }) => [
    `GMR | PRODUCT | ${productNames[id] ?? 1000 + id}`, ...(families[family] ? [`GMR | FAMILY | ${families[family]}`] : [])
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
