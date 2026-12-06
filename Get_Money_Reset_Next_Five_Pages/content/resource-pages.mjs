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
