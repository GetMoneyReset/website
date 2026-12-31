// Product page copy, keyed by catalog ID. headline is the H1. description is both the intro and the search description,
// so keep it between about 110 and 155 characters.
const payday = { toolLabel: 'Try the free payday planner', toolSlug: 'next-payday-survival-planner' }
const spending = { toolLabel: 'Try the free spending calculator', toolSlug: 'where-is-my-money-going' }
const scorecard = { toolLabel: 'Try the free scorecard', toolSlug: 'financial-reset-scorecard' }
const checklist = { toolLabel: 'Get the free 25-Day Checklist', toolSlug: '25-day-checklist' }

export const productOffers = [
  {
    id: 10, ...payday,
    headline: 'Budget with confidence when your income changes.',
    description: 'A budgeting workbook and calculator for freelance, gig, tip, and hourly income. Cover your bills first and plan for months when less comes in.',
    exampleTitle: 'Example: two payments on different days',
    example: [['In your account today', '$420'], ['Your share of rent, due Friday', '$350'], ['Invoice you expect next week', '$280 (estimate)']],
    takeaway: 'Today’s $420 covers the $350 due on Friday and leaves $70. The invoice doesn’t count until it’s paid, so leave it out for now.',
    activities: ['List the bills you have to pay even in a slow month.', 'Mark money you expect as an estimate until it reaches your account.', 'Decide which bills to pay as each payment arrives.']
  },
  {
    id: 11, ...spending,
    headline: 'Find the subscriptions you’re still paying for.',
    description: 'A workbook and spreadsheet for tracking subscriptions. List every recurring charge, see its yearly cost, and check renewal dates before you pay.',
    exampleTitle: 'Example: three subscriptions',
    example: [['Cloud storage', '$3 a month · Keep'], ['Streaming service', '$14 a month · Do I still watch it?'], ['Design app', '$60 a year · Check the renewal date']],
    takeaway: 'The design app works out to $5 a month, but you’ll pay the full $60 on the day it renews. Write down both numbers so it doesn’t surprise you.',
    activities: ['Go through your statements and list monthly and yearly charges.', 'Write down when each one renews and where to cancel it.', 'Choose keep, check, or cancel, and save the confirmation if you cancel.']
  },
  {
    id: 13, ...checklist,
    headline: 'Spend less in 30 days, one small change at a time.',
    description: 'A 30-day spending challenge with short daily exercises and a tracker. Change one habit at a time, see what you save, and keep what works for you.',
    exampleTitle: 'Example: one week of the challenge',
    example: [['The habit', 'Buying lunch at work'], ['The change', 'Bring lunch two days this week'], ['The result', 'Compare the cost and the time it took']],
    takeaway: 'Count the groceries you used as well as the lunches you skipped. If packing lunch took too long, try something simpler next week.',
    activities: ['Pick a habit you can realistically change.', 'Write down what you spent and what made it easy or hard.', 'Keep the changes that fit your life and drop the ones that don’t.']
  },
  {
    id: 14, ...spending,
    headline: 'Lower the household bills you pay every month.',
    description: 'A workbook for comparing household bills. Check what you pay for utilities, internet, and other services, and see whether switching would save money.',
    exampleTitle: 'Example: two internet plans',
    example: [['Your current plan', '$65 a month'], ['The new quote', '$55 a month'], ['Setup fee to switch', '$40']],
    takeaway: 'The new plan costs $10 less a month, but the $40 setup fee means you won’t start saving until month five.',
    activities: ['Write down the full bill, including equipment and fees.', 'Ask when a promotional price ends and what you’d pay after that.', 'Compare the total cost of each plan over the same number of months.']
  },
  {
    id: 15, ...payday,
    headline: 'Build an emergency fund from a small first goal.',
    description: 'An emergency fund planner for starting small. Choose a first savings goal, work out an amount you can afford, and track your progress as you go.',
    exampleTitle: 'Example: a first savings goal',
    example: [['What it’s for', 'A car repair'], ['First goal', '$120'], ['Amount to save', '$15 when you can']],
    takeaway: 'Saving $15 eight times gets you to $120. If you have to skip a week, move your target date instead of giving up on the goal.',
    activities: ['Think of a surprise cost that would be hard to cover today.', 'Set a first goal you can reach with the money you have.', 'Check that what you’re saving still leaves enough for bills and food.']
  },
  {
    id: 16, ...payday,
    headline: 'Save for big expenses before they’re due.',
    description: 'A sinking fund calculator and workbook for annual bills and big purchases. See how much to set aside each month so you have the money on time.',
    exampleTitle: 'Example: a yearly bill due in four months',
    example: [['The bill', '$240'], ['Saved so far', '$60'], ['Left to save', '$180']],
    takeaway: 'Setting aside $45 a month for four months covers the $180. If the bill turns out higher or lower than you expected, update the amount.',
    activities: ['Write down what it will cost, when it’s due, and what you’ve saved.', 'Count the months or paydays you have left.', 'Update the plan if the price or date changes.']
  },
  {
    id: 17, ...checklist,
    headline: 'Cut everyday costs without tackling everything at once.',
    description: 'A bundle of tools for reducing everyday expenses. Work through groceries, household bills, and subscriptions one at a time and record what you save.',
    exampleTitle: 'Example: three places to look',
    example: [['Groceries', 'Check the pantry before you shop'], ['Household bills', 'Compare the full monthly cost'], ['Subscriptions', 'Check the next renewal date']],
    takeaway: 'Choose one to start with. Write down what you paid before and after so you can see what you really saved.',
    activities: ['Group your regular costs by category.', 'Pick one expense and decide what you’ll change.', 'Check a later receipt or statement to see if it worked.']
  },
  {
    id: 18, ...payday,
    headline: 'Put all your debts in one clear list.',
    description: 'A debt tracker workbook and calculator for getting organized. See who you owe, how much, the minimum payments, and when each one is due.',
    exampleTitle: 'Example: one account on your list',
    example: [['Account', 'Credit card A'], ['Balance on the statement', '$680'], ['Minimum payment', '$35, due June 12']],
    takeaway: 'Take every number from the same statement and write down its date. If something is missing, leave a note so you remember to look it up.',
    activities: ['Gather the latest statement for each debt.', 'Write down each balance, minimum payment, and due date.', 'Mark anything you still need to find out.']
  },
  {
    id: 19, ...payday,
    headline: 'Compare ways to pay off your debt.',
    description: 'A debt payoff planner with a workbook and spreadsheet. Compare monthly payments side by side and choose a plan that fits your budget.',
    exampleTitle: 'Example: two payment amounts',
    example: [['What you need first', 'Your balance and interest rate'], ['Plan A', 'Pay $60 a month'], ['Plan B', 'Pay $90 a month']],
    takeaway: 'Use the same balance, interest rate, and start date for both plans. That way, the only thing you’re comparing is the payment.',
    activities: ['Copy the balance and rate from your latest statement.', 'Compare different payments using the same starting numbers.', 'Update the plan when your balance, rate, or budget changes.']
  },
  {
    id: 20, ...scorecard,
    headline: 'Learn how to read your credit report.',
    description: 'A beginner’s course on credit reports and credit scores. Learn what each part means, what can affect your score, and how to check for mistakes.',
    exampleTitle: 'Example: checking one account',
    example: [['On your report', 'The account name and date opened'], ['Check it against', 'A statement you already have'], ['Write down', 'Anything that doesn’t match']],
    takeaway: 'Go through one account at a time. If something looks wrong, write down exactly where it appears so you can ask about it.',
    activities: ['Learn the common words used in credit reports and scores.', 'Practice reading a sample account.', 'Make a list of questions about your own report.']
  },
  {
    id: 21, freeGuide: true, ...payday,
    toolLabel: 'Open the free payday planner',
    headline: 'What to ask before you call a creditor.',
    description: 'A free guide for when you can’t make a payment. Prepare for the call, know what to ask about hardship options, and keep a record of the answers.',
    exampleTitle: 'Before, during, and after the call',
    example: [['Before', 'Find your statement, amount due, and due date'], ['During', 'Ask what options they have and what each one costs'], ['After', 'Write down the date and ask for the details in writing']],
    takeaway: 'You could start with: “I’m calling about my next payment. What options do I have, and where can I read the terms?”',
    activities: ['Write down which payment you’re calling about and how much you can pay.', 'Ask how each option would change your payment, due date, and total cost.', 'Write down who you spoke to and what they said, and read the terms before you agree.']
  },
  {
    id: 22, ...scorecard,
    headline: 'Learn the basics of debt and credit in one place.',
    description: 'A beginner’s bundle for understanding debt and credit. Organize what you owe, compare ways to pay it off, and learn how credit reports work.',
    exampleTitle: 'Example: how the bundle fits together',
    example: [['First', 'List your debts and their due dates'], ['Next', 'Compare two ways to pay one off'], ['Then', 'Learn to read one part of a credit report']],
    takeaway: 'You only need to make your list of debts once. You’ll use the same numbers in each part.',
    activities: ['Make one list of everything you owe.', 'Practice comparing payoff plans.', 'Look up credit terms you don’t know and note your questions.']
  },
  {
    id: 23, ...checklist,
    headline: 'Find a roommate and agree on the rules.',
    description: 'A room for rent flyer and a roommate agreement template. Describe the room, then put rent, bills, and house rules in writing before move-in.',
    exampleTitle: 'What to cover before move-in',
    example: [['On the flyer', 'Rent, move-in date, and shared spaces'], ['When you talk', 'Utilities, guests, and chores'], ['In writing', 'Everything you’ve both agreed to']],
    takeaway: 'The flyer helps people decide whether the room is right for them. The agreement helps you both avoid arguments later.',
    activities: ['Describe the room and tell people how to contact you.', 'Talk about bills, guests, and cleaning before anyone moves in.', 'Check your lease and get any approval you need first.']
  },
  {
    id: 25, ...payday,
    headline: 'Compare the full cost of renting each place.',
    description: 'A rent comparison workbook with calculators. Add up rent, utilities, commuting, and moving costs to see what each apartment would really cost you.',
    exampleTitle: 'Example: two apartments with the same rent',
    example: [['Rent for both', '$950 a month'], ['Apartment A', '$75 utilities + $90 commute'], ['Apartment B', '$105 utilities + $25 commute']],
    takeaway: 'Apartment A comes to $1,115 a month and Apartment B to $1,080. The rent is the same, but B costs $35 less.',
    activities: ['List the monthly costs for each place.', 'Mark any numbers you still need to confirm.', 'Keep one-time costs, such as deposits, on a separate list.']
  },
  {
    id: 26, ...spending,
    headline: 'Keep track of shared bills and who pays them.',
    description: 'A shared expenses spreadsheet for couples, families, and roommates. See which bills you split, who pays each one, and when everyone’s share is due.',
    exampleTitle: 'Example: splitting one bill',
    example: [['Internet bill', '$72, due on the 12th'], ['Who pays the company', 'Alex'], ['Each person’s share', '$36']],
    takeaway: 'Agree on when everyone sends Alex their share, not only when the bill is due. That way, Alex isn’t left covering it.',
    activities: ['List the bills your household shares.', 'Agree on who pays what, and when.', 'Write down the real amount once each bill is paid.']
  },
  {
    id: 27, ...payday,
    headline: 'Know what your move will cost before moving day.',
    description: 'A moving budget planner for renters. Add up the deposit, first month’s rent, and moving costs, and see which ones are due before you get the keys.',
    exampleTitle: 'Example: what’s due when you move',
    example: [['Deposit when you sign', '$800'], ['First month’s rent at move-in', '$950'], ['Truck on moving day', '$110 (estimate)']],
    takeaway: 'That adds up to $1,860. Check which payments are due before your next payday so you’re not caught short.',
    activities: ['Separate what you pay at signing from what you pay on moving day.', 'Compare each due date with the money you’ll have by then.', 'Include any weeks when you’ll pay rent on both places.']
  },
  {
    id: 28, ...scorecard,
    headline: 'Learn to manage your money in 30 short lessons.',
    description: 'A 30-day money course with a companion workbook. Practice budgeting, planning for bills, and everyday money decisions using realistic examples.',
    exampleTitle: 'Example: a lesson exercise',
    example: [['Money available today', '$145'], ['Utility bill due Thursday', '$105'], ['Groceries until payday', '$60 (estimate)']],
    takeaway: 'This household is $20 short. In the exercise, you’ll work out why and decide which number to check first.',
    activities: ['Read about a household and sort what’s known from what’s estimated.', 'Follow a worked example, then try a similar one yourself.', 'Use the workbook to go back over what you’ve learned.']
  },
  {
    id: 29, ...scorecard,
    headline: 'Organize your bills and paperwork in seven days.',
    description: 'A 7-day course for organizing your finances. Gather your bills, set up a place for important records, and build a weekly routine you can keep.',
    exampleTitle: 'Example: three jobs from the week',
    example: [['Gather', 'Find this month’s bills and statements'], ['Organize', 'Write down the amounts and due dates'], ['Review', 'Pick a day to check what’s changed']],
    takeaway: 'Choose one place for everything, such as a folder or a drawer. Keep a short list of anything you still need to find.',
    activities: ['Decide where you’ll keep your important records.', 'Make a list of regular bills and their due dates.', 'Set up a short weekly check-in to keep things in order.']
  },
  {
    id: 30, ...spending,
    headline: 'Learn the money basics you use every day.',
    description: 'A personal finance course for beginners. Learn how banking, budgeting, saving, and credit work through plain-English lessons and simple examples.',
    exampleTitle: 'Example: reading a bank statement',
    example: [['Starting balance', '$210'], ['Money in', '$90'], ['Money out, including fees', '$145']],
    takeaway: 'You’d end the month with $155. Checking the math on a statement helps you notice fees and charges you didn’t expect.',
    activities: ['Practice reading a sample bank statement.', 'Follow money coming in and going out over a month.', 'Learn common saving and credit terms with examples.']
  },
  {
    id: 31, ...payday,
    headline: 'Talk about money as a household without the stress.',
    description: 'A family budgeting course for couples and households. Set up regular money check-ins, decide who handles which bills, and make plans together.',
    exampleTitle: 'Example: a 15-minute check-in',
    example: [['Before', 'Gather the shared bills coming up'], ['During', 'Agree on what’s next and who pays it'], ['After', 'Write down what you decided']],
    takeaway: 'Keep your first check-in to one bill. Let everyone share what they know and what they’re unsure about.',
    activities: ['Decide which costs you share.', 'Choose who pays each bill and who follows up on problems.', 'Come back to your plan when a bill or income changes.']
  },
  {
    id: 32, ...checklist,
    headline: 'Learn a money skill, then use it in your own budget.',
    description: 'A money course bundle with planning tools. Take the 30-Day Money Reset lessons, then use the worksheets to put them to work in your own budget.',
    exampleTitle: 'Example: from lesson to budget',
    example: [['Learn', 'See how one household plans for payday'], ['Practice', 'Try it again with a different bill date'], ['Use it', 'Fill in a worksheet with your own numbers']],
    takeaway: 'Practice on the example first, where mistakes don’t cost anything. Then use the same steps with your own bills.',
    activities: ['Work through the lessons in order.', 'Use the matching tool for extra practice.', 'Return to the worksheets when your bills or income change.']
  },
  {
    id: 33, ...scorecard,
    headline: 'Understand investing before you put money in.',
    description: 'An investing course for beginners that explains risk, fees, and diversification in plain English. It teaches the basics, not which stocks to buy.',
    exampleTitle: 'Example: why fees matter',
    example: [['Starting amount in both', '$1,000'], ['Example A', 'Shows the result before fees'], ['Example B', 'Shows the result after fees']],
    takeaway: 'Example A may look better only because it leaves out the fees. Check that both cover the same costs and time period before you compare them.',
    activities: ['Learn common investing words in plain English.', 'Spot the fees and risks in an example.', 'Practice comparing two examples fairly.']
  },
  {
    id: 34, ...scorecard,
    headline: 'Learn how retirement planning works.',
    description: 'A retirement planning course for beginners with worksheets. See how spending, income, and the age you retire can change how much you may need.',
    exampleTitle: 'Example: one change to a retirement budget',
    example: [['Monthly spending, plan one', '$2,000'], ['Monthly spending, plan two', '$2,200'], ['Difference', '$200 a month']],
    takeaway: 'An extra $200 a month adds up to $2,400 a year. Change one number at a time so you can see what makes the difference.',
    activities: ['List what you expect to spend and earn.', 'Compare two plans by changing one number.', 'Write down which numbers you’d need to check in real life.']
  },
  {
    id: 35, ...payday,
    headline: 'Plan your money through a big life change.',
    description: 'A financial planning workbook for a new job, a move, or a change in your family. Sort what has a deadline from the decisions that can wait.',
    exampleTitle: 'Example: starting a new job',
    example: [['Find out this week', 'The date of your last paycheck'], ['Due next week', 'Rent and utilities'], ['Not sure yet', 'When the new job pays you']],
    takeaway: 'Put the bills with dates on a calendar first. Leave your new paycheck as an estimate until you know the date and amount.',
    activities: ['Write down what’s changing and who it affects.', 'Put deadlines and costs on a calendar.', 'List the questions you still need answered.']
  },
  {
    id: 36, ...scorecard,
    headline: 'Learn how to spot a scam before you pay.',
    description: 'A fraud prevention guide with checklists. Learn the warning signs of a scam, how to check a suspicious message, and how to protect your records.',
    exampleTitle: 'Example: a message asking for money',
    example: [['The message', '“Pay this invoice today”'], ['Ask yourself', 'Do I know this company and this bill?'], ['How to check', 'Call a number you already have']],
    takeaway: 'Scammers want you to rush. Don’t use the phone number or link in the message. Find the company’s contact details yourself.',
    activities: ['Practice spotting warning signs in sample messages.', 'Make a list of phone numbers you trust for your bank and bills.', 'Decide where to keep your important financial records.']
  },
  {
    id: 37, ...payday,
    headline: 'Turn long-term money goals into a plan.',
    description: 'A financial goals planner for the years ahead. Put your goals, costs, and target dates in one place and decide which one to work on first.',
    exampleTitle: 'Example: two goals at once',
    example: [['Replace the car in 2 years', '$4,800'], ['Moving fund in 1 year', '$1,800'], ['Needed for both', '$350 a month']],
    takeaway: 'The car takes $200 a month and the move takes $150. If $350 is too much, start with the move and push back the date for the car.',
    activities: ['List your goals with a cost and a date for each.', 'Work out what each one needs per month.', 'Choose which comes first when you can’t do them all.']
  },
  {
    id: 38, ...payday,
    headline: 'Budget, save, and plan for bills with simple tools.',
    description: 'Online budgeting tools for everyday money. The planned subscription covers monthly budgets, savings goals, and upcoming bills in one place.',
    exampleTitle: 'Example: one month at a glance',
    example: [['Take-home pay', '$2,600'], ['Bills and essentials', '$2,150'], ['Savings goal', '$100']],
    takeaway: 'That leaves $350 for everything else. Seeing your bills and savings together shows you what’s really left to spend.',
    activities: ['Plan a month of income and spending.', 'Set a savings goal and see what it takes to reach it.', 'Check which bills are coming up next.']
  },
  {
    id: 39, ...scorecard,
    headline: 'Keep learning about money, a little at a time.',
    description: 'A personal finance membership for building money skills over time. The planned club offers ongoing lessons and workshops in plain English.',
    exampleTitle: 'Example: learning one skill',
    example: [['The topic', 'Saving for a yearly bill'], ['The practice', 'Break $240 into monthly amounts'], ['The next step', 'Try it with a bill of your own']],
    takeaway: 'Saving for a $240 bill over 12 months takes $20 a month. Learning one skill at a time makes it easier to use what you’ve learned.',
    activities: ['Pick a topic that matters to you right now.', 'Practice with an example before you use your own numbers.', 'Come back for a new topic when you’re ready.']
  },
  {
    id: 40, ...spending,
    headline: 'Get money lessons and planning tools together.',
    description: 'A money membership that pairs lessons with budgeting tools. Learn how to do something, then use a tool to try it with your own numbers.',
    exampleTitle: 'Example: a lesson and a tool',
    example: [['Learn', 'How to add up a week of spending'], ['Use a tool', 'Groceries $90, meals out $45, gas $30'], ['See the result', '$165 for the week']],
    takeaway: 'Groceries are the biggest part at $90. Once you can see that, you can decide whether it’s worth changing.',
    activities: ['Learn one money skill in plain English.', 'Try it right away with your own numbers.', 'Compare your results from one month to the next.']
  },
  {
    id: 41, ...payday,
    headline: 'See your goals and plans on one screen.',
    description: 'A financial planning dashboard for keeping your goals, plans, and lessons together, so you can see how you’re doing and what to work on next.',
    exampleTitle: 'Example: checking your progress',
    example: [['Emergency fund', '$300 of $500 saved'], ['Car registration', '$90 of $180 saved'], ['Still to save', '$290']],
    takeaway: 'The emergency fund is 60% done and the registration is halfway there. If the registration is due sooner, put your next savings toward it.',
    activities: ['Keep all your savings goals in one place.', 'See how close you are to each one.', 'Decide what to focus on next.']
  },
  {
    id: 42, ...payday,
    headline: 'See how a change would affect your budget.',
    description: 'A budget scenario planner for “what if” questions. Compare a rent increase, a pay cut, or a new savings goal before you make a decision.',
    exampleTitle: 'Example: what if rent goes up?',
    example: [['Take-home pay', '$2,800 a month'], ['Left over with rent at $1,100', '$250'], ['Left over with rent at $1,225', '$125']],
    takeaway: 'A $125 increase cuts what’s left over in half. Knowing that early gives you time to find savings elsewhere or compare other places.',
    activities: ['Start with your budget as it is today.', 'Change one thing, such as rent, income, or savings.', 'Compare the two results before you decide.']
  },
  {
    id: 43, ...scorecard,
    headline: 'Go beyond the basics of managing money.',
    description: 'An advanced personal finance course on cash flow, credit, and planning. Practice on detailed examples where more than one thing changes at once.',
    exampleTitle: 'Example: two changes in one month',
    example: [['Usually left over each month', '$300'], ['Hours cut at work', '−$220'], ['Car insurance goes up', '−$35']],
    takeaway: 'There’s still $45 left, but one surprise bill could use it up. The course looks at how to plan when there isn’t much room.',
    activities: ['Work through a household’s full budget.', 'See what happens when income and bills change together.', 'Compare different ways to respond.']
  },
  {
    id: 44, ...scorecard,
    headline: 'Learn about money with a guided group.',
    description: 'A group money course with a guide to lead it. Practice budgeting and planning with other people and learn from the questions they ask.',
    exampleTitle: 'Example: a group exercise',
    example: [['The question', 'Which bill would you pay first?'], ['The details', '$200 available, two bills of $120'], ['The discussion', 'Compare due dates and late fees']],
    takeaway: 'The two bills come to $240, so the group is $40 short. People often see different answers, and hearing why is part of learning.',
    activities: ['Work on a made-up example as a group.', 'Explain your choices and hear how others would handle it.', 'Take one idea home to try yourself.']
  },
  {
    id: 45, ...scorecard,
    headline: 'Get one-on-one help learning to use money tools.',
    description: 'One-on-one lessons in using budgeting tools and worksheets. Learn how each one works at your own pace, with someone to answer your questions.',
    exampleTitle: 'Example: a first lesson',
    example: [['Bring', 'A question about budgeting'], ['Work on', 'Setting up a simple payday plan'], ['Leave with', 'Steps you can repeat on your own']],
    takeaway: 'The lessons teach you how to use the tools. For advice about your own investments, taxes, or legal situation, talk to a licensed professional.',
    activities: ['Choose a tool or skill you’d like to learn.', 'Work through it step by step with guidance.', 'Practice on your own and note any questions.']
  },
  {
    id: 46, ...scorecard,
    headline: 'Put your money skills to work on bigger projects.',
    description: 'A complete personal finance program with hands-on projects. Build a budget, savings plan, and debt plan that work together, with guided lessons.',
    exampleTitle: 'Example: one project, three parts',
    example: [['Budget', 'Find $150 left over each month'], ['Savings', 'Put $50 toward an emergency fund'], ['Debt', 'Add $100 to a card payment']],
    takeaway: 'Every dollar of the $150 has a job. When the budget changes, you update the savings and debt plans too.',
    activities: ['Build a full monthly budget from an example.', 'Connect it to a savings goal and a debt plan.', 'Review the whole plan and adjust it when something changes.']
  }
]
