export const email = 'operations@getmoneyreset.com'

export const guides = [
  { slug: 'map-your-paycheck', title: 'Make a plan for your next payday', topic: 'Budgeting', icon: 'calendar', summary: 'Put your next payday and the bills it needs to cover on one page.', steps: [
    ['Write down your next payday', 'Record the expected date and take-home amount. Label the amount as an estimate until you know what landed.'],
    ['List what is due first', 'Write down bills and essential expenses due before the following payday. Put the due date next to each item. If the amount is missing, leave a note to check it.'],
    ['Choose one follow-up', 'Circle the amount or date you need to confirm first. Set aside a few minutes to look it up and update the page.']
  ] },
  { slug: 'review-recurring-charges', title: 'Review one recurring charge', topic: 'Everyday spending', icon: 'wallet', summary: 'Start with one subscription or regular charge and decide whether it still fits.', steps: [
    ['Pick one charge', 'Use a recent statement to find its amount, provider and billing frequency. Double-check whether the charge renews monthly or annually.'],
    ['Decide what you still use', 'Write down the last time you used the service and what you would miss if it went away. Check the next renewal date and cancellation terms.'],
    ['Confirm the change', 'If you cancel or switch, keep the confirmation. Record the actual change after you see it reflected on a later statement.']
  ] },
  { slug: 'start-a-savings-plan', title: 'Put one savings goal on paper', topic: 'Saving', icon: 'coins', summary: 'Give one upcoming expense a name, a date, and an amount to work toward.', steps: [
    ['Name the expense', 'Pick a specific expense you expect to pay later. Write down the amount and date if you know them. Label either one as an estimate if needed.'],
    ['Check what is already set aside', 'Note what you have available for this goal after allowing for upcoming essentials. Keep this starting amount separate from what you plan to set aside later.'],
    ['Pick a review date', 'Choose a date to revisit the goal and adjust the amount based on what happened. If your budget is tight, make the next step as small as checking the expected cost.']
  ] },
  { slug: 'list-shared-housing-costs', title: 'List the real cost of sharing a place', topic: 'Housing costs', icon: 'home', summary: 'Put rent, utilities, and shared household costs in one place before making a decision.', steps: [
    ['Start with rent and utilities', 'Write down each cost you expect to share and check which utilities are included in rent. Mark unknown amounts so you can confirm them.'],
    ['Record one-time expenses', 'List deposits, moving costs, and any items you need to buy. Keep these separate from your monthly estimate.'],
    ['Discuss how payment will work', 'Talk through who pays each bill, when money is due, and how you will handle changes. Keep a copy of what everyone agrees to.']
  ] }
]

export const policies = [
  {slug:'privacy', title:'Privacy policy', summary:'What information we collect, how we use it, and how to ask us about your data.', scope:['Website and checkout data flows', 'Email signups and marketing choices', 'Analytics, ads, and applicable privacy requests']},
  {slug:'terms', title:'Terms and conditions', summary:'The rules for using our website and buying our digital products.', scope:['Eligibility and sales territory', 'Digital product use and intellectual property', 'Payment, liability, and dispute terms']},
  {slug:'refunds', title:'Refund policy', summary:'When you can ask for a refund on a digital order, and how to do it.', scope:['Applicable refund window and eligibility', 'Request information and processing steps', 'Product-specific terms and customer support']},
  {slug:'digital-delivery', title:'Digital delivery and access', summary:'How you’ll get your digital order and what to do if you can’t open it.', scope:['Delivery and account access by product', 'File compatibility and access requirements', 'Resending an email and resolving order issues']},
  {slug:'educational-disclaimer', title:'Educational disclaimer', summary:'What our guides and tools are for, and when to talk to a professional.', scope:['Educational scope', 'Individual circumstances and professional advice', 'Examples and estimated outcomes']}
]

export const socialLinks = [
  { label: 'Instagram', icon: 'instagram', href: 'https://www.instagram.com/startgetmoneyreset?cnvx=MW84a2tudDdyd21uZg%3D%3D&utm_source=qr' },
  { label: 'Pinterest', icon: 'pinterest', href: 'https://pin.it/sYt1M53m4' }
]

// The public ID of our Meta Pixel. Meta counts signups, checkouts, and purchases that come from our ads. It is empty, so the Pixel is off. Before adding an ID (ours is 2149880165736388), update the privacy policy.
export const metaPixelId = ''
export const privacyChoicesPath = '/privacy-choices/'
