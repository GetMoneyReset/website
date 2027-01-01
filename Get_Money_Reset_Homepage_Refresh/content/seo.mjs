// Search titles and descriptions, keyed by page path. A page without an entry uses its own title and description.
// Titles get " | Get Money Reset" appended. Aim for about 60 characters in total, and 120–155 for descriptions.
export const searchListing = {
  '/': {
    title: 'Free Budgeting Tools & Money Guides',
    description: 'Make your money last until payday with free budgeting tools, simple step-by-step money guides, and a 25-day spending checklist. No bank login.'
  },
  '/about/': {
    title: 'About Us: Simple Tools for Everyday Money',
    description: 'Get Money Reset makes simple budgeting guides, workbooks, and spreadsheets for people who want to get to payday with less stress. See how we work.'
  },
  '/products/': { title: 'Budgeting Workbooks & Spreadsheets' },
  '/tools/': {
    title: 'Free Budgeting Tools & Calculators',
    description: 'Free budgeting tools and calculators for payday, spending, savings, debt, groceries, and shared bills. No account or bank login needed.'
  },
  '/go/next-payday-survival-planner/': {
    title: 'Free Payday Budget Calculator',
    description: 'See what’s left until payday. Enter your cash, upcoming bills, and essentials in this free payday budget calculator. No account or bank login.'
  },
  '/go/where-is-my-money-going/': {
    title: 'Free Weekly Spending Calculator',
    description: 'Where is your money going? Add up one week of groceries, meals out, and transportation to see which spending category took the most. Free to use.'
  },
  '/go/grocery-savings-quickstart/': {
    title: 'Free Grocery Planning Checklist',
    description: 'Plan groceries on a budget with a free four-step checklist. Check your kitchen, choose meals that share ingredients, and buy only what’s missing.'
  },
  '/go/financial-reset-scorecard/': {
    title: 'Free Financial Check-In Quiz',
    description: 'Not sure where to start with money? Answer three quick questions about bills, spending, and savings to get one practical step for this week.'
  },
  '/go/debt-negotiation-and-financial-hardship-resource-guide/': {
    title: 'What to Ask a Creditor When Money Is Tight',
    description: 'Can’t make a payment? This free guide helps you prepare to call a creditor, with what to say, questions to ask, and what to write down.'
  },
  '/go/25-day-checklist/': {
    description: 'Get a free 25-day spending checklist by email. The 15-page printable PDF gives you one small task a day for reviewing bills and everyday spending.'
  },
  '/go/frugal-living-starter-kit/': {
    title: 'Frugal Living Workbook & Starter Kit PDF',
    description: 'A 25-page frugal living workbook you can print or fill in. Find spending you can cut, make a flexible plan, and track what works. $7.95.'
  },
  '/guides/': {
    title: 'Simple Money Guides for Everyday Life',
    description: 'Simple money guides with clear steps and examples. Learn how to budget until payday, save for bills, pay off debt, and split costs with a roommate.'
  },
  '/tools/savings-goal-calculator/': {
    title: 'Free Savings Goal Calculator',
    description: 'How much should you save each paycheck? Enter your goal, what you’ve saved, and the paychecks or months left to see how much to set aside.'
  },
  '/tools/debt-payoff-calculator/': {
    title: 'Free Debt Payoff Calculator',
    description: 'How long will it take to pay off your credit card or loan? Enter the balance, APR, and monthly payment to estimate the time and total interest.'
  },
  '/tools/bill-split-calculator/': {
    title: 'Free Bill Split Calculator by Income',
    description: 'Split rent and bills with a roommate or partner. Compare an even split with one based on income, and see each person’s share. Free, no account.'
  },
  '/mission/': { title: 'Our Mission: Money Skills in Plain English', description: 'We teach money skills in plain English, so you can handle bills, spending, and savings yourself. See what we believe and how we teach it.' },
  '/contact/': { title: 'Contact Us' },
  '/support/': { title: 'Customer Support & Order Help' },
  '/legal/': { title: 'Policies & Disclosures' },
  '/legal/privacy/': { description: 'Read how Get Money Reset LLC collects, uses, and shares information, and how to contact us about your data.' },
  '/legal/terms/': { description: 'Read the terms for using the Get Money Reset website and purchasing our digital workbooks, spreadsheets, and guides.' },
  '/legal/refunds/': { description: 'Read the Get Money Reset refund policy for digital products and find out how to ask about a refund for your order.' },
  '/legal/digital-delivery/': { description: 'Find out how Get Money Reset delivers digital orders, how to open your downloads, and where to get help with access.' },
  '/legal/educational-disclaimer/': { description: 'Get Money Reset provides general financial education. Read how to use our guides, tools, and examples, and what they don’t cover.' }
}

// Supporting content for the free tools, keyed by catalog ID or by calculator key.
// related lists the other tools to suggest, and guide is the slug of a matching guide.
export const toolGuides = {
  debt: {
    card: 'Estimate the months and interest left on a credit card or loan.',
    cardTitle: 'How long until this debt is paid off?',
    action: 'Use the free payoff calculator',
    glyph: 'clipboard',
    related: [5, 'savings', 3],
    guide: 'debt-snowball-vs-avalanche',
    title: 'How to use your payoff estimate',
    steps: [
      ['Copy the numbers from one statement', 'Use the balance and APR from the same statement. If your card has more than one rate, start with the one on most of your balance.'],
      ['Try your current payment', 'Enter what you pay now to see where you stand.'],
      ['Test a higher amount', 'Add $10 or $25 and compare the results. Check that the new payment still leaves room for bills and essentials.']
    ],
    faqs: [
      ['How accurate is the estimate?', 'It assumes the same rate and payment every month, with no new purchases or fees. Lenders often calculate interest daily, so your real numbers will be a little different.'],
      ['What if my payment doesn’t cover the interest?', 'The balance would grow instead of shrinking. The calculator will tell you when that happens so you can try a higher amount or ask the lender about other options.'],
      ['Which debt should I pay off first?', 'That depends on whether you’d rather save the most interest or clear a bill sooner. The guide below compares both with an example.']
    ]
  },
  savings: {
    card: 'Find out how much to set aside each payday or month to reach a goal.',
    cardTitle: 'How much should I save each payday?',
    action: 'Use the free savings calculator',
    glyph: 'coins',
    related: [5, 3, 'split'],
    guide: 'sinking-funds',
    title: 'How to plan a savings goal',
    steps: [
      ['Name the expense', 'Pick something specific, such as car registration or a deposit. Use a real quote or last year’s bill for the amount if you have one.'],
      ['Count your chances to save', 'Count the paychecks or months between now and the date you need the money.'],
      ['Check it against your bills', 'Compare the amount with what’s left after bills and essentials. If it doesn’t fit, move the date or lower the goal.']
    ],
    faqs: [
      ['Does it include interest?', 'No. It divides what’s left by the number of times you’ll save. Any interest you earn would be extra.'],
      ['What if I can’t save the same amount every time?', 'Save what you can, then come back with your new total and the number of times left. The calculator will give you an updated amount.'],
      ['Why is the amount sometimes rounded up?', 'When the goal doesn’t divide evenly, we round up to the next cent so you don’t come up short.']
    ]
  },
  split: {
    card: 'Compare an even split with one based on what each person takes home.',
    cardTitle: 'How should we split the bills?',
    action: 'Use the free bill splitter',
    glyph: 'home',
    related: [5, 'savings', 3],
    guide: 'split-bills-with-roommates',
    title: 'How to split a bill by income',
    steps: [
      ['Add up what you share', 'Include rent, utilities, and internet. Leave out anything only one of you uses.'],
      ['Use take-home pay for both people', 'Enter what reaches each bank account in the same period. Mixing monthly and weekly pay will throw off the result.'],
      ['Talk through both results', 'Neither one is the right answer by default. Pick the one you both agree to and write it down.']
    ],
    faqs: [
      ['How does the income split work?', 'It adds both incomes together and finds your share of the total. If you bring in 60% of the income, you’d pay 60% of the cost.'],
      ['Can I use it for three people?', 'It compares two people. For an even split between three, divide the total by three.'],
      ['Do you save our numbers?', 'No. What you enter stays on the page while it’s open.']
    ]
  },
  2: {
    card: 'Answer three questions to find one money task you can work on this week.',
    cardTitle: 'I don’t know where to start.',
    action: 'Take the free scorecard',
    glyph: 'check-circle',
    related: [5, 3, 4],
    guide: 'budget-until-payday',
    title: 'How to use the scorecard',
    steps: [
      ['Answer for today', 'Go with what you know right now. “I’m unsure” is a useful answer because it shows you what to look up.'],
      ['Take the first step that comes up', 'The scorecard looks at bills first, then everyday spending, then savings. You’ll get one step for the first area that isn’t clear yet.'],
      ['Come back next week', 'Answer the same three questions again after you’ve finished the step and see what changed.']
    ],
    faqs: [
      ['Does this affect my credit score?', 'No. The scorecard is a short self-check. It doesn’t look up your credit or connect to any account.'],
      ['Why does it start with bills?', 'Bills come with due dates. Knowing what’s due before payday gives you a clearer idea of what’s available for everything else.'],
      ['Does it save my answers?', 'No. Your answers stay on the page. Write down your next step if you want to keep it.']
    ]
  },
  3: {
    card: 'Add up a week of spending and see which category took the most.',
    cardTitle: 'Where did the week’s money go?',
    action: 'Add up my week for free',
    glyph: 'wallet',
    related: [5, 'savings', 4],
    guide: 'find-subscriptions-to-cancel',
    title: 'How to track a week of spending',
    steps: [
      ['Pick seven days', 'Choose a recent week and use the same start and end date for every account.'],
      ['Gather your purchases', 'Check your bank and card activity, then add cash purchases from receipts or memory.'],
      ['Count each purchase once', 'Leave out transfers and credit card payments. The purchases you made on the card are already in your list.']
    ],
    faqs: [
      ['Where do rent and bills go?', 'Leave them out here. This tool looks at everyday spending. To plan around bills, use the payday planner.'],
      ['What if one store trip covers two categories?', 'Split the receipt if you can. If not, put the whole amount where most of it belongs and do it the same way next time.'],
      ['Is one week enough to go on?', 'One week gives you a starting point. Repeat it over a few weeks to see whether the same category keeps coming out on top.']
    ]
  },
  4: {
    card: 'Check what’s in the kitchen, pick meals with shared ingredients, and list what’s missing.',
    cardTitle: 'What can I make before buying more groceries?',
    action: 'Use the free grocery planner',
    glyph: 'utensils',
    related: [5, 3, 'savings'],
    guide: 'budget-until-payday',
    title: 'How to plan groceries around what you have',
    steps: [
      ['Start with what won’t keep', 'Look for produce, dairy, and leftovers that need to be used soon. Plan those into the first meals of the week.'],
      ['Use ingredients twice', 'A bag of spinach can go into eggs one day and pasta the next. Sharing ingredients makes it easier to use up what you buy.'],
      ['Count the meals you’ll eat at home', 'Check your schedule before you set quantities. If you’ll be home for four dinners, shop for four.']
    ],
    faqs: [
      ['How many meals should I plan?', 'Start with two that share an ingredient. Add more once you know how many days you’ll eat at home.'],
      ['What if plans change midweek?', 'Choose at least one meal made from frozen or pantry ingredients. It can wait until you need it.'],
      ['Does it save my checklist?', 'No. The checkmarks stay on the page while it’s open. Keep your shopping list on paper or in your phone.']
    ]
  },
  5: {
    card: 'Compare the money you have with the bills and essentials still to come.',
    cardTitle: 'What’s due before payday?',
    action: 'Use the free payday planner',
    glyph: 'calendar',
    related: [3, 4, 'savings'],
    guide: 'budget-until-payday',
    title: 'How to budget until your next payday',
    steps: [
      ['Check what’s available today', 'Start with your current balance. Subtract payments you’ve made that haven’t cleared yet.'],
      ['Add up bills due before payday', 'Include automatic payments. If a bill varies, use your best estimate and check it when the bill arrives.'],
      ['Estimate essentials', 'Think through groceries, transportation, and medicine for the days you have left.']
    ],
    faqs: [
      ['What if I don’t have enough to cover everything?', 'Double-check the dates and amounts first. If a payment still won’t fit, contact the company before the due date and ask what options you have. Our free creditor call guide can help you prepare.'],
      ['Should I count my next paycheck?', 'Leave it out until it arrives. This plan covers the days before you get paid.'],
      ['Do I need to connect my bank account?', 'No. You enter three amounts yourself, and they stay on this page.']
    ]
  }
}
