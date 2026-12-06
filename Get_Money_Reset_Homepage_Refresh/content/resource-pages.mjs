export const resources = [
  {
    id: 2, tool: 'scorecard',
    headline: 'Find one money habit to work on next.',
    description: 'Check how clear your upcoming bills, spending, and cushion feel today. Get one practical step you can take this week.',
    prompt: 'What’s clear right now?',
    fields: [
      'I know which bills are due before my next payday.',
      'I can name the everyday expenses I want to review.',
      'I know what I could use for an unexpected expense.'
    ],
    example: 'If your due dates are unclear, start with bills. Write down the amount and date of each bill due before payday. Put a question mark next to anything you still need to confirm.'
  },
  {
    id: 3, tool: 'spending',
    headline: 'See where one week of spending went.',
    description: 'Use one week of totals to see which everyday spending category was largest. Include purchases from the same dates and count each transaction once.',
    prompt: 'Enter your weekly totals',
    fields: ['Groceries and household basics', 'Meals and drinks out', 'Transportation', 'Other everyday spending'],
    example: 'If groceries were $60 and meals out were $35, those categories add up to $95. Seeing the split gives you a place to look more closely if you want to make a change.'
  },
  {
    id: 4, tool: 'grocery',
    headline: 'Shop for the meals you’ll actually make.',
    description: 'Check what you have before you write the list. Choose meals that share ingredients, then buy what’s missing.',
    prompt: 'Build your grocery list',
    fields: ['Check the fridge, freezer, and pantry.', 'Pick two meals that share an ingredient.', 'Write down only what’s missing.', 'Check quantities against the days you’ll eat at home.'],
    example: 'If you have rice and frozen vegetables, plan a rice bowl and a vegetable soup. Check whether you need broth, beans, or another ingredient before you shop.'
  },
  {
    id: 5, tool: 'payday',
    headline: 'Make a plan for the days before payday.',
    description: 'Put the money you have today beside the bills and essentials due before your next payday. Use the gap to decide what to check first.',
    prompt: 'Compare cash and upcoming costs',
    fields: ['Money available today', 'Bills due before payday', 'Essentials until payday'],
    example: 'With $180 available, $120 in bills, and $45 for essentials, you have $15 left in this plan. If an amount is unknown, confirm it before relying on the result.'
  }
]

export const billCalendar = {
  id: 9,
  headline: 'Put each bill on the day it’s due.',
  description: 'Put due dates, expected amounts, and automatic payments in one view, so you can see what needs attention before payday.',
  example: [
    ['May 6', 'Internet', '$55.00', 'Automatic'],
    ['May 9', 'Electricity', '$84.00 estimate', 'Confirm amount'],
    ['May 12', 'Phone', '$45.00', 'Pay manually']
  ]
}

export const offers = [
  {
    id: 10,
    headline: 'Make a budget that can handle an uneven month.',
    description: 'List essential bills, separate confirmed income from estimates, and decide what you can cover before the next payment arrives.',
    exampleTitle: 'When two payments arrive on different days',
    example: [
      ['Available today', '$420 confirmed'],
      ['Rent contribution due Friday', '$350'],
      ['An invoice expected next week', '$280 estimate']
    ],
    takeaway: 'The $420 you have today covers the $350 due Friday and leaves $70 before other costs. Keep the invoice out of your available balance until it arrives.',
    activities: ['List the bills that come due even in a slower month.', 'Mark expected payments as estimates until the money arrives.', 'Review what you can cover as each payment clears.'],
    toolLabel: 'Try the free payday planner', toolSlug: 'next-payday-survival-planner'
  },
  {
    id: 11,
    headline: 'Know what renews before it charges again.',
    description: 'Put recurring charges, renewal dates, and review decisions in one list so you have time to check what you still use.',
    exampleTitle: 'A sample review of three recurring charges',
    example: [
      ['Cloud storage', '$3 monthly · Keep'],
      ['Streaming service', '$14 monthly · Review usage'],
      ['Design app', '$60 yearly · Check renewal date']
    ],
    takeaway: 'The annual charge works out to $5 per month for comparison, but the full $60 comes due at renewal. Keep both figures visible.',
    activities: ['Check your statements for monthly and annual charges.', 'Record the next renewal date and where to manage each subscription.', 'Mark each charge keep, review, or cancel, then confirm any change with the provider.'],
    toolLabel: 'Try the free spending snapshot', toolSlug: 'where-is-my-money-going'
  },
  {
    id: 13,
    headline: 'Try one spending change at a time.',
    description: 'Use short exercises to change one routine, write down what happened, and decide whether the change fits your life.',
    exampleTitle: 'A sample week of the challenge',
    example: [
      ['Choose one routine', 'Buying lunch at work'],
      ['Pick one change', 'Bring lunch twice'],
      ['Check what happened', 'Compare the cost and the time it took']
    ],
    takeaway: 'Record the cost of the groceries you used and the lunches you bought. If packing lunch took too much time, try a simpler option the following week.',
    activities: ['Start with a routine you can realistically change.', 'Record what you actually spent and what made the change easier or harder.', 'Keep the changes that fit and adjust the ones that don’t.'],
    toolLabel: 'Get the free 25-Day Checklist', toolSlug: '25-day-checklist'
  }
]
