// The free 25-Day Checklist signup page. Task names and times match the PDF (GMR-1001 V2, 15 pages).
// `ui` holds the helpers from build.mjs that this page shares with the rest of the site.
const tasks = [
  ['See where your money went', 15], ['Choose one realistic target', 5], ['Find recurring charges', 15], ['Cancel one unused extra', 10], ['Pause an impulse purchase', 5],
  ['Shop your kitchen first', 10], ['Plan three workable meals', 15], ['Compare the unit price', 10], ['Make one shopping list trip', 15], ['Replace one convenience buy', 10],
  ['Review your first experiment', 10], ['Spot a fee trigger', 10], ['Review one household bill', 15], ['Plan a lower-cost trip', 10], ['Use what you already have', 10],
  ['Revisit your waiting list', 5], ['Choose a low-cost activity', 10], ['Agree on a shared cost', 10], ['Plan one irregular expense', 15], ['Check for a useful return', 10],
  ['Try one planned low-spend day', 5], ['Give freed-up money a job', 10], ['Make one helpful reminder', 5], ['Check what really changed', 15], ['Choose your next small step', 10]
]
const samples = [
  ['days-1-3', 'Do one task and write one note', 'Each day has a short task, a time, and one box to fill in.'],
  ['days-4-6', 'Act on what you found', 'You list your repeat charges on day 3. On day 4, you cancel one you don’t use.'],
  ['results', 'See what you really kept', 'Add up the changes that worked, and keep refunds and guesses out of the total.']
]
const sample = ([name, title], attributes = 'loading="lazy"') => `<img src="/assets/covers/checklist-page-${name}.webp" width="900" height="1272" alt="Checklist page: ${title}" ${attributes}>`
const times = [5, 10, 15]

export const checklistPage = (ui, { signup, questions, kit }) => `<section class="section pp-hero pp-sky cl-hero"><div class="wrap"><div class="cl-top">
    <div><p class="sales-name">Free 25-Day Checklist</p><h1>Where did last month’s money go?</h1>
      <p class="lede">Find out with one small task a day, and catch the charges you forgot about.</p>
      <div class="cl-signup"><h2>Get the free PDF by email</h2><p>No payment and no bank login.</p>${signup}</div></div>
    <figure class="cl-pages">${sample(samples[1], 'aria-hidden="true"').replace(/alt="[^"]*"/, 'alt=""')}${sample(samples[0], 'fetchpriority="high"')}</figure>
  </div></div></section>
  <section class="section cl-facts"><div class="wrap"><ul>
    <li><b>25 tasks</b>One for each day, at your own pace</li>
    <li><b>5 to 15 minutes</b>Most take 10 minutes or less</li>
    <li><b>15 pages</b>Type in the PDF or print it</li>
  </ul></div></section>` +
  ui.section(`<div class="section-head"><h2>How much time do you have today?</h2><p>All 25 tasks fit in 15 minutes or less. Pick a shorter time to see what you could do right now.</p></div>
    <div class="cl-tasks"><fieldset><legend class="pp-hidden">Show tasks by time</legend>
      ${times.map(time => `<label><input type="radio" name="task-time" id="cl-${time}"${time === 15 ? ' checked' : ''} autocomplete="off"><span>${time} minutes</span></label>`).join('')}</fieldset>
    <ol>${tasks.map(([name, time], i) => `<li data-time="${time}"><b><span class="pp-hidden">Day </span>${i + 1}</b><span>${name}</span><small>${time} min</small></li>`).join('')}</ol></div>`, 'purchase-section pp-white') +
  ui.section(`<div class="section-head"><h2>Look inside</h2><p>These are real pages from the checklist, filled in with sample details.</p></div>
    <ul class="pp-pages is-swipe cl-samples" tabindex="0" aria-label="Sample pages">${samples.map(item => `<li><div class="pp-shot">${sample(item)}</div><div><h3>${item[1]}</h3><p>${item[2]}</p></div></li>`).join('')}</ul>`, 'purchase-section purchase-soft') +
  ui.section(`<div class="cl-start"><div><h2>All you need is one bank statement</h2><p class="lede">A bill or a few receipts will work too. You don’t need a budget, and you don’t have to finish in 25 days.</p></div>
    <ol><li><b>Enter your email</b>We’ll send the PDF to your inbox.</li><li><b>Confirm it if we ask</b>Some signups get an email with a link to click first.</li><li><b>Start with day 1</b>It takes about 15 minutes.</li></ol></div>`, 'purchase-section') +
  ui.section(`<div class="editorial-split"><div><h2>Common questions</h2></div>${questions}</div>`, 'purchase-section pp-white') +
  `<section class="section pp-hero pp-close pp-blue"><div class="wrap"><div><h2>Start with the last seven days.</h2><p>That’s day 1, and it takes about 15 minutes.</p></div>${ui.link('Get the free checklist', '#signup', 'button secondary')}</div></section>` +
  ui.section(kit, 'purchase-section')
