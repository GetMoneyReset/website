// The five workbook sales pages. Each one is built around a picture of what that product does.
// Shared copy (problems, page captions, what's included) stays in sales-pages.mjs.
// `ui` holds the helpers from build.mjs that these pages share with the rest of the site.
import { salesPages } from './sales-pages.mjs'

const money = amount => '$' + amount.toLocaleString('en-US')

// People see the workbook before the price.
const peek = (ui, id) => `<div class="pp-peek"><img src="/assets/covers/${salesPages[id].pages[0][0]}.webp" width="760" height="${ui.pageHeight(salesPages[id].pages[0][0])}" alt="Workbook page: ${ui.e(salesPages[id].pages[0][1])}, filled in with sample details." fetchpriority="high">${ui.productCover(id, { alt: '', sizes: '130px' })}<img src="/assets/covers/${salesPages[id].pages[1][0]}.webp" width="760" height="${ui.pageHeight(salesPages[id].pages[1][0])}" alt=""></div>`
const hero = (ui, product, { tone, headline, lede, actions, scene, beside = false }) => `<section class="section pp-hero pp-${tone}${beside ? ' pp-beside' : ''}"><div class="wrap">
  <div class="pp-top"><div class="pp-copy">
    <p class="sales-name"><span>${ui.e(product.title)}</span>${ui.price(product.id) ? '' : ui.statusPill(product.id)}</p>
    <h1>${ui.e(headline)}</h1><p class="lede">${ui.e(lede)}</p>
    <p class="offer-format">${ui.price(product.id) ? 'Print it or type in it. Excel file included.' : ui.e(product.format)}</p>${beside ? (ui.price(product.id) ? peek(ui, product.id) : '') + actions : ''}</div>
    ${beside ? scene : `<div class="pp-order">${ui.price(product.id) ? peek(ui, product.id) : ''}${actions}</div>`}</div>
  ${beside ? '' : scene}</div></section>`

const head = (title, text = '', id = '') => `<div class="section-head"><h2${id ? ` id="${id}" tabindex="-1"` : ''}>${title}</h2>${text ? `<p>${text}</p>` : ''}</div>`
const inside = head('See inside the workbook', 'These are real pages, filled in with sample details.', 'inside')
const shot = (ui, [name, title], crop = '') => `<div class="pp-shot ${crop}"><img src="/assets/covers/${name}.webp" width="760" height="${ui.pageHeight(name)}" loading="lazy" alt="Workbook page: ${ui.e(title)}"></div>`
const caption = (ui, [, title, text]) => `<h3>${ui.e(title)}</h3><p>${ui.e(text)}</p>`
const pageGrid = (ui, id, style, crop) => `<ul class="pp-pages ${style}"${style.includes('is-swipe') ? ' tabindex="0" aria-label="Sample pages"' : ''}>${salesPages[id].pages.map(page => `<li>${shot(ui, page, crop)}<div>${caption(ui, page)}</div></li>`).join('')}</ul>`
const troubles = (ui, id, title, style) => `${head(title)}<ul class="pp-troubles ${style}">${salesPages[id].problems.map(([, name, text]) => `<li><h3>${ui.e(name)}</h3><p>${ui.e(text)}</p></li>`).join('')}</ul><p class="sales-turn">${ui.e(salesPages[id].turn)}</p>`
const youGet = (ui, product) => ui.section(`<div class="pp-get">${ui.productCover(product.id, { alt: `${product.title} cover`, sizes: '260px', attributes: 'loading="lazy"' })}
  <div><h2>What you get</h2><p class="lede">A PDF workbook you can type in or print, and an Excel spreadsheet to go with it.</p>${ui.checkList(salesPages[product.id].inside.map(ui.e))}
  ${ui.price(product.id) ? `<p class="pp-buy">${ui.link(`Get both files for ${ui.price(product.id)}`, '#order', 'button')}<span>Pay once. 14-day money-back guarantee.</span></p>` : ''}</div></div>`, 'purchase-section')

// Bill Calendar: a month with the sample bills from the workbook. February 1, 2027 is a Monday.
const bills = { 1: ['Rent', 1150, 'Paid'], 6: ['Electric', 110, 'Paid'], 9: ['Internet', 60, 'Scheduled'], 12: ['Phone', 65, 'Scheduled'], 15: ['Car insurance', 160, 'Unpaid'], 16: ['Card payment', 240, 'Unpaid'], 18: ['Streaming', 14, 'Scheduled'] }
const billCalendar = (ui, product, copy) => hero(ui, product, { ...copy, tone: 'sky', scene: `<figure class="pp-scene" id="product-example" tabindex="-1">
    <div class="pp-month"><p class="pp-month-name">February 2027</p>
    <div class="pp-week" aria-hidden="true">${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => `<span>${day}</span>`).join('')}</div>
    <ol class="pp-days">${Array.from({ length: 28 }, (_, i) => i + 1).map(day => bills[day]
      ? `<li class="is-${bills[day][2].toLowerCase()}"><b><span class="pp-mon">Feb </span>${day}</b><strong>${bills[day][0]}</strong><span>${money(bills[day][1])}</span><em>${bills[day][2]}</em></li>`
      : `<li class="is-empty" aria-hidden="true"><b>${day}</b></li>`).join('')}${'<li class="is-empty" aria-hidden="true"></li>'.repeat(6)}</ol></div>
    <figcaption>Sample bills, set out by date. In the workbook you fill them in as a list, and the spreadsheet covers 12 months.</figcaption></figure>` }) +
  ui.section(troubles(ui, 9, 'Three ways a bill gets past you', 'is-columns'), 'purchase-section') +
  ui.section(`${inside}${pageGrid(ui, 9, 'is-zigzag', 'is-crop')}`, 'purchase-section pp-white') +
  ui.freeOffer(9) +
  ui.section(`<div class="pp-states">${head('Every bill has a status', 'You can tell at a glance what still needs you.')}<dl>
    <div class="is-unpaid"><dt>Unpaid</dt><dd>You still have to pay it.</dd></div><div class="is-scheduled"><dt>Scheduled</dt><dd>It’s set to go out. Check that it did.</dd></div>
    <div class="is-paid"><dt>Paid</dt><dd>Done, with the date you paid it.</dd></div></dl></div>`, 'purchase-section purchase-soft')

// Irregular Income: a year of uneven pay against the same bills every month.
const pay = [2300, 2000, 1700, 2400, 2800, 2800, 3100, 2500, 2000, 1600, 2600, 3100]
const need = 1820
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const irregularIncome = (ui, product, copy) => {
  const short = pay.filter(amount => amount < need)
  const gap = short.reduce((sum, amount) => sum + need - amount, 0)
  return hero(ui, product, { ...copy, tone: 'navy', scene: `<figure class="pp-scene pp-year" id="product-example" tabindex="-1">
    <ol style="--need:${(need / 3400 * 100).toFixed(1)}%">${pay.map((amount, i) => `<li class="${amount < need ? 'is-short' : ''}"><span class="pp-bar" style="height:${(amount / 3400 * 100).toFixed(1)}%"><b>${money(amount)}</b></span><span class="pp-label">${months[i][0]}<span>${months[i].slice(1)}</span></span></li>`).join('')}</ol>
    <p class="pp-need"><b>${money(need)}</b> in bills, every month</p>
    <figcaption>A sample year. ${['No', 'One', 'Two', 'Three', 'Four'][short.length]} months fall short, by ${money(gap)} in total. The better months can cover that if some of the extra is set aside.</figcaption></figure>` }) +
  ui.section(`<div class="pp-sum">${head('Only count money that’s arrived', 'Today’s $420 covers the $350 due on Friday and leaves $70. The invoice doesn’t count until it’s paid.')}
    <dl><div><dt>In your account</dt><dd>$420</dd></div><div><dt>Rent, due Friday</dt><dd>− $350</dd></div><div class="is-total"><dt>Safe to plan with</dt><dd>$70</dd></div><div class="is-maybe"><dt>Invoice, not paid yet</dt><dd>$280</dd></div></dl></div>`, 'purchase-section') +
  ui.freeOffer(10) +
  ui.section(troubles(ui, 10, 'Why uneven pay is hard to budget', 'is-rows'), 'purchase-section pp-white') +
  ui.section(`${inside}${pageGrid(ui, 10, 'is-mosaic', '')}`, 'purchase-section purchase-soft')
}

// Subscription Audit: a receipt that adds up the year. Unchecking a line shows what cancelling it would save.
const services = [['Video streaming', '$14 a month', 168], ['Music app', '$11 a month', 132], ['Cloud storage', '$3 a month', 36], ['Design app', '$60 a year', 60], ['Gym', '$25 a month', 300], ['Phone insurance', '$9 a month', 108]]
const subscriptionAudit = (ui, product, copy) => hero(ui, product, { ...copy, tone: 'blue', beside: true, scene: `<div class="pp-receipt" id="product-example" tabindex="-1" data-receipt>
    <h2>One year of subscriptions</h2><p class="pp-receipt-hint">Uncheck the ones you’d cancel.</p>
    <ul>${services.map(([name, rate, year], i) => `<li><label for="pp-sub-${i}"><input type="checkbox" id="pp-sub-${i}" value="${year}" checked autocomplete="off"><span><strong>${name}</strong><small>${rate}</small></span><b>${money(year)}</b></label></li>`).join('')}</ul>
    <p class="pp-receipt-total"><span>Yearly total</span><b data-receipt-total>${money(services.reduce((sum, [, , year]) => sum + year, 0))}</b></p>
    <p class="pp-receipt-saved" role="status" data-receipt-saved>None of these costs more than $25 a month.</p><p class="pp-receipt-note">Sample prices</p></div>` }) +
  ui.section(`<div class="pp-yearly" data-yearly>${head('What does one of yours cost?', 'Type in a price to see what it adds up to over a year. Nothing you type is saved or sent.')}
    <div class="pp-yearly-card"><div class="pp-yearly-fields"><label>Price<span><input type="text" inputmode="decimal" value="14.99" maxlength="8" autocomplete="off" data-yearly-price></span></label>
      <label>How often you pay<select autocomplete="off" data-yearly-times><option value="52">Every week</option><option value="12" selected>Every month</option><option value="4">Every 3 months</option><option value="1">Every year</option></select></label></div>
      <p role="status"><span>One year</span><b data-yearly-total>$179.88</b></p></div></div>`, 'purchase-section pp-white') +
  ui.freeOffer(11) +
  ui.section(troubles(ui, 11, 'How the total creeps up', 'is-rows'), 'purchase-section') +
  ui.section(`<div class="pp-dates">${head('The renewal date is too late', 'By the day it renews, you’ve already paid. The kit has you write down the last day to cancel, and a reminder before that.')}
    <ol><li><time>Feb 15</time><b>Reminder</b>Decide if you still want it</li><li><time>Mar 1</time><b>Last day to cancel</b>Check the terms for this date</li><li><time>Mar 2</time><b>It renews</b>$60 for another year</li></ol>
    <p class="small">Example: a $60 design app that’s billed once a year.</p></div>`, 'purchase-section pp-sky-flat') +
  ui.section(`${inside}${pageGrid(ui, 11, 'is-swipe', 'is-crop')}`, 'purchase-section pp-white') +
  '<script src="/assets/product-pages.js" defer></script>'

// Meal System: a week of dinners. Colored tags show where one ingredient is used more than once.
const week = [['Mon', 'Spinach pasta', ['Spinach', 'Garlic']], ['Tue', 'Bean rice bowls', ['*Beans', 'Rice', 'Peppers']], ['Wed', 'Chicken tray dinner', ['+Chicken', 'Potatoes']], ['Thu', 'Bean and chicken wraps', ['*Beans', '+Chicken', 'Tortillas']], ['Fri', 'Eating out', []], ['Sat', 'Vegetable soup', ['Onions', 'Freezer veg']], ['Sun', 'Free night', []]]
const list = [['Onions', 4, 1], ['Peppers', 3, 0], ['Eggs', 18, 6], ['Tortillas', 8, 0], ['Bags of oats', 1, 1]]
const mealSystem = (ui, product, copy) => hero(ui, product, { ...copy, tone: 'tan', scene: `<figure class="pp-scene" id="meal-system-preview" tabindex="-1">
    <ol class="pp-dinners">${week.map(([day, meal, foods]) => `<li class="${foods.length ? '' : 'is-off'}"><b>${day}</b><strong>${meal}</strong>${foods.length ? `<ul>${foods.map(food => food[0] === '*' ? `<li class="is-beans">${food.slice(1)}</li>` : food[0] === '+' ? `<li class="is-chicken">${food.slice(1)}</li>` : `<li>${food}</li>`).join('')}</ul>` : ''}</li>`).join('')}</ol>
    <figcaption>A sample week of dinners. Beans and chicken are each used twice, and there’s room for a night out and a night with no plan.</figcaption></figure>` }) +
  ui.section(`<div class="pp-shop"><div>${head('Buy only what’s missing', 'Check the kitchen before you write the list. Take away what you already have, and what’s left is what you buy.')}
    <p>In this example there are already oats in the cupboard, so they don’t go on the list.</p></div>
    <table><caption class="pp-hidden">Sample shopping list</caption><thead><tr><th scope="col">Item</th><th scope="col">Need</th><th scope="col">Have</th><th scope="col">Buy</th></tr></thead><tbody>${list.map(([item, needed, have]) => `<tr><th scope="row">${item}</th><td>${needed}</td><td>${have}</td><td>${needed - have}</td></tr>`).join('')}</tbody></table></div>`, 'purchase-section') +
  ui.section(`${inside}${pageGrid(ui, 12, 'is-quad', 'is-crop')}`, 'purchase-section pp-white') +
  ui.freeOffer(12) +
  ui.section(troubles(ui, 12, 'What happens when there’s no plan', 'is-columns'), 'purchase-section pp-warm')

// 30-Day Challenge: the board, then every activity as it's named in the workbook.
const stages = [
  ['Notice', 'See where the money goes. Nothing to cut yet.', ['Make a no-judgment snapshot', 'Spot the moments spending happens', 'Check one week of receipts', 'Separate fixed, flexible, and irregular costs', 'Choose one focus category']],
  ['Review', 'Go through bills, fees, food, and transport one at a time.', ['Review convenience purchases', 'Check recurring charges', 'Investigate one subscription', 'Compare a service you rely on', 'Look for avoidable fees', 'Review one grocery trip', 'Check the food you have', 'Review local transport spending', 'Inspect one utility or household bill', 'Find one spending trigger']],
  ['Experiment', 'Try one small change and see how it goes.', ['Try a 24-hour pause on one purchase', 'Plan one no-spend window', 'Compare a regular item by unit price', 'Set one reminder before a due date', 'Try one planned alternative', 'Test one small category change', 'Make an easy choice easier', 'Plan for one irregular expense', 'Check a return, refund, or credit']],
  ['Learn', 'Keep what worked and drop what didn’t.', ['Review the experiment without grading yourself', 'Check whether a change took effect', 'Repeat one useful action', 'Write a spending rule that helps', 'Choose what to keep, change, or stop', 'Plan your next month']]
]
// What you do each day and about how long it takes, from the workbook.
const days = [
  [6, 'Write down what you remember spending in the last seven days.'],
  [8, 'Think of up to five recent purchases and what was going on at the time.'],
  [10, 'Sort a week of purchases into a few broad groups.'],
  [8, 'Mark 6 to 10 expenses as fixed, flexible, or irregular.'],
  [5, 'Pick one category to look at, and write down a question about it.'],
  [8, 'Look at a week of delivery, last-minute buys, and paid shortcuts.'],
  [10, 'List what renews, when, and how much it costs.'],
  [8, 'Check its price, its renewal date, and how to cancel or downgrade.'],
  [12, 'Compare its total cost with one alternative.'],
  [8, 'Find out what caused each fee and how to prevent the next one.'],
  [10, 'Split one receipt into planned and unplanned items.'],
  [8, 'Check one cupboard or the fridge, and plan to use something in it.'],
  [10, 'Look at a few recent trips and see if any could be combined.'],
  [12, 'Compare your latest bill with the one before it.'],
  [8, 'Notice what tends to happen right before you spend.'],
  [2, 'Save the link, wait a day, and then decide.'],
  [5, 'Choose one evening and one category, and plan something you’ll enjoy instead.'],
  [8, 'Compare two sizes or brands of something you already buy.'],
  [5, 'Add a reminder for a bill or renewal, early enough to act on it.'],
  [10, 'Swap one regular purchase for something cheaper, once, and see how it goes.'],
  [5, 'Choose one specific change to try for the next week.'],
  [7, 'Put a list or reminder where you’ll see it when you need it.'],
  [10, 'Divide the cost by the paydays left before it’s due.'],
  [8, 'Look for a refund you’re owed, and check the deadline.'],
  [8, 'Write down what happened, what got in the way, and whether it was worth it.'],
  [10, 'Check the next bill to see if the price really went down.'],
  [8, 'Do your most useful activity again, adjusted for this week.'],
  [8, 'Write one short rule for a situation you want to handle differently.'],
  [10, 'Go through what you tried and decide what stays.'],
  [10, 'Choose up to three things to do next month, with a date for each.']
]
const spendingChallenge = (ui, product, copy) => {
  let day = 0
  const plan = stages.map(([name, text, tasks]) => ({ name, text, from: day + 1, tasks: tasks.map(task => ({ number: ++day, task, minutes: days[day - 1][0], what: days[day - 1][1] })) }))
  const first = plan[0].tasks[0]
  return hero(ui, product, { ...copy, tone: 'navy', beside: true, scene: `<div class="pp-board" id="product-example" tabindex="-1" data-board>
    <fieldset><legend>Pick a day to see what you’d do</legend><div>${plan.flatMap(({ name, tasks }) => tasks.map(({ number, task, minutes, what }) => `<label class="is-${name.toLowerCase()}"><input type="radio" name="challenge-day" value="${number}"${number === 1 ? ' checked' : ''} autocomplete="off" aria-label="Day ${number}" data-task="${task}" data-what="${what}" data-note="${name} · about ${minutes} minutes"><span>${number}</span></label>`)).join('')}</div></fieldset>
    <div class="pp-day" role="status"><p data-day-note>Day 1 · Notice · about ${first.minutes} minutes</p><h2 data-day-task>${first.task}</h2><p data-day-what>${first.what}</p></div></div>` }) +
  ui.section(troubles(ui, 13, 'Why cutting back doesn’t last', 'is-columns'), 'purchase-section pp-white') +
  ui.section(`${inside}${pageGrid(ui, 13, 'is-swipe', 'is-crop')}`, 'purchase-section pp-sky-flat') +
  ui.freeOffer(13) +
  ui.section(`${head('All 30 activities', 'Most take 5 to 10 minutes. Skip any that don’t fit, and take as long as you like.')}<details class="pp-more"><summary>See the full list</summary><div class="pp-plan">${plan.map(({ name, text, from, tasks }) =>
    `<section class="is-${name.toLowerCase()}"><div><h3>${name}</h3><p><b>Days ${from} to ${from + tasks.length - 1}</b>${text}</p></div><ol start="${from}">${tasks.map(({ number, task, minutes }) => `<li><b aria-hidden="true">${number}</b><span>${task}</span><small>${minutes} min</small></li>`).join('')}</ol></section>`).join('')}</div></details>`, 'purchase-section') +
  '<script src="/assets/product-pages.js" defer></script>'
}

const closings = { 9: ['sky', 'Know what’s due before it’s due.'], 10: ['navy', 'Make a plan that holds up in a slow month.'], 11: ['blue', 'Find out what a year of subscriptions costs you.'], 12: ['tan', 'Know what’s for dinner before 6 p.m.'], 13: ['navy', 'Day one takes about six minutes.'] }
export const productClosing = (ui, id, withGuarantee = false) => ui.price(id) ? `<section class="section pp-hero pp-close pp-${closings[id][0]}"><div class="wrap"><div><h2>${closings[id][1]}</h2><p>${ui.price(id)} USD, paid once.${withGuarantee ? ' If it’s not for you, email us within 14 days for a refund.' : ''}</p></div>${ui.link('Go to the order form', '#order', `button${['navy', 'blue'].includes(closings[id][0]) ? ' secondary' : ''}`)}</div></section>` : ''

const designs = { 9: billCalendar, 10: irregularIncome, 11: subscriptionAudit, 12: mealSystem, 13: spendingChallenge }
export const productDesign = (ui, product, copy) => designs[product.id](ui, product, copy) + youGet(ui, product)
