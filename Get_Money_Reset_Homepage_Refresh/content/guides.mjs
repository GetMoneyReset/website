// Open guides at /guides/{slug}/. Text supports [label](/path/) links.
// A section can hold: p (paragraphs), ol or ul (list items), and table ({ caption, rows, total }).
export const guidesPath = '/guides/'
export const guidePath = slug => `${guidesPath}${slug}/`
export const guidesPublished = '2026-12-31'

export const guides = [
  {
    slug: 'budget-until-payday',
    topic: 'Payday planning',
    title: 'How to make your money last until payday',
    searchTitle: 'How to Make Money Last Until Payday',
    description: 'A short payday budget for when the next check is days away. Work out what’s due, what you need, and what’s left to spend per day, with an example.',
    summary: 'Work out what’s due, what you need, and what’s left for each day.',
    intro: 'When payday is more than a week away, a full monthly budget isn’t much help. You need to know what has to come out before then and what’s left after it does. This takes about ten minutes and a look at your bank account.',
    sections: [
      { title: 'Start with what you can really spend', p: ['Open your bank account and find the available balance. Then subtract any payment it doesn’t show yet, such as a check that hasn’t been cashed or a transfer you scheduled for later this week.', 'Leave your next paycheck out of this number, even if you know the amount. It can’t pay for something that’s due before it arrives.'] },
      { title: 'List what’s due before payday', p: ['Write down each bill with a due date between today and payday. Check these places so nothing surprises you:'], ul: ['Automatic payments scheduled in your bank or card account', 'Subscriptions that renew this week or next', 'Bills that don’t arrive monthly, such as insurance or registration', 'Money you’ve promised someone, such as your share of a utility bill'] },
      { title: 'Set aside the essentials', p: ['Estimate groceries, transportation, and medicine for the days that are left. Count the days first. Nine days of groceries is a different number from a normal week.', 'Before you set the grocery amount, look at what’s in the kitchen. The [grocery planning checklist](/go/grocery-savings-quickstart/) can help you build a few meals around it.'] },
      { title: 'See what’s left per day', p: ['Subtract the bills and essentials, then divide what’s left by the number of days until payday. Here’s how that looks with payday nine days away.'], table: { caption: 'Example with payday in nine days', rows: [['Available balance', '$640'], ['Phone, car insurance, and electricity', '−$267'], ['Groceries and gas for nine days', '−$155']], total: ['Left for everything else', '$218'] }, after: ['That’s about $24 a day. It isn’t a target to spend. It’s a quick way to check whether a $60 dinner fits.', 'You can run your own numbers in the [free payday planner](/go/next-payday-survival-planner/).'] },
      { title: 'If the number is below zero', p: ['Check the dates and amounts again first. Then work through these in order:'], ol: ['Look for a payment that can move. Some companies let you change a due date if you ask before it arrives.', 'Pause anything optional that renews before payday.', 'Contact the company about any bill you can’t cover, and do it before the due date. Ask what options it offers, what each one costs, and where you can read the terms.'], after: ['The [creditor call guide](/go/debt-negotiation-and-financial-hardship-resource-guide/) has an opening line and questions to have ready.'] },
      { title: 'Make the next payday easier', p: ['When you get paid, repeat the list before you spend anything. Bills due before the following payday come first, then essentials. After two or three rounds, you’ll know which paychecks run tight and can plan for them.'] }
    ],
    tools: [5, 4, 3]
  },
  {
    slug: 'budget-with-irregular-income',
    topic: 'Payday planning',
    title: 'How to budget when your income changes every month',
    searchTitle: 'How to Budget With Irregular Income',
    description: 'Budget on freelance, gig, tip, or hourly income. Find your monthly essentials, plan around a low month, and decide what to do when more comes in.',
    summary: 'Plan around a low month so a slow one doesn’t catch you off guard.',
    intro: 'Most budgets begin with your monthly income. If you freelance, drive, work for tips, or get different hours each week, you don’t have that number. You can still make a plan by starting with what you have to cover.',
    sections: [
      { title: 'Add up what a month has to cover', p: ['List the costs that come due even in a slow month: housing, utilities, groceries, transportation, insurance, and minimum debt payments. The total is the amount your income has to reach before anything else.'], table: { caption: 'Example of monthly essentials', rows: [['Rent', '$1,150'], ['Groceries', '$420'], ['Transportation', '$200'], ['Utilities', '$180'], ['Insurance', '$150']], total: ['Essentials', '$2,100'] } },
      { title: 'Look at your last six months', p: ['Write down what you actually took home each month. Find the lowest month and the average.', 'Say the last six months were $2,400, $3,100, $1,950, $2,800, $2,250, and $3,500. The average is about $2,667, which covers the $2,100 in essentials. The lowest month is $1,950, which falls $150 short. The average would have hidden that.'] },
      { title: 'Plan with the low number', p: ['Build your regular budget around a low month. If your lowest month doesn’t cover your essentials, the gap tells you how much to hold back when a better month comes along.', 'If you do contract work, remember that taxes may not have been taken out. Set that money aside before you count the rest as available, and check with a tax professional about how much you’ll owe.'] },
      { title: 'Give each payment a job when it lands', p: ['Work down this list each time money arrives:'], ol: ['Bills due before you expect the next payment', 'Groceries, transportation, and other essentials for the same period', 'Money to cover the gap in a low month', 'Everything else'], after: ['Treat an unpaid invoice or an expected shift as an estimate. Move it into the plan when the money is in your account.'] },
      { title: 'Decide ahead of time what a good month is for', p: ['It’s easier to hold money back if you’ve already decided where it goes. Pick one or two uses, such as covering your low-month gap or [saving for a bill you know is coming](/guides/sinking-funds/), and send the extra there first.'] },
      { title: 'Check in every payday', p: ['With uneven income, a monthly review comes too late. Take five minutes each time you’re paid to update what’s due and what’s left. The [payday planner](/go/next-payday-survival-planner/) does the subtraction for you.'] }
    ],
    tools: [5, 'savings', 3]
  },
  {
    slug: 'sinking-funds',
    topic: 'Saving',
    title: 'Sinking funds: how to save for bills you know are coming',
    searchTitle: 'What Is a Sinking Fund? How to Start One',
    description: 'A sinking fund is money you set aside for an expense you know is coming. Learn how to choose one, work out the monthly amount, and keep track of it.',
    summary: 'Break a big known expense into smaller amounts before it’s due.',
    intro: 'A sinking fund is money you set aside a little at a time for an expense you know is coming. Car registration, holiday gifts, and annual insurance aren’t emergencies, but they can feel like one when the whole amount lands in a single month.',
    sections: [
      { title: 'How it’s different from an emergency fund', p: ['An emergency fund is for costs you can’t predict, such as a job loss or a sudden repair. A sinking fund has a name, an amount, and a date. Keeping them separate means a bill you expected doesn’t use up the money you’d need for one you didn’t.'] },
      { title: 'Find the bills worth planning for', p: ['Look back through a year of bank and card activity for costs that show up once or twice. Common ones include:'], ul: ['Car registration, inspections, and tires', 'Insurance paid once or twice a year', 'School supplies, uniforms, and activity fees', 'Birthdays, holidays, and travel', 'Annual memberships and software'] },
      { title: 'Work out the monthly amount', p: ['For each one, subtract what you’ve already saved and divide by the months you have left.'], table: { caption: 'Example with three sinking funds', rows: [['Car registration: $180 in 6 months', '$30 a month'], ['Holiday gifts: $300 in 10 months', '$30 a month'], ['Annual insurance: $480 in 12 months', '$40 a month']], total: ['Set aside each month', '$100'] }, after: ['If you’d rather save each payday, use the number of paychecks instead. The [savings goal calculator](/tools/savings-goal-calculator/) works either way.'] },
      { title: 'If the total is too much', p: ['Start with the expense that has the closest date or would cause the most trouble if you missed it. Setting aside part of a bill still makes the final amount smaller.', 'You can also change the numbers. A lower gift budget or a later purchase date brings the monthly amount down.'] },
      { title: 'Choose where to keep it', p: ['Use whatever makes the money easy to leave alone. Some people open a separate savings account, and some banks let you name buckets inside one account. If it all stays in a single account, keep a list showing how much belongs to each fund.'] },
      { title: 'Use it, then start again', p: ['When the bill arrives, pay it from the fund and write down what it actually cost. Use that number to set next year’s amount. The first year is the hardest because you’re starting from zero with some dates already close.'] }
    ],
    tools: ['savings', 5, 3]
  },
  {
    slug: 'find-subscriptions-to-cancel',
    topic: 'Everyday spending',
    title: 'How to find subscriptions you forgot about and cancel them',
    searchTitle: 'How to Find & Cancel Forgotten Subscriptions',
    description: 'Find every subscription you’re paying for, work out the yearly cost, and cancel what you don’t use. Includes where to look and what to save as proof.',
    summary: 'Track down recurring charges, compare the yearly cost, and cancel what you don’t use.',
    intro: 'Subscriptions are easy to miss because each one is small and nobody asks you before it renews. Set aside half an hour, and you can find nearly all of them in one sitting.',
    sections: [
      { title: 'Look in four places', ol: ['Bank and card statements. Go back at least three months for monthly charges and a full year for annual ones.', 'Your phone. Both iPhone and Android list app subscriptions in your account settings.', 'Payment apps such as PayPal, which can hold their own list of automatic payments.', 'Your email. Search for “subscription,” “renewal,” “receipt,” and “free trial.”'], after: ['The name on a statement doesn’t always match the service. If you don’t recognize a charge, search the exact name before deciding what it is. If you still can’t place it, contact your bank or card company.'] },
      { title: 'Put them on a yearly basis', p: ['Monthly and annual charges are hard to compare until they cover the same period. Multiply the monthly ones by 12.'], table: { caption: 'Example with three subscriptions', rows: [['Streaming service: $14.99 a month', '$179.88 a year'], ['Design app: $60 a year', '$60.00 a year'], ['Cloud storage: $4.99 a month', '$59.88 a year']], total: ['Total for the year', '$299.76'] } },
      { title: 'Decide what stays', p: ['Mark each one keep, cancel, or check. These questions help:'], ul: ['When did I last use it?', 'Would I sign up again today at this price?', 'Do I already pay for something else that does the same job?', 'Is there a cheaper plan, or does someone in my household already have one?'] },
      { title: 'Cancel in the right place', p: ['Cancel through whoever bills you. If you signed up through an app store, cancel it there. Deleting an app usually doesn’t stop the charges.', 'Before you confirm, check whether you keep access until the end of the period you’ve paid for and whether there’s a cancellation fee.'] },
      { title: 'Keep proof and check the next statement', p: ['Save the confirmation email or take a screenshot with the date. Then look at your next statement to make sure the charge stopped. If it didn’t, you’ll have what you need when you contact the company or your bank.'] },
      { title: 'Stop the next one before it starts', p: ['When you start a free trial, set a reminder for two days before it ends. For annual plans, set one two weeks before renewal so you have time to decide.', 'Want to see how subscriptions compare with the rest of your week? Add them up in the [spending calculator](/go/where-is-my-money-going/).'] }
    ],
    tools: [3, 'savings', 2]
  },
  {
    slug: 'split-bills-with-roommates',
    topic: 'Shared costs',
    title: 'How to split bills with a roommate or partner',
    searchTitle: 'How to Split Bills With a Roommate or Partner',
    description: 'Compare an even split with one based on income, decide who pays which bill, and agree on what happens when costs change. Includes a worked example.',
    summary: 'Compare an even split with one based on income and agree on how payments work.',
    intro: 'Splitting costs gets tense when people are working from different numbers or never agreed on the rules. Put the full cost in front of everyone first, then choose a method you can all live with.',
    sections: [
      { title: 'List the full cost of the home', p: ['Include everything you’ll share, not only rent. Mark each amount as fixed or as an estimate.'], ul: ['Rent and renters insurance', 'Electricity, gas, water, and trash', 'Internet', 'Household supplies, and groceries if you share them', 'One-time costs such as deposits and furniture, kept on a separate list'] },
      { title: 'Choose how to split it', p: ['There isn’t one fair answer. These are the most common ways to do it:'], ul: ['Evenly. Everyone pays the same amount. It’s simple and works well when incomes and rooms are similar.', 'By income. Each person pays the same share of what they earn. This can suit couples or housemates with very different paychecks.', 'By room. The person with the bigger room or private bathroom pays more rent, and utilities are split evenly.'] },
      { title: 'See the difference in dollars', p: ['Say two people share $1,800 a month in rent and utilities. One takes home $3,000 a month and the other $2,000.'], table: { caption: 'Example of $1,800 split two ways', rows: [['Even split', '$900 and $900'], ['Split by income', '$1,080 and $720']] }, after: ['With an even split, the first person spends 30% of their pay on the home and the second spends 45%. Split by income, both spend 36%.', 'Try your own numbers in the [bill split calculator](/tools/bill-split-calculator/).'] },
      { title: 'Decide who pays what, and when', p: ['Write down whose name is on each account, who sends the payment, and what day everyone else pays their share. Set that day a few days before the due date so nobody has to cover for someone else.', 'If only one name is on a bill, that person is usually the one the company will contact about a missed payment. Keep that in mind when you divide them up.'] },
      { title: 'Agree on the awkward parts early', p: ['These are easier to talk about before they happen:'], ul: ['What if someone is short one month?', 'What if a guest stays for weeks?', 'What if someone moves out before the lease ends?', 'How will you decide on a shared purchase, and who keeps it later?'] },
      { title: 'Put it in writing and revisit it', p: ['Send everyone the same list, even if it’s only a group message. Look at it again when rent goes up, someone’s income changes, or a season brings higher bills. Check your lease as well, since it may already cover some of this.'] }
    ],
    tools: ['split', 5, 'savings']
  },
  {
    slug: 'set-a-grocery-budget',
    topic: 'Everyday spending',
    title: 'How to set a grocery budget you can stick to',
    searchTitle: 'How to Set a Realistic Grocery Budget',
    description: 'Set a grocery budget from what you really spend. Find your weekly average, choose a small change to test, and plan meals that use up what you buy.',
    summary: 'Use what you already spend to set a number, then test one change.',
    intro: 'A grocery budget copied from someone else’s household rarely lasts past the second trip. Start with what yours spends now, and change it a little at a time.',
    sections: [
      { title: 'Find your real weekly number', p: ['Look through four weeks of bank and card activity and add up what you spent at grocery stores. Decide whether household items such as detergent and paper towels count, and keep it the same from then on.'], table: { caption: 'Example of four weeks of groceries', rows: [['Week 1', '$142'], ['Week 2', '$118'], ['Week 3', '$167'], ['Week 4', '$133']], total: ['Average per week', '$140'] } },
      { title: 'Choose a first target', p: ['Go a little under your average. In this example, $130 a week is a change you can test. Dropping straight to $80 would likely end with an extra trip or takeout.', 'If your average already feels tight, keep it as the budget. Knowing the number still helps you plan the rest of your money.'] },
      { title: 'Plan from the kitchen out', p: ['Check the fridge, freezer, and pantry before you write a list. Build the first meals around whatever won’t keep, then choose meals that share ingredients.', 'The [grocery planning checklist](/go/grocery-savings-quickstart/) takes you through it in four steps.'] },
      { title: 'Compare prices the same way', p: ['A bigger package isn’t always cheaper. Look at the unit price on the shelf tag, which shows the cost per ounce or per item. A bulk buy only helps if you’ll use it before it goes bad.'] },
      { title: 'Keep a running total while you shop', p: ['Round each item to the nearest dollar and add it up on your phone. If you’re over before checkout, you can decide what goes back while you still have a choice.'] },
      { title: 'Review it after a month', p: ['Compare the new average with the old one. Then ask what got in the way:'], ul: ['Did food go to waste? Plan one fewer meal next week.', 'Did you make extra trips? Add the items you keep forgetting to a standing list.', 'Did takeout go up? Your grocery number may be too low, or you may need a few quicker meals.'], after: ['Look at both together in the [weekly spending calculator](/go/where-is-my-money-going/). A lower grocery bill doesn’t help if the money moved to delivery.'] }
    ],
    tools: [4, 3, 5]
  },
  {
    slug: 'start-an-emergency-fund',
    topic: 'Saving',
    title: 'How to start an emergency fund when money is tight',
    searchTitle: 'How to Start an Emergency Fund on a Tight Budget',
    description: 'Start an emergency fund with small amounts. Pick a first goal based on a real expense, work out what to save each payday, and decide when to use it.',
    summary: 'Pick a small first goal and build toward it a payday at a time.',
    intro: 'You’ll often hear that you need three to six months of expenses in savings. That can be a useful goal later. If you’re starting from zero, a few hundred dollars can already change how a bad week goes.',
    sections: [
      { title: 'Choose a first goal with a reason', p: ['Think of the last surprise expense that threw you off. It might have been a car repair, a dental visit, or a week of missed shifts. Use something close to that amount as your first goal.'] },
      { title: 'Turn it into a payday amount', p: ['Divide the goal by the amount you can set aside each payday to see how long it takes.'], table: { caption: 'Example of saving $500, paid every two weeks', rows: [['$20 each payday', '25 paydays'], ['$25 each payday', '20 paydays'], ['$50 each payday', '10 paydays']] }, after: ['Pick the amount that still leaves room for bills and essentials. You can test a few in the [savings goal calculator](/tools/savings-goal-calculator/).'] },
      { title: 'Find the first few dollars', p: ['Look for money that’s already leaving your account without doing much for you:'], ul: ['A [subscription you don’t use](/guides/find-subscriptions-to-cancel/)', 'A bank fee you could avoid by changing accounts or settings', 'Part of a refund, a gift, or an extra shift, before it blends into everyday spending'] },
      { title: 'Keep it close, but not too close', p: ['A savings account at an insured bank or credit union lets you get the money quickly while keeping it apart from what you spend. Check for a minimum balance or monthly fee before you open one.'] },
      { title: 'Decide what counts as an emergency', p: ['Settle this before you need it. Three questions help: Is it necessary? Is it urgent? Was it unexpected? Annual bills and holidays are expected, so give them their own [sinking fund](/guides/sinking-funds/).'] },
      { title: 'Use it when you need to', p: ['Spending the fund on a real emergency means it did its job. Afterward, go back to the same small payday amount and build it up again.', 'If you’re behind on a bill or paying high interest on a card, you may want to split extra money between that and savings. A small cushion can keep the next surprise off the card.'] }
    ],
    tools: ['savings', 5, 2]
  },
  {
    slug: 'debt-snowball-vs-avalanche',
    topic: 'Debt',
    title: 'Debt snowball or avalanche: which payoff method fits you?',
    searchTitle: 'Debt Snowball vs. Avalanche: How to Choose',
    description: 'Compare the debt snowball and debt avalanche with a worked example. See how each one works, what it costs in interest, and how to choose.',
    summary: 'See how the two methods work and what each one costs in the same example.',
    intro: 'Both methods work the same way. You pay the minimum on every debt and put anything extra toward one of them. The only difference is which debt gets the extra first.',
    sections: [
      { title: 'How each method works', ul: ['Snowball: put the extra toward the smallest balance. When it’s gone, move that whole payment to the next smallest.', 'Avalanche: put the extra toward the highest interest rate. When it’s gone, move that payment to the next highest.'], after: ['Either way, the amount you pay each month stays the same as debts drop off.'] },
      { title: 'The same debts, both ways', p: ['Say you owe $600 at 8% interest, $1,800 at 26%, and $2,500 at 12%. The minimum payments are $30, $55, and $75, and you can pay $260 a month in total.'], table: { caption: 'Estimated results at $260 a month', rows: [['Snowball: first debt paid off', 'Month 5'], ['Avalanche: first debt paid off', 'Month 14'], ['Snowball: total interest', 'About $803'], ['Avalanche: total interest', 'About $718'], ['Time to finish, either way', '22 months']] }, after: ['In this example, the avalanche saves about $85. The snowball clears a bill nine months sooner. The estimate assumes fixed rates, no new charges, and no fees, so real results will differ.'] },
      { title: 'When the snowball fits', p: ['It can help if you want an early win, or if having one less bill to track would make your month easier. Paying off a small debt also frees up its minimum payment, which gives you room if your income drops.'] },
      { title: 'When the avalanche fits', p: ['It costs the least in interest when your rates are far apart, such as a credit card next to a low-rate loan. It works best if you can keep going for a while before the first balance reaches zero.'] },
      { title: 'Before you put extra toward debt', p: ['Check these first:'], ul: ['You can cover the minimum on every account and your essentials.', 'You have a little set aside, so a surprise doesn’t go back on a card.', 'You know whether any lender charges a fee for paying early.', 'You’ve told the lender to put extra payments toward the balance if it asks how to apply them.'] },
      { title: 'Try it with one of your debts', p: ['Enter a balance, rate, and payment in the [debt payoff calculator](/tools/debt-payoff-calculator/) to see how much time and interest a higher payment would save. If you can’t cover the minimums, read [what to do when you can’t pay a bill](/guides/what-to-do-when-you-cant-pay-a-bill/) first.'] }
    ],
    tools: ['debt', 5, 'savings']
  },
  {
    slug: 'what-to-do-when-you-cant-pay-a-bill',
    topic: 'Payday planning',
    title: 'What to do when you can’t pay a bill',
    searchTitle: 'What to Do When You Can’t Pay a Bill',
    description: 'Can’t cover a bill this month? Work out which ones come first, what to ask the company before the due date, and where in the U.S. to look for help.',
    summary: 'Sort out what comes first, who to call, and what to ask.',
    intro: 'When there isn’t enough for everything, start by separating the bills that affect your home, health, and work from the ones that can wait. Then contact the companies before the due date, while you still have more options.',
    sections: [
      { title: 'Write down what’s due and what happens if it’s late', p: ['For each bill, note the amount, the due date, and what the company says about late payments. You’ll find that on the bill, in your account, or in your contract. Look for a late fee, a grace period, or a shutoff date.'] },
      { title: 'Put the essentials first', p: ['Every household is different, but many people start in this order:'], ol: ['Housing, food, and medicine', 'Utilities that keep your home safe to live in', 'What you need to get to work, such as a car payment, insurance, or transit', 'Child support and other court-ordered payments, which can carry serious consequences', 'Credit cards, medical bills, and other unsecured debt'], after: ['Being lower on the list doesn’t make a bill go away. Missed payments can add fees, hurt your credit, and lead to collections, so call those companies too.'] },
      { title: 'Call before the due date', p: ['Have your account number and the amount you can pay ready. You could say: “I can’t pay the full amount by the due date. What options do I have?” Then ask:'], ul: ['Can you move the due date or set up a payment plan?', 'Do you have a hardship or assistance program?', 'Will you waive the late fee?', 'Will this add interest or show up on my credit report?', 'Can you send me the terms in writing?'], after: ['Our [creditor call guide](/go/debt-negotiation-and-financial-hardship-resource-guide/) can help you prepare and take notes.'] },
      { title: 'Agree only to what you can keep up', p: ['A payment plan that leaves you short on rent will put you back in the same place next month. Check the new amount against your other bills in the [payday planner](/go/next-payday-survival-planner/) before you say yes.'] },
      { title: 'Look for help with the basics', p: ['In the United States, you can call 211 to ask about local help with rent, utilities, and food. Your utility company or state may also have an energy assistance program.', 'For debt, a nonprofit credit counseling agency can go over your options with you. Ask about any fees before you sign up.'] },
      { title: 'Watch out for quick fixes', p: ['Be careful with anyone who asks for money up front, guarantees to erase your debt, or tells you to stop talking to your creditors. Payday loans can also cost far more than the bill you’re trying to cover, so check the full cost first.', 'If you’ve received an eviction notice, a foreclosure notice, or court papers, don’t wait. Contact a local legal aid office and ask what deadlines apply.'] }
    ],
    tools: [5, 3, 'debt']
  },
  {
    slug: 'cost-of-moving-into-an-apartment',
    topic: 'Shared costs',
    title: 'How much money do you need to move into an apartment?',
    searchTitle: 'How Much Money Do You Need to Move Out?',
    description: 'Add up what it costs to move into an apartment, from the deposit and first month’s rent to the truck and utilities, with an example and a checklist.',
    summary: 'Add up the deposit, first month, moving costs, and everything in between.',
    intro: 'The monthly rent tells you what it costs to stay. Moving in costs more, and most of it is due within a few weeks. List it all before you sign so the first month doesn’t start with an empty account.',
    sections: [
      { title: 'Costs before you get the keys', ul: ['Application or screening fees', 'Security deposit', 'First month’s rent, and sometimes the last month’s', 'Pet or parking fees, if they apply'], after: ['Rules about deposits and fees depend on your state or city. Ask for a written list of every charge and which ones you’d get back.'] },
      { title: 'Costs of the move itself', ul: ['A truck or movers, plus gas', 'Boxes and supplies', 'Time off work', 'Rent on your old place if the two leases overlap'] },
      { title: 'Costs in the first few weeks', ul: ['Utility deposits and setup fees', 'Internet installation', 'Renters insurance, which some landlords require', 'Basics such as a shower curtain, cleaning supplies, and a first grocery run'] },
      { title: 'Add it up', p: ['Here’s an example for an apartment that rents for $1,200 a month.'], table: { caption: 'Example of move-in costs', rows: [['Security deposit', '$1,200'], ['First month’s rent', '$1,200'], ['Household basics and groceries', '$200'], ['Truck and supplies', '$150'], ['Utility setup', '$100'], ['Application fee', '$50']], total: ['Total to move in', '$2,900'] }, after: ['That’s more than twice the rent, and it doesn’t include furniture. Your numbers will depend on where you live and what you already own.'] },
      { title: 'Check the monthly cost too', p: ['Add utilities, internet, insurance, parking, and commuting to the rent. A cheaper apartment that’s farther from work can end up costing the same.', 'If you’re moving in with someone, agree on how you’ll [split the bills](/guides/split-bills-with-roommates/) before you sign. You may each be responsible for the full rent, so ask the landlord how the lease handles it.'] },
      { title: 'Work back from your move date', p: ['Subtract what you’ve already saved, then divide the rest by the paydays you have left. The [savings goal calculator](/tools/savings-goal-calculator/) does this for you. If the amount is out of reach, a later move or a roommate can bring it down.'] }
    ],
    tools: ['savings', 'split', 5]
  }
]

export const calculators = [
  {
    key: 'savings',
    path: '/tools/savings-goal-calculator/',
    title: 'Savings Goal Calculator',
    headline: 'Break a savings goal into smaller amounts.',
    description: 'Enter what you’re saving for, what you have so far, and how many times you’ll add to it. See how much to set aside each time.',
    prompt: 'Work out your amount',
    hint: 'Enter amounts in USD. Count the paychecks or months you have left before you need the money.',
    fields: [['Amount you need', 'money'], ['Amount you’ve saved so far', 'money'], ['Number of times you’ll save', 'count']],
    example: 'You need $480 for insurance and have $60. With 12 paychecks left, you’d set aside $35 from each one.'
  },
  {
    key: 'split',
    path: '/tools/bill-split-calculator/',
    title: 'Bill Split Calculator',
    headline: 'Split a bill evenly or by income.',
    description: 'Enter a shared cost and what each of you takes home. Compare an even split with one based on income.',
    prompt: 'Compare two ways to split it',
    hint: 'Enter amounts in USD. Use the same period, such as a month, for both incomes.',
    fields: [['Shared cost', 'money'], ['Your take-home pay', 'money'], ['The other person’s take-home pay', 'money']],
    example: 'The shared cost is $1,800. You take home $3,000 and your roommate takes home $2,000. An even split is $900 each. By income, you’d pay $1,080 and they’d pay $720.'
  },
  {
    key: 'debt',
    path: '/tools/debt-payoff-calculator/',
    title: 'Debt Payoff Calculator',
    headline: 'See how long it could take to pay off a debt.',
    description: 'Enter a balance, its interest rate, and what you can pay each month. Get an estimate of the time and interest until it’s paid off.',
    prompt: 'Estimate your payoff',
    hint: 'Enter amounts in USD. You’ll find the interest rate, or APR, on your statement.',
    fields: [['Balance you owe', 'money'], ['Interest rate (APR %)', 'percent'], ['Monthly payment', 'money']],
    example: 'You owe $1,500 at 24% APR. Paying $75 a month takes about 26 months and costs around $435 in interest. At $100 a month, it’s about 19 months and $301.'
  }
]
