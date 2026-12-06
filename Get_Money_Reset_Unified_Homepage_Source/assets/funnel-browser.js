import { campaignParams, checklistFunnel, starterKitFunnel, offerPlacements } from './funnel-tracking.js'

const query = new URLSearchParams(location.search)
const checklistRoot = `/go/${checklistFunnel}/`
const kitRoot = `/go/${starterKitFunnel}/`
const inChecklist = location.pathname.startsWith(checklistRoot)
const inKit = location.pathname.startsWith(kitRoot)
const signup = document.querySelector('form.signup')
const storageKey = 'gmr-checklist-campaign'

const checkout = document.querySelector('form[action="/api/starter-kit-checkout"]')
if (inChecklist || inKit || signup || checkout) {
  const campaign = campaignParams(query)
  if (inChecklist) {
    try {
      if (location.pathname === checklistRoot || campaign.size) {
        sessionStorage.setItem(storageKey, campaign.toString())
      } else {
        for (const [key, value] of campaignParams(new URLSearchParams(sessionStorage.getItem(storageKey)))) {
          campaign.set(key, value)
        }
      }
    } catch {
      // Campaign links and form submissions still work when storage is unavailable.
    }
  }

  const placement = query.get('offer_placement')
  const fromChecklist = inKit && query.get('funnel_id') === checklistFunnel && offerPlacements.includes(placement)
  const attribution = new URLSearchParams(campaign)
  attribution.set('funnel_id', inKit && !fromChecklist ? starterKitFunnel : checklistFunnel)
  if (fromChecklist) attribution.set('offer_placement', placement)

  for (const form of document.querySelectorAll('form.signup, form[action="/api/starter-kit-checkout"]')) {
    for (const [name, value] of attribution) {
      const input = document.createElement('input')
      input.type = 'hidden'
      input.name = name
      input.value = value
      form.append(input)
    }
  }

  for (const link of document.querySelectorAll('[data-carry-campaign]')) {
    const destination = new URL(link.href)
    for (const [key, value] of campaign) destination.searchParams.set(key, value)
    link.href = destination.href
  }
}
