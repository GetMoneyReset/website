export const campaignFields = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']
export const checklistFunnel = '25-day-checklist'
export const starterKitFunnel = 'frugal-living-starter-kit'
export const offerPlacements = ['checklist_inbox', 'checklist_thank_you']
export const campaignValue = value => typeof value === 'string' && /^[a-z0-9][a-z0-9_.-]{0,79}$/i.test(value)
  ? value.toLowerCase()
  : ''

export function campaignParams(input) {
  const result = new URLSearchParams()
  for (const field of campaignFields) {
    const value = campaignValue(input?.get ? input.get(field) : input?.[field])
    if (value) result.set(field, value)
  }
  return result
}
