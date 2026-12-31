export const resources = [
  {
    id: 2, tool: 'scorecard',
    headline: 'Find out which money task to do first.',
    description: 'Answer three quick questions about your bills, spending, and savings. You’ll get one practical step to take this week.',
    prompt: 'What do you know today?',
    fields: [
      'I know which bills are due before my next payday.',
      'I know which everyday expenses I want to look at.',
      'I know how I’d pay for an unexpected expense.'
    ],
    example: 'Say you’re not sure when your bills are due. Start there. Write down the amount and date of each bill due before payday, and put a question mark next to anything you need to look up.'
  },
  {
    id: 3, tool: 'spending',
    headline: 'See where your money went this week.',
    description: 'Add up one week of everyday spending to see where most of it went. Use the same seven days for every category.',
    prompt: 'Enter your weekly totals',
    fields: ['Groceries and household basics', 'Meals and drinks out', 'Transportation', 'Other everyday spending'],
    example: 'You spent $60 on groceries and $35 on meals out. That’s $95, with most of it going to groceries. Now you know where to look first if you want to spend less.'
  },
  {
    id: 4, tool: 'grocery',
    headline: 'Plan your groceries around what you already have.',
    description: 'Check your kitchen before you write a list. Pick meals that share ingredients, then buy only what’s missing.',
    prompt: 'Build your grocery list',
    fields: ['Check the fridge, freezer, and pantry.', 'Pick two meals that share an ingredient.', 'Write down only what’s missing.', 'Buy enough for the days you’ll eat at home.'],
    example: 'You have rice and frozen vegetables. You could make rice bowls one night and vegetable soup another. All you may need to buy is broth and a can of beans.'
  },
  {
    id: 5, tool: 'payday',
    headline: 'See how much money you have until payday.',
    description: 'Enter what you have now, the bills due before payday, and what you’ll need for essentials. You’ll see what’s left, or how much you’re short.',
    prompt: 'Enter your numbers',
    fields: ['Money available today', 'Bills due before payday', 'Essentials until payday'],
    example: 'You have $180, with $120 in bills and $45 in essentials before payday. That leaves $15. If you guessed any of the amounts, check them before you spend it.'
  }
]

export const billCalendar = {
  id: 9,
  headline: 'Keep track of every bill and due date.',
  description: 'A bill calendar and payment organizer. See what’s due, how much it is, and whether it’s on autopay, so you don’t miss a payment before payday.',
  example: [
    ['May 6', 'Internet', '$55.00', 'Autopay'],
    ['May 9', 'Electricity', '$84.00 (estimate)', 'Check the amount'],
    ['May 12', 'Phone', '$45.00', 'Pay it yourself']
  ]
}
