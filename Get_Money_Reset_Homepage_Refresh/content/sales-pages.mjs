// Longer sales copy for each product page, keyed by catalog ID. product-offers.mjs still holds the headline, example, and steps.
// problems: three situations a buyer would recognize. turn: the line that answers them. fit and other: who should buy it, and who shouldn't.
// pages and inside describe the finished product file, so only add them once that file exists.
// Link to another product with [label](@slug).
const payday = 'You can’t cover this month’s bills. Start with the [free payday planner](@next-payday-survival-planner).'
const legal = 'You need advice about your own case. A lawyer or a local tenant group can help with that.'
const adviser = 'You want someone to tell you what to do with your own money. A licensed professional can give you personal advice.'

export const salesPages = {
  7: {
    problems: [['wallet', 'You keep doing the math by hand', 'Your bills are in one place, your spending is in another, and you add it all up on your phone.'], ['clipboard', 'You made a budget but never checked it', 'You know what you meant to spend. You don’t know how it compares with what you did spend.'], ['calendar', 'Your savings goals stay vague', 'You want money set aside by a certain date, but you’ve never worked out what that takes each month.']],
    turn: 'Put your plan, spending, bills, savings, and debt in one file, and let the formulas do the adding up.',
    fit: ['You’re comfortable typing numbers into Excel.', 'You want bills, savings goals, and debt in the same file as your budget.', 'You’d like to see which categories went over without working it out yourself.'],
    other: ['You don’t have Excel. The [Frugal Living Starter Kit](@frugal-living-starter-kit) is a PDF you can type in or print.', 'You want lessons that show you how to budget. The [Complete Personal Budgeting System](@complete-personal-budgeting-system) has a workbook and its own spreadsheet.']
  },
  9: {
    problems: [['calendar', 'You paid a late fee on a bill you could afford', 'The money was there. You just didn’t see the date coming.'], ['wallet', 'Autopay took money you’d already spent', 'You forgot it was set for the 9th, and it came out before payday.'], ['clipboard', 'Something renewed before you could cancel', 'You meant to compare prices first, but the deadline had already passed.']],
    turn: 'When every bill is on one page with its date and status, you can deal with it before it turns into a fee.',
    pages: [['bill-page-amounts', 'List every bill', 'Write down the amount and date, and mark which ones you’ve checked.'], ['bill-page-calendar', 'See the month in order', 'Update each bill from unpaid to scheduled to paid.'], ['bill-page-yearly', 'Plan for yearly bills', 'Work out what to set aside before a big one arrives.'], ['bill-page-renewals', 'Catch renewals early', 'Keep the renewal date, the notice deadline, and your own reminder together.']],
    inside: ['A list for every bill, with how often it’s due and whether it’s on autopay', 'Three monthly payment calendars, each with its own review', 'A planner for yearly and quarterly bills', 'An autopay checklist', 'What to say when you call about a late bill', 'A log for what each company told you', 'An Excel bill calendar that covers 12 months'],
    fit: ['You have bills due on different days all month.', 'You use autopay for some bills and pay others yourself.', 'You share the bills and want one list you can both look at.'],
    other: [payday, 'You want your bills paid for you. This helps you keep track, but it doesn’t send payments or connect to your bank.']
  },
  10: {
    problems: [['wallet', 'A good month disappears', 'You finally got paid well, but it went to catching up. Now the next slow month is on its way.'], ['clipboard', 'You budget with money that hasn’t arrived', 'A client says the payment is coming. Then it’s late, and rent isn’t.'], ['calendar', 'Most budgets don’t fit how you’re paid', 'They ask for your monthly income. Yours is different every time.']],
    turn: 'Start with what your bills need in a slow month. Then decide what to do with the extra when more comes in.',
    pages: [['income-page-baseline', 'Know your lowest number', 'Add up the bills you have to cover, including weekly and yearly ones.'], ['income-page-calendar', 'Map your income by month', 'Keep money you have apart from money you’re expecting.'], ['income-page-scenarios', 'Compare slow and busy months', 'See what’s left after bills in a low, usual, and high month.'], ['income-page-reset', 'Update it each month', 'Check what came in, what’s still late, and what to change.']],
    inside: ['A list of your essential costs, with weekly and yearly bills worked out by the month', 'A 12-month income map', 'A comparison of low, usual, and high months', 'A spending plan based on your lower income', 'A worksheet for building a cushion', 'Six monthly check-in pages', 'An Excel calculator that does the monthly math'],
    fit: ['You’re paid by the job, the shift, the hour, or in tips.', 'You have busy seasons and slow ones.', 'You want to know how much is safe to spend after a good month.'],
    other: ['You get the same paycheck every time. The [Complete Personal Budgeting System](@complete-personal-budgeting-system) will suit you better.', 'You need help with taxes on self-employment income. A tax professional or the IRS website can help with that.']
  },
  11: {
    problems: [['wallet', 'You found a charge you’d forgotten about', 'It’s been coming out for months, and you barely remember signing up.'], ['calendar', 'A free trial turned into a bill', 'You meant to cancel it. The reminder never happened.'], ['clipboard', 'You don’t know what it all adds up to', 'Each one is only a few dollars. You’ve never seen the yearly total.']],
    turn: 'Put them all on one list with the yearly cost beside each one, and it gets much easier to decide what’s worth keeping.',
    pages: [['subs-page-list', 'List what you pay for', 'Include apps, memberships, and add-ons, and mark any price you still need to check.'], ['subs-page-yearly', 'See the yearly cost', 'Turn weekly, monthly, and yearly prices into one number you can compare.'], ['subs-page-renewals', 'Get ahead of renewals', 'Write down the deadline to cancel, not just the date it renews.'], ['subs-page-savings', 'Check that it stopped', 'Count the savings once the next bill proves it.']],
    inside: ['A list for every subscription and recurring charge', 'Questions to help you decide what’s worth keeping', 'A yearly cost worksheet', 'A renewal and cancellation deadline tracker', 'A side-by-side comparison, including switching fees', 'A checklist to go through before you cancel', 'A record of cancellations and what they really saved', 'An Excel version that adds up the yearly cost for you'],
    fit: ['You pay for several apps, streaming services, or memberships.', 'You’ve found a charge you didn’t recognize.', 'You want to look at everything before deciding what to cancel.'],
    other: ['Subscriptions are only a small part of your spending. The [Frugal Living Starter Kit](@frugal-living-starter-kit) looks at food, bills, and shopping too.', 'You want an app to cancel things for you. You’ll contact each company yourself.']
  },
  12: {
    problems: [['calendar', 'It’s 6 p.m. and there’s no plan', 'You’re tired, everyone’s hungry, and takeout is the easy answer again.'], ['clipboard', 'You throw out food you meant to cook', 'It went to the back of the fridge, and by the time you found it, it was too late.'], ['wallet', 'You shop without a list and still need things', 'You spent more than you wanted, and there’s still nothing that makes a full meal.']],
    turn: 'Look at what you have, plan a few meals around your week, and buy only what’s missing.',
    pages: [['meal-page-usefirst', 'Use what won’t last', 'List the food to use first and what you could make with it.'], ['meal-page-bank', 'Keep a list of easy meals', 'Save the ones your household already likes, with a backup for busy nights.'], ['meal-page-week', 'Plan around your week', 'Leave room for leftovers, nights out, and days you don’t want to cook.'], ['meal-page-list', 'Buy only what’s missing', 'Take away what you already have before you write the list.']],
    inside: ['Pages for listing what’s in your pantry, fridge, and freezer', 'A meal idea bank and a four-week rotation', 'Four weeks of meal plans', 'A shopping list for each week', 'A page for prep and leftovers each week', 'A worksheet for comparing prices by size', 'An Excel planner for your meals, pantry, and shopping list'],
    fit: ['You want to waste less food and make fewer last-minute trips.', 'Your week changes and you need a plan that can change too.', 'You already have meals you like and want help organizing them.'],
    other: ['You want recipes or a set menu. This is a planner for the meals you already make.', 'You need a meal plan for a medical condition. A doctor or dietitian can help you with that.', 'You just want to plan one shopping trip. The [free grocery planner](@grocery-savings-quickstart) will do that.']
  },
  13: {
    problems: [['clipboard', 'You try to change everything at once', 'No eating out, no shopping, no fun. It lasts about a week.'], ['wallet', 'You cut back but can’t see a difference', 'You skipped a few things, but you never checked whether it saved any money.'], ['calendar', 'You never get around to starting', 'Going through all your spending sounds like a whole weekend, so it keeps getting put off.']],
    turn: 'Do one short activity a day. Skip the ones that don’t fit, and keep what works.',
    pages: [['challenge-page-day2', 'Notice your habits', 'The first days are for looking, not cutting.'], ['challenge-page-day17', 'Try one small change', 'Pick a short window and a category you choose.'], ['challenge-page-day18', 'Compare before you buy', 'Work out which size or brand really costs less.'], ['challenge-page-tracker', 'Record what it saved', 'Keep guesses apart from money you really saved.']],
    inside: ['30 activities, most of them 5 to 10 minutes long', 'A starting page for choosing what to focus on', 'Prompts for food, bills, subscriptions, transport, and shopping', 'A page for planning a small experiment', 'A tracker for what you expected and what you really saved', 'A month-end review and a plan for next month', 'An Excel tracker for all 30 days'],
    fit: ['You like having one small thing to do each day.', 'You want to test changes before you commit to them.', 'You’ve tried a no-spend month and it was too strict.'],
    other: ['You want to try a shorter version first. The [25-Day Checklist](@25-day-checklist) is free.', payday]
  },
  14: {
    problems: [['wallet', 'Your internet bill went up again', 'The promotion ended, and you only noticed after a few months of the higher price.'], ['clipboard', 'You can’t tell which deal is cheaper', 'One has a lower monthly price. The other has no setup fee. The ads don’t make it easy.'], ['calendar', 'You keep putting off the call', 'You know you should ask for a better rate, but you’re not sure what to say.']],
    turn: 'Compare the full cost over the same number of months, and you’ll know whether switching is worth the trouble.',
    fit: ['You haven’t compared your household bills in the last year.', 'A promotional price has ended or is about to.', 'You want the numbers in front of you before you call.'],
    other: ['Most of your spending is on food and shopping. Try the [Frugal Living Starter Kit](@frugal-living-starter-kit).', 'You’re behind on a bill. Read our [free guide to calling a creditor](@debt-negotiation-and-financial-hardship-resource-guide) first.']
  },
  15: {
    problems: [['wallet', 'One repair wipes you out', 'A tire or a tooth can undo months of being careful.'], ['calendar', 'Three to six months sounds impossible', 'That’s the advice you always hear. It’s hard to start when the goal is that far away.'], ['clipboard', 'You save, then you have to use it', 'You put money aside, something came up, and now you feel like you’re back at zero.']],
    turn: 'Pick one emergency and save for that first. A small fund you can finish beats a big one you never start.',
    fit: ['You have little or nothing set aside right now.', 'You want a first goal you can reach soon.', 'You used your savings and want to build them up again.'],
    other: [payday, 'You’re saving for something you know is coming. The [Sinking Funds & Major Purchases Planner](@sinking-funds-and-major-purchases-planner) is made for that.']
  },
  16: {
    problems: [['calendar', 'December surprises you every year', 'The holidays are on the same date each time, and they still end up on a credit card.'], ['wallet', 'A yearly bill eats a whole paycheck', 'Insurance or registration comes due, and everything else has to wait.'], ['clipboard', 'You’re saving for five things at once', 'It’s all in one account, so you can’t tell what’s for the car and what’s for the trip.']],
    turn: 'Divide the cost by the months you have left. A bill that used to be a shock becomes a small amount you set aside.',
    fit: ['You have bills that come once or twice a year.', 'You’re planning a big purchase and want to pay cash.', 'You want to know how much to save for each thing, each month.'],
    other: ['You don’t have any savings for emergencies yet. Look at the [Emergency Fund Builder](@emergency-fund-builder) first.', payday]
  },
  17: {
    problems: [['wallet', 'Everything costs more, and you don’t know where to start', 'Food, power, phone, streaming. Each one went up a little.'], ['clipboard', 'You’ve already cut the easy things', 'You gave up the obvious extras, and money is still tight.'], ['calendar', 'The savings don’t last', 'You cut back for a month, then the costs creep up again.']],
    turn: 'Take one kind of cost at a time, change one thing, and check a later bill to see if it worked.',
    fit: ['You want to look at groceries, bills, and subscriptions, not just one of them.', 'You’d rather work through one area at a time.', 'You want to see proof that a change saved money.'],
    other: ['You only want to look at subscriptions. The [Subscription Audit Kit](@subscription-and-recurring-expense-audit-kit) covers those by themselves.', 'You want something you can buy today. The [Frugal Living Starter Kit](@frugal-living-starter-kit) is a good place to begin.']
  },
  18: {
    problems: [['clipboard', 'You don’t know the total', 'You know it’s a lot. You’ve been avoiding adding it up.'], ['calendar', 'Every payment has a different date', 'Three cards, a loan, and a medical bill, all due on different days.'], ['wallet', 'You’re not sure who you owe now', 'A bill was sold or moved to a new company, and the letters don’t match.']],
    turn: 'You can’t choose a plan until you can see the whole list. Getting it on paper is the first step.',
    fit: ['You have more than one debt.', 'You’ve been putting off adding it up.', 'You want to be organized before you call anyone or choose a plan.'],
    other: ['You already have a list and want to compare payoff plans. Look at the [Debt Payoff Planning System](@debt-payoff-planning-system).', 'You can’t make a payment this month. Read our [free guide to calling a creditor](@debt-negotiation-and-financial-hardship-resource-guide).']
  },
  19: {
    problems: [['wallet', 'You pay every month and the balance barely moves', 'Interest takes most of the payment, and it’s hard to see any progress.'], ['clipboard', 'Everyone gives you different advice', 'Smallest balance first. Highest rate first. You’re not sure it matters.'], ['calendar', 'You can’t see an end date', 'It’s hard to stick with something when you don’t know when it stops.']],
    turn: 'Run both plans with your own numbers. Then choose the one you can afford and keep up with.',
    fit: ['You can cover all your minimum payments.', 'You have a little extra to put toward debt.', 'You want to compare plans before you commit to one.'],
    other: ['You can’t cover the minimums. Read our [free guide to calling a creditor](@debt-negotiation-and-financial-hardship-resource-guide) first.', 'You don’t have a full list of your debts yet. The [Debt Organization Starter Kit](@debt-organization-starter-kit) comes first.']
  },
  20: {
    problems: [['clipboard', 'Your report looks like another language', 'Charge-off, revolving, tradeline. Nobody ever explained what any of it means.'], ['wallet', 'Your score changed and you don’t know why', 'You didn’t do anything different, but the number moved.'], ['calendar', 'You’re about to rent or borrow', 'Someone is going to check your credit, and you’d like to see it first.']],
    turn: 'Once you can read each part of the report, you can spot mistakes and ask better questions.',
    fit: ['You’ve never read your credit report all the way through.', 'You’re planning to rent or borrow in the next year.', 'You want to understand credit before you make changes.'],
    other: ['You want someone to remove correct information from your report. No course or company can promise that.', 'Your main worry is what you owe. Start with the [Debt Organization Starter Kit](@debt-organization-starter-kit).']
  },
  22: {
    problems: [['clipboard', 'You’re not sure what to fix first', 'Do you pay down the card or work on your credit? You keep reading different answers.'], ['wallet', 'You owe money in a few places', 'You make the payments, but you’ve never seen it all together.'], ['calendar', 'You have a goal with a deadline', 'You’d like a better apartment or a car loan, and you’re not sure you’re ready.']],
    turn: 'Debt and credit affect each other, so it helps to learn them side by side.',
    fit: ['You’re new to both subjects.', 'You want to see how paying off debt shows up on a credit report.', 'You’d rather have one set of lessons than two.'],
    other: ['You only need help with your credit report. Look at the [credit course](@credit-understanding-and-improvement-course).', 'You’re behind on payments now. Read our [free guide to calling a creditor](@debt-negotiation-and-financial-hardship-resource-guide).']
  },
  23: {
    problems: [['clipboard', 'Your ad gets a lot of “is this available?”', 'You answer the same questions over and over because the details aren’t in the ad.'], ['wallet', 'You’re worried about getting stuck with the rent', 'If a roommate pays late, the landlord may still come to you.'], ['calendar', 'You never talked about guests or cleaning', 'It felt awkward to bring up. Now it’s an argument.']],
    turn: 'Put the details in the ad and the agreement in writing, and most of those conversations happen before move-in.',
    fit: ['You’re advertising a room.', 'You want bills, guests, and chores agreed on in writing.', 'You’re moving in with a friend and want to stay friends.'],
    other: [legal, 'You already live together and want to track shared bills. Look at the [Shared Household Finance System](@shared-household-finance-system).']
  },
  24: {
    problems: [['clipboard', 'You don’t know what to ask', 'Someone wants to see the room. You’re not sure how to find out if they’d be a good fit.'], ['wallet', '“We’ll figure out the bills later”', 'Later comes, and one person has paid for the internet three months in a row.'], ['calendar', 'You both remember it differently', 'You agreed on something when they moved in, but nobody wrote it down.']],
    turn: 'Sort out the money and the house rules while everyone is still being polite about it.',
    fit: ['You’re renting out a room or looking for someone to share with.', 'You want to ask everyone the same questions.', 'You want rent, bills, and house rules on paper before move-in day.'],
    other: [legal, 'You only want to split the bills. Try our [free tools](/tools/).']
  },
  25: {
    problems: [['wallet', 'The cheaper place might not be cheaper', 'The rent is lower, but it’s 40 minutes away and the heat is extra.'], ['clipboard', 'Every listing leaves something out', 'One includes water, another charges for parking, and a third doesn’t say.'], ['calendar', 'You have to decide fast', 'Someone else is looking at it this afternoon, and you’re doing math in the parking lot.']],
    turn: 'Compare the full monthly cost of each place, and the right answer is often easier to see.',
    fit: ['You’re choosing between two or more places.', 'You’re deciding whether to renew your lease or move.', 'You want to count utilities, parking, and travel as well as rent.'],
    other: ['You’ve chosen a place and want to plan the move. Look at the [Moving & Renting Financial Planner](@moving-and-renting-financial-planner).', legal]
  },
  26: {
    problems: [['wallet', 'You’re always the one who pays first', 'People pay you back, mostly. You’re tired of asking.'], ['clipboard', 'Nobody knows what’s been paid', 'You thought they had it. They thought you did. Now there’s a late fee.'], ['calendar', 'Splitting it evenly doesn’t feel fair', 'One of you earns more or uses more, and you haven’t found a good way to talk about it.']],
    turn: 'When everyone can see the bill, the date, and their share, nobody has to chase anybody.',
    fit: ['You share bills with a partner, family, or roommates.', 'You want to agree on a fair way to split them.', 'You’re tired of keeping track in text messages.'],
    other: ['You’re still looking for a roommate. Look at the [Complete Roommate Toolkit](@roommate-toolkit).', 'You want an app that moves the money for you. This keeps track of who owes what, and you pay each other yourselves.']
  },
  27: {
    problems: [['wallet', 'The rent was only the start', 'There’s a deposit, an application fee, a truck, and a shower curtain, all in the same week.'], ['calendar', 'You might pay rent twice', 'Your new lease starts before the old one ends.'], ['clipboard', 'You don’t know if you’ve saved enough', 'You have some money put away, but you’ve never added up the whole move.']],
    turn: 'List each cost with the day it’s due, and you’ll see whether the money will be there in time.',
    fit: ['You’re planning a move in the next few months.', 'You’re renting for the first time.', 'You want to separate costs you know from costs you’re guessing.'],
    other: ['You’re still choosing between places. Look at the [Rent & Housing Cost Optimizer](@rent-and-housing-cost-optimizer).', 'You need to save up first. The [Sinking Funds & Major Purchases Planner](@sinking-funds-and-major-purchases-planner) can help.']
  },
  28: {
    problems: [['clipboard', 'Nobody taught you this', 'Everyone seems to know how to budget, and you feel like you missed that class.'], ['calendar', 'You start, then you lose track', 'You read three articles and watched a video. You still don’t know what to do on Monday.'], ['wallet', 'You’re nervous about making a mistake', 'It’s hard to practice when it’s your own rent money.']],
    turn: 'One short lesson a day gives you a clear next step. You practice on made-up households first, so a mistake doesn’t cost you anything.',
    fit: ['You’re a beginner, or you want to start again from the basics.', 'You can set aside a little time most days.', 'You learn best by trying it yourself.'],
    other: ['You only want to get your papers and bills in order. Look at the [7-Day Financial Organization Intensive](@7-day-financial-organization-intensive).', 'You’d like to start free. The [25-Day Checklist](@25-day-checklist) has one small task a day.']
  },
  29: {
    problems: [['clipboard', 'The mail pile has its own chair', 'Some of it is junk. Some of it might be important. You haven’t looked.'], ['calendar', 'You can’t find it when you need it', 'Someone asks for a tax form or the car title, and you lose an evening looking.'], ['wallet', 'Bills arrive in five different ways', 'Paper, email, an app, a text, and one you only see when it’s late.']],
    turn: 'Give it one week. Do one job a day, and you’ll know where everything is.',
    fit: ['Your bills and records are in several places.', 'You want to finish in a week.', 'You’d like a simple way to keep it tidy afterward.'],
    other: ['You’re organized but still run out of money. Look at the [Complete Personal Budgeting System](@complete-personal-budgeting-system).', 'You only need to keep track of bills. Look at the [Bill Calendar & Payment Organizer](@bill-calendar-and-payment-organizer).']
  },
  30: {
    problems: [['clipboard', 'You nod along when people talk about money', 'You don’t want to ask what APR means, so you don’t.'], ['wallet', 'Fees keep showing up', 'You’re not sure what they’re for or how to avoid the next one.'], ['calendar', 'You’re on your own for the first time', 'New job, new apartment, first real bills. It’s a lot to learn at once.']],
    turn: 'Start with a bank statement and work up from there. Nothing assumes you already know.',
    fit: ['You’re opening your first account or getting your first paycheck.', 'You want plain explanations with examples.', 'You’re helping a teenager or young adult learn.'],
    other: ['You know the basics and want a daily plan. Look at the [30-Day Money Reset](@30-day-money-reset).', 'You want to learn about investing. Look at [Investing Fundamentals for Beginners](@investing-fundamentals-for-beginners).']
  },
  31: {
    problems: [['wallet', 'Every money talk turns into a fight', 'It only comes up when something’s gone wrong.'], ['clipboard', 'One of you carries all of it', 'One person knows every bill and every date. The other would like to help but doesn’t know how.'], ['calendar', 'You agreed on a plan, then it faded', 'It worked for a month, and nobody brought it up again.']],
    turn: 'A short, regular check-in means you talk about money before there’s a problem.',
    fit: ['You share a home and some of the bills.', 'You want to split up the work, not just the cost.', 'You’d like to know what to talk about and when.'],
    other: ['You only need to track shared bills. Look at the [Shared Household Finance System](@shared-household-finance-system).', 'Talking about money at home doesn’t feel safe. In the U.S., you can call the National Domestic Violence Hotline at 1-800-799-7233.']
  },
  32: {
    problems: [['clipboard', 'You learn things and don’t use them', 'It made sense when you read it. Then you looked at your own bills and got stuck.'], ['wallet', 'You have tools you never open', 'You downloaded a budget template and weren’t sure what to put where.'], ['calendar', 'You want more than one lesson', 'You’d like to work through it properly instead of picking up tips here and there.']],
    turn: 'Learn the skill, try it on an example, then use the matching tool with your own numbers.',
    fit: ['You want lessons and tools that go together.', 'You plan to work through a full course.', 'You like to practice before you use your own numbers.'],
    other: ['You only want the course. Look at the [30-Day Money Reset](@30-day-money-reset).', 'You already know how to budget and only want the files. Look at the [Complete Personal Budgeting System](@complete-personal-budgeting-system).']
  },
  33: {
    problems: [['clipboard', 'The words get in the way', 'Index fund, expense ratio, asset allocation. You close the page before you finish it.'], ['wallet', 'You’re afraid of losing money', 'You’ve worked hard for it, and it’s hard to tell a real risk from a scary headline.'], ['calendar', 'You feel like you’re late', 'Other people seem to have started years ago, and you don’t want to rush in to catch up.']],
    turn: 'Learn what the words mean and what the fees do, so you can ask good questions before you put any money in.',
    fit: ['You’ve never invested, or you did it without understanding it.', 'You want to know what risk and fees mean.', 'You’d like to learn without being sold an investment.'],
    other: ['You don’t have savings for an emergency yet. Read our [Emergency Fund Builder](@emergency-fund-builder) page first.', adviser]
  },
  34: {
    problems: [['calendar', 'It’s so far away that you put it off', 'Or it’s closer than you’d like, and that’s why you don’t look.'], ['wallet', 'You don’t know how much is enough', 'You’ve seen huge numbers online, and they don’t look anything like your life.'], ['clipboard', 'You signed up at work and forgot about it', 'Money comes out of your paycheck, but you couldn’t say where it goes.']],
    turn: 'See how the pieces fit together with simple numbers first. Then you’ll know what to look up for yourself.',
    fit: ['You want to understand the basics at any age.', 'You’d like to see how one change affects the rest of a plan.', 'You want a list of questions to take to your employer or a professional.'],
    other: ['You’re retiring soon and need exact numbers. The Social Security Administration and a licensed professional can help with those.', adviser]
  },
  35: {
    problems: [['calendar', 'Everything is changing at once', 'New job, new baby, new address. The bills didn’t stop while you sorted it out.'], ['clipboard', 'You don’t know what you’re forgetting', 'There’s a deadline somewhere, and you’re worried you’ll find out after it passes.'], ['wallet', 'Your old budget doesn’t work anymore', 'The income changed or the costs did, and the numbers you had are out of date.']],
    turn: 'Work out what’s urgent, what can wait, and what you still need to ask.',
    fit: ['Your income, home, or family is about to change, or just did.', 'You want deadlines and costs in one place.', 'You need to know what to deal with first.'],
    other: [payday, 'You need legal advice about a divorce, benefits, or a custody case. A lawyer or legal aid office can help.']
  },
  36: {
    problems: [['clipboard', 'The message looked real', 'It had the right logo and your name. You almost clicked.'], ['calendar', 'They wanted an answer right now', 'Pay today or lose your account. It’s hard to think when someone is rushing you.'], ['wallet', 'You worry about someone you love', 'A parent gets three strange calls a week, and you’re not there to pick up.']],
    turn: 'Scams depend on you acting quickly. A few habits and a list of numbers you trust give you time to check.',
    fit: ['You get suspicious texts, calls, or emails.', 'You want to help a parent or teenager stay safe.', 'You’d like your important records in one secure place.'],
    other: ['You’ve already sent money to a scammer. Call your bank right away, then report it at ReportFraud.ftc.gov.', 'Someone is using your identity. IdentityTheft.gov has free recovery steps.']
  },
  37: {
    problems: [['clipboard', 'All your goals say “someday”', 'A house, a car, going back to school. None of them has a date.'], ['wallet', 'Your goals compete with each other', 'Every dollar for one is a dollar you didn’t put toward another.'], ['calendar', 'You lose interest halfway', 'It’s a long wait, and it’s hard to tell if you’re on track.']],
    turn: 'Give each goal a cost and a date. Then you can see what each one needs and which should come first.',
    fit: ['You have more than one goal you’re saving for.', 'Your goals are a year or more away.', 'You want to choose an order and stick to it.'],
    other: ['You’re saving for a bill due this year. Look at the [Sinking Funds & Major Purchases Planner](@sinking-funds-and-major-purchases-planner).', payday]
  },
  38: {
    problems: [['clipboard', 'Spreadsheets aren’t for you', 'You open one, break a formula, and close it again.'], ['wallet', 'You check your balance and guess', 'It looks fine today. You’re not sure what’s about to come out of it.'], ['calendar', 'Your plan is spread around', 'Bills on the fridge, savings in an app, and the budget in your head.']],
    turn: 'Seeing your budget, bills, and savings together makes it easier to know what you can spend.',
    fit: ['You’d rather use a website than paper or Excel.', 'You want bills, spending, and savings together.', 'You like quick answers from a few numbers.'],
    other: ['You want something you can use now. Our [free tools](/tools/) work in your browser with no account.', 'You want a file you own. Look at the [Complete Personal Budgeting System](@complete-personal-budgeting-system).']
  },
  39: {
    problems: [['calendar', 'You learn a lot, then stop', 'You were interested for a few weeks, and then life got busy.'], ['clipboard', 'There’s too much advice out there', 'Everyone online has a rule, and half of them disagree.'], ['wallet', 'Your questions keep changing', 'Last year it was rent. This year it’s credit, or a new baby.']],
    turn: 'A new topic now and then keeps you learning without having to take it all in at once.',
    fit: ['You know the basics and want to keep going.', 'You like learning a little at a time.', 'You want to practice as well as read.'],
    other: ['You want to start from the beginning. Look at the [30-Day Money Reset](@30-day-money-reset).', 'You’d like to read something now. Our [guides](/guides/) are free.']
  },
  40: {
    problems: [['clipboard', 'The lesson ends and you’re on your own', 'You understood it. Now you need somewhere to try it.'], ['wallet', 'The tool doesn’t explain itself', 'It gave you a number, but not what to do about it.'], ['calendar', 'You want to see progress', 'You’re trying, but you can’t tell if this month went better than last month.']],
    turn: 'Lessons explain the number, and tools show you yours. They work better together.',
    fit: ['You want lessons and tools together.', 'You’d use it most months.', 'You want to compare one month with the next.'],
    other: ['You don’t want to pay every month. The [Complete Personal Budgeting System](@complete-personal-budgeting-system) is a one-time purchase.', 'You’d like to try something first. Our [free tools](/tools/) and [guides](/guides/) don’t need an account.']
  },
  41: {
    problems: [['clipboard', 'Your goals are in three places', 'A note on your phone, a savings account, and a page in a notebook.'], ['wallet', 'You can’t tell how close you are', 'You’ve been saving, but you’d have to stop and add it all up.'], ['calendar', 'You forget to check', 'If it isn’t in front of you, weeks go by.']],
    turn: 'When you can see every goal together, it’s easier to choose where the next dollar goes.',
    fit: ['You’re working on several goals at once.', 'You want to see progress quickly.', 'You already have a budget and want an overview.'],
    other: ['You don’t have a budget yet. Look at the [Complete Personal Budgeting System](@complete-personal-budgeting-system).', 'You only have one goal. Our [free tools](/tools/) can help you plan it.']
  },
  42: {
    problems: [['wallet', 'You think you can afford it', 'The payment sounds fine by itself. You’re less sure once the other bills come out.'], ['clipboard', 'You’re weighing two jobs', 'One pays more. The other is closer and has better hours.'], ['calendar', 'You find out too late', 'You said yes, and two months later the budget doesn’t work.']],
    turn: 'Change one number and look at what’s left. It’s better to find out on a screen than after you’ve signed.',
    fit: ['You’re facing a decision that changes your monthly costs or income.', 'You know what you spend now.', 'You want to compare choices side by side.'],
    other: ['You don’t know your monthly costs yet. Start with the [free spending calculator](@where-is-my-money-going).', adviser]
  },
  43: {
    problems: [['wallet', 'Your budget works until two things change', 'Your hours get cut the same month the insurance goes up.'], ['clipboard', 'The beginner advice doesn’t help anymore', 'You already make a budget. You need help with the harder parts.'], ['calendar', 'You react instead of planning', 'You fix each problem as it comes, and there’s always another one.']],
    turn: 'Practice on hard cases before you’re in one, and you’ll already know what your choices are.',
    fit: ['You already keep a budget.', 'You deal with uneven income, several debts, or both.', 'You like working through detailed examples.'],
    other: ['You’re new to budgeting. Look at the [30-Day Money Reset](@30-day-money-reset).', adviser]
  },
  44: {
    problems: [['calendar', 'You don’t finish courses by yourself', 'You mean to. Then a week goes by, and nobody notices.'], ['clipboard', 'You have questions and no one to ask', 'It feels too personal for friends and too small for a professional.'], ['wallet', 'You wonder if you’re the only one', 'Money is hard to talk about, so it seems like everyone else has it worked out.']],
    turn: 'Working through an example with other people shows you more than one way to solve it.',
    fit: ['You learn by talking things through.', 'You like having a set time to show up.', 'You’d rather use made-up examples than share your own finances.'],
    other: ['You like to go at your own pace. Look at the [30-Day Money Reset](@30-day-money-reset).', adviser]
  },
  45: {
    problems: [['clipboard', 'You get stuck at the same place', 'You’ve opened the worksheet three times and stopped at the same box.'], ['calendar', 'Videos go too fast', 'You keep pausing and rewinding, and it still doesn’t match your screen.'], ['wallet', 'You don’t want to be judged', 'You’d ask for help if you knew the person wouldn’t make you feel bad about it.']],
    turn: 'It’s quicker to learn when someone goes through it with you, one step at a time.',
    fit: ['You want to learn how to use a budget or spreadsheet.', 'You learn best with someone beside you.', 'You want to be able to do it alone afterward.'],
    other: ['You only have a quick question about a product. [Contact us](/contact/) and we’ll help.', adviser]
  },
  46: {
    problems: [['clipboard', 'Your plans don’t talk to each other', 'You have a budget, a savings goal, and a debt plan, and together they need more money than you have.'], ['wallet', 'You’re not sure what comes first', 'Save more or pay off the card? You go back and forth every month.'], ['calendar', 'One change throws everything off', 'A bill goes up, and you have to rework all of it.']],
    turn: 'Build one plan that covers all three, so a change in one place shows you what to adjust in the others.',
    fit: ['You already know how to make a budget.', 'You’re saving and paying off debt together.', 'You like working on bigger projects with clear steps.'],
    other: ['You’re starting from the beginning. Look at the [30-Day Money Reset](@30-day-money-reset).', 'You only want to pay off debt. Look at the [Debt Payoff Planning System](@debt-payoff-planning-system).']
  }
}
