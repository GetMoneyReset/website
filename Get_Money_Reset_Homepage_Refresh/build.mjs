import { catalogCheckoutEnabled, catalogProducts, missingCatalogProducts } from './server/catalog-checkout.mjs'
import { productDetails } from './content/product-details.mjs'
import { productOffers } from './content/product-offers.mjs'
import { billCalendar, resources } from './content/resource-pages.mjs'
import { searchListing, toolGuides } from './content/seo.mjs'
import { calculators, guides, guidePath, guidesPath, guidesPublished } from './content/guides.mjs'
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { email, policies, socialLinks } from './content/site.mjs'

import { orderStatusPath, downloadRecoveryPath, budgetingSystemPath, budgetingSystemDownloadPath, roommateToolkitPath, roommateToolkitDownloadPath, funnelPath, checklistPath as leadPath, checklistInboxPath, checklistRetryPath, checklistThanksPath, starterKitPath, starterKitDownloadPath, starterKitRetryPath } from './content/funnel-routes.mjs'
const leadLabel = 'Get the free checklist'
const origin = 'https://www.getmoneyreset.com'
const indexingPreference = process.env.PUBLIC_INDEXING
const indexable = process.env.VERCEL_ENV !== 'preview' &&
  (indexingPreference === 'true' || (indexingPreference === undefined && process.env.VERCEL_ENV === 'production'))
import { checklistFunnel } from './assets/funnel-tracking.js'
import { budgetingSystem, budgetingSystemPrice, product as starterKit, roommateToolkit, roommateToolkitPrice, spreadsheet } from './server/starter-kit.mjs'

const analyticsEnabled = process.env.VERCEL_ENV === 'production'
const analyticsScript = process.env.VERCEL_ANALYTICS_SCRIPT?.trim()
if (analyticsScript && !/^\/(?:[a-zA-Z0-9_-]+\/)+script\.js$/.test(analyticsScript)) {
  throw new Error('VERCEL_ANALYTICS_SCRIPT must be a site-relative path ending in /script.js')
}

const checkoutEnabled = process.env.ENABLE_STARTER_KIT_CHECKOUT === 'true'
const signupEnabled = process.env.ENABLE_EMAIL_SIGNUP === 'true'
const catalog = JSON.parse(await readFile('content/catalog.json', 'utf8'))
const families = ['Free tools', 'Budgeting', 'Saving & spending', 'Debt & credit', 'Housing & household', 'Courses', 'Long-term planning', 'Software & memberships', 'Guided programs']
const covers = {6:'01-frugal-living-starter-kit', 12:'03-meal-system', 24:'02-roommate-toolkit', 28:'04-30-day-money-reset'}
const pages = []

const escape = value => String(value).replace(/[&<>"']/g, character => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
})[character])
const e = escape
const link = (label, href, style = '') => `<a ${style ? `class="${style}" ` : ''}href="${e(href)}">${e(label)}</a>`
const icon = name => `<img class="icon" src="/assets/icons/${name}.svg" alt="" width="24" height="24">`
const section = (body, style = '') => `<section class="section ${style}"><div class="wrap">${body}</div></section>`
const intro = (title, description, eyebrow = '') => section(`<div class="narrow">${eyebrow ? `<p class="eyebrow">${e(eyebrow)}</p>` : ''}<h1>${e(title)}</h1><p class="lede">${e(description)}</p></div>`, 'intro')
const card = ({ title, summary, href, label = 'Read more', glyph, topic, cover, level = 3 }) => `<article class="card">${cover ? `<div class="cover">${coverImage(cover, { sizes: '160px', attributes: 'loading="lazy"' })}</div>` : ''}<div class="card-body">${glyph ? icon(glyph) : ''}${topic ? `<p class="eyebrow">${e(topic)}</p>` : ''}<h${level}>${e(title)}</h${level}><p>${e(summary)}</p>${href ? link(label, href, 'text-link') : ''}</div></article>`
const grid = (items, cols = 3) => `<div class="grid cols-${cols}">${items.map(card).join('')}</div>`
const contact = (subject = '') => `mailto:${email}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`
const add = (path, title, description, purpose, conversion, body, options = {}) => pages.push({path, title, description, purpose, conversion, body, ...options})
// Covers are served as WebP in two widths. The PNG originals stay available for link previews.
const coverImage = (name, { alt = '', style = '', sizes = '320px', attributes = '' } = {}) =>
  `<img ${style ? `class="${style}" ` : ''}src="/assets/covers/${name}-640.webp" srcset="/assets/covers/${name}-320.webp 320w, /assets/covers/${name}-640.webp 640w" sizes="${sizes}" width="640" height="800" alt="${e(alt)}"${attributes ? ` ${attributes}` : ''}>`
const cover = (name, alt = '') => coverImage(name, { alt, style: 'product-art' })
const toolsPath = '/tools/'

function signup() {
  return `<form class="signup" action="/api/subscribe" method="post" id="signup">
    <label for="sub-email">Email address</label>
    <div class="signup-row">
      <input required id="sub-email" name="email" aria-describedby="signup-consent" type="email" maxlength="254" autocomplete="email" inputmode="email" ${signupEnabled ? '' : 'disabled'}>
      <button class="button" type="submit" ${signupEnabled ? '' : 'disabled'}>Send my checklist</button>
      <p class="small" id="signup-consent">By selecting “Send my checklist,” you agree to receive the PDF and occasional marketing emails, including money tips, from Get Money Reset. Unsubscribe anytime. ${link('Privacy policy', '/legal/privacy/')}</p>
    </div>
    <div hidden><label for="profile-url">Website</label><input id="profile-url" name="website" tabindex="-1" autocomplete="off"></div>
  </form>`
}

const homeQuestions = [
  ['Do I need a budget before I start?', 'No. Start with one bill, your next payday, or a week of spending. You can build from there.'],
  ['Is the 25-Day Checklist free?', `Yes. Sign up with your email address, confirm it if we ask you to, and we’ll send you the PDF.`, link(leadLabel, leadPath, 'button secondary')],
  ['Do I have to do the checklist in 25 days?', 'You can work through the tasks at your own pace and pick up where you left off.'],
  ['What else will I get by email?', 'We’ll send you practical money tips and occasional updates. You can unsubscribe at any time.']
]
const accordion = questions => `<div class="faq">${questions.map(([question, answer, action = '']) => `<details><summary>${e(question)}${icon('chevron-down')}</summary><p>${answer}</p>${action}</details>`).join('')}</div>`
const homeHero = section(`<div class="editorial-hero">
  <div class="editorial-hero-copy">
  <p class="eyebrow">For the math that never stops</p>
  <h1>Make your money last until payday.</h1>
  <p class="lede">Free budgeting tools and simple money guides for when payday is still days away.</p>
  <p class="home-hero-purpose">See which bills are due, where your money went, and what you can change this week.</p>
  <div class="hero-actions">${link('Get the free 25-Day Checklist', leadPath, 'button')}${link('Try a free tool', '#free-tools', 'text-link')}</div>
  <p class="hero-offer">It’s a free PDF. Sign up and we’ll email it to you.</p></div>
  <figure class="product-spread" aria-label="Get Money Reset digital products and sample spreadsheet views">
    <img class="spread-checklist" src="/assets/covers/25-day-checklist.webp" width="480" height="600" alt="25-Day Checklist cover">
    ${coverImage('04-30-day-money-reset', { alt: '30-Day Money Reset cover', style: 'spread-course', sizes: '(max-width: 900px) 23vw, 165px' })}
    ${coverImage('03-meal-system', { alt: 'Meal System cover', style: 'spread-meal', sizes: '(max-width: 900px) 23vw, 165px' })}
    ${coverImage('02-roommate-toolkit', { alt: 'Roommate Toolkit cover', style: 'spread-roommate', sizes: '(max-width: 900px) 23vw, 165px' })}
    <img class="spread-expense" src="/assets/covers/expense-tracker-preview.webp" width="600" height="340" alt="Sample Expense Tracker sheet with dates, spending categories, and amounts.">
    <img class="spread-savings" src="/assets/covers/savings-goals-preview.webp" width="600" height="340" alt="Sample Savings Goals sheet showing target amounts and amounts saved.">
    ${coverImage(covers[6], { alt: 'Frugal Living Starter Kit cover', style: 'spread-starter', sizes: '(max-width: 900px) 29vw, 200px', attributes: 'fetchpriority="high"' })}
  </figure>
</div>`, 'home-section home-masthead')
const calculator = key => calculators.find(item => item.key === key)
const toolPath = key => calculator(key)?.path ?? funnelPath(catalog.find(item => item.id === key).slug)
const toolTitle = key => calculator(key)?.title ?? catalog.find(item => item.id === key).title
const toolCards = keys => `<ul class="starting-points-grid">${keys.map(key => {
  const { cardTitle, card: summary } = toolGuides[key]
  return `<li><a href="${toolPath(key)}"><div><h3>${e(cardTitle)}</h3><p>${e(summary)}</p></div>${icon('arrow-right')}</a></li>`
}).join('')}</ul>`
const homeStartingPoints = section(`<div class="starting-points-intro">
  <h2 id="free-tools" tabindex="-1">What do you need help with today?</h2>
  <p class="lede">Our budgeting tools are free and work right in your browser. You don’t need an account.</p>
</div>
<div class="home-tools-layout">

  <figure class="hero-ledger" aria-labelledby="hero-ledger-title">
    <figcaption><span class="eyebrow">Sample payday plan</span><h2 id="hero-ledger-title">What’s left before Friday?</h2></figcaption>
    <dl>
      <div><dt>Available today</dt><dd>$180</dd></div>
      <div><dt>Phone bill due Thursday</dt><dd>−$65</dd></div>
      <div><dt>Groceries <span>(estimate)</span></dt><dd>−$45</dd></div>
      <div class="hero-ledger-total"><dt>Left until payday</dt><dd>$70</dd></div>
    </dl>
    <p class="ledger-follow-through">${link('Open the free payday planner', funnelPath('next-payday-survival-planner'), 'button')}</p>
  </figure>
${toolCards([3, 4, 2])}
</div>
<p class="home-tools-all">${link('See all free tools', toolsPath, 'text-link')}</p>`, 'home-section home-tools')
const homeResources = section(`<div class="home-section-heading">
  <h2>See where your money is going.</h2>
  <p class="lede">Start small with the free checklist, or go through all of your spending with the Starter Kit.</p>
</div>
<div class="grid cols-2 home-resource-grid">
  <article class="home-resource-card">
    <figure class="home-resource-art"><img src="/assets/covers/25-day-checklist.webp" width="480" height="600" loading="lazy" alt="25-Day Checklist cover"></figure>
    <div class="home-resource-copy">
      <h3>25-Day Checklist</h3><p class="offer-format">Free · 15-page PDF by email</p>
      <p>Do one small task a day, such as checking your next bill or finding a subscription you forgot about.</p>
      ${link('Get the free checklist', leadPath, 'button')}
    </div>
  </article>
  <article class="home-resource-card">
    <figure class="home-resource-art">${coverImage(covers[6], { alt: 'Frugal Living Starter Kit cover', sizes: '140px', attributes: 'loading="lazy"' })}</figure>
    <div class="home-resource-copy">
      <h3>Frugal Living Starter Kit</h3><p class="offer-format">${checkoutEnabled ? '$7.95 USD · ' : ''}25-page fillable or printable workbook</p>
      <p>Go through your spending by category, try one change, and track whether it’s worth keeping.</p>
      ${link('Preview the Starter Kit', starterKitPath, 'button secondary')}
    </div>
  </article>
</div>`, 'home-section home-resources')

const guideCards = items => grid(items.map(({ slug, title, summary, topic }) => ({ title, summary, topic, href: guidePath(slug), label: 'Read the guide' })))
const homeGuides = section(`<div class="home-section-heading">
  <h2>Simple guides for everyday money.</h2>
  <p class="lede">Each guide has clear steps and an example with numbers you can follow.</p>
</div>
${guideCards(guides.slice(0, 3))}
<p class="home-tools-all">${link('See all guides', guidesPath, 'text-link')}</p>`, 'home-section home-guides')

const homeApproach = section(`<div class="editorial-split home-approach-feature">
  <div><h2>You don’t need perfect numbers.</h2>
    <p class="lede">Write down what you know and make your best guess at the rest. When a bill arrives or payday moves, update your plan.</p>
    ${link('About Get Money Reset', '/about/', 'text-link')}</div>
  <div class="weekly-review-card"><h3>Three questions to ask every week</h3><ol>
    <li>Which bills and paydays am I sure about?</li>
    <li>What’s due before I get paid again?</li>
    <li>What’s one thing I can change this week?</li>
  </ol></div>
</div>`, 'home-section home-method')

const homeHelp = section(`<div class="editorial-split home-help-feature">
  <div><h2>Questions before you start?</h2>
    <p class="lede">Can’t find a download, or have a question about your order? We’re here to help.</p>
    <div class="hero-actions">${link('Customer support', '/support/', 'button secondary')}${link('Check my order', orderStatusPath, 'text-link')}</div>
  </div>
  ${accordion(homeQuestions)}
</div>`, 'home-section home-answers')

add('/', 'Budgeting Tools & Practical Money Guides', 'Plan around payday, track bills, and review everyday spending with Get Money Reset. Start with a free 25-Day Checklist delivered by email.', 'Introduce the brand, show how it teaches, and invite visitors to subscribe.', 'Confirmed email subscription.', homeHero + homeStartingPoints + homeResources + homeGuides + homeApproach + homeHelp)

add('/about/', 'About Get Money Reset', 'Get Money Reset makes simple budgeting guides, workbooks, and spreadsheets for everyday money.', 'Explain who Get Money Reset serves, what it makes, and how it teaches.', 'Read about the brand and its approach.',
  section(`<div class="editorial-split"><div>
    <p class="eyebrow">About Get Money Reset</p><h1>Simple help with everyday money.</h1>
    <p class="lede">We make budgeting guides, workbooks, and spreadsheets for people who want to know where their money goes and get to payday with less stress.</p>
    <p>You don’t need to be good at math or have a perfect budget. You can start with one bill.</p>
  </div><div class="about-tools">
    <h2>What we help you do</h2>
    <ul><li>${icon('calendar')}<span>See which bills are due before your next paycheck.</span></li><li>${icon('wallet')}<span>Find out where your money went.</span></li><li>${icon('home')}<span>Plan for groceries, rent, and costs you share.</span></li></ul>
  </div></div>`, 'intro about-hero') +
  section(`<div class="editorial-split"><div><h2>Why we started</h2>
    <p class="lede">A yearly budget doesn’t help much when you’re wondering if this paycheck will cover rent and groceries.</p>
    <p>So we start there. First, we help you answer the question in front of you. Then we help you build a simple routine you can keep using.</p>
  </div><div class="principles">
    <div><h3>Start with what you know</h3><p>Write down the bills and paydays you’re sure about today.</p></div>
    <div><h3>Guess, then check</h3><p>It’s fine to estimate. Mark it as a guess and fix it when the real bill arrives.</p></div>
    <div><h3>Expect things to change</h3><p>Hours get cut and bills go up. A good plan is one you can change in a few minutes.</p></div>
  </div></div>`, 'editorial-section about-story') +
  section(`<div class="editorial-split"><div><h2>Who it’s for</h2><p class="lede">Our tools are for anyone who wants to feel more in control of their money, whatever they earn.</p></div><div class="principles">
    <div><h3>Payday and bills don’t line up</h3><p>Rent is due on the 1st and you get paid on the 3rd. A short list of dates shows you which bills need attention first.</p></div>
    <div><h3>You’re not sure where it all goes</h3><p>Small purchases are easy to forget. Adding up one week of spending often tells you a lot.</p></div>
    <div><h3>You share the bills</h3><p>Living with a partner or roommates means more than splitting rent. It helps when everyone can see the same list.</p></div>
  </div></div>`, 'editorial-values about-story') +
  section(`<div class="editorial-split"><div><h2>What we make</h2><p class="lede">Some jobs need a quick checklist. Others need a spreadsheet. We pick whatever makes the job easier.</p></div><div class="principles">
    <div><h3>Guides and checklists</h3><p>Our ${link('free money guides', guidesPath)} explain one thing at a time in plain English. Checklists turn it into small steps you can tick off.</p></div>
    <div><h3>Free online tools</h3><p>Our ${link('budgeting tools and calculators', toolsPath)} do the math for you. What you type in stays on the page.</p></div>
    <div><h3>Workbooks and spreadsheets</h3><p>These give you more room to plan. You’ll see an example first, then fill in your own numbers.</p></div>
  </div></div>`, 'editorial-section about-story') +
  section(`<div class="narrow about-closing"><h2>What we hope you’ll take away</h2><p>Progress doesn’t have to be big. It might mean knowing what’s due on Friday, canceling something you don’t use, or saving your first $20.</p><p>Small steps like these add up, and they get easier with practice.</p><p>We teach general money skills. The numbers in our examples are made up to show you how things work. For advice about your own situation, talk to a qualified professional.</p></div>`, 'editorial-values'))

add('/mission/', 'Our mission', 'Get Money Reset helps more people build practical money skills through plain-language education and useful tools.', 'Explain the educational mission and teaching standards.', 'Visit the checklist signup page.', intro('Our mission', 'We want everyone to feel able to handle their own money. That means teaching it in plain English, in small steps you can use on an ordinary Tuesday.') + section(`<div class="section-head"><h2>How we do it</h2></div>${grid([
  {title:'We start with one step', summary:'You don’t need a full budget on day one. We’ll show you how to list a bill or check an expense first.', glyph:'clipboard'},
  {title:'We plan for real life', summary:'Hours change, bills go up, and some weeks are harder than others. Our tools let you stop and pick up again.', glyph:'calendar'},
  {title:'We’re clear about the numbers', summary:'We tell you when a number is an example or an estimate, so you always know what you’re looking at.', glyph:'info'}
])}<div class="action-row">${link(leadLabel, leadPath, 'button')}</div>`, 'plain') +
  section(`<div class="editorial-split"><div><h2>What we believe</h2><p class="lede">Money is stressful enough. Learning about it shouldn’t be.</p></div><div class="principles">
    <div><h3>No shame</h3><p>Being short before payday doesn’t mean you’re bad with money. We start with what you have today and what you can do next.</p></div>
    <div><h3>No jargon</h3><p>If we need to use a money term, we explain it. You shouldn’t need a dictionary to plan your week.</p></div>
    <div><h3>No big promises</h3><p>We can’t tell you how much you’ll save. We can show you how to find out where your money goes and decide what to change.</p></div>
  </div></div>`, 'editorial-section about-story') +
  section(`<div class="editorial-split"><div><h2>Try it for yourself</h2></div><div class="prose"><p>You can use a lot of what we make for free:</p><ul><li>${link('Free budgeting tools', toolsPath)} for payday, spending, savings, debt, and shared bills.</li><li>${link('Money guides', guidesPath)} with steps and examples you can follow.</li><li>${link('Our products', '/products/')}, if you’d like a workbook or spreadsheet to keep.</li></ul></div></div>`, 'editorial-values'))

const mealSystemPath = funnelPath('meal-system')
const usd = cents => new Intl.NumberFormat('en-US', { style: 'currency', currency: starterKit.currency }).format(cents / 100)
const spreadsheetConfigured = Boolean(process.env.STARTER_KIT_SPREADSHEET_BLOB_PATH?.trim())
const downloadTips = section(`<div class="editorial-split"><div><h2>How to save your files</h2><ol><li>Click the download button above.</li><li>Choose a folder you’ll remember, such as Documents.</li><li>Open the file once to check that it works, then make a backup copy.</li></ol></div>
  <div><h2>If something goes wrong</h2><ul><li>Use the same browser you paid with. Your order won’t show up in a different one.</li><li>On a phone, look in your Files or Downloads app.</li><li>To type in a PDF, open it in an app that can fill in forms. Some browser previews don’t save what you type.</li></ul><p>Still stuck? ${link('Get download help', downloadRecoveryPath)}.</p></div></div>`, 'purchase-section')
const productsPath = '/products/'
const productPath = product => product.id <= 6 || product.id === 21 ? funnelPath(product.slug) : `/products/${product.slug}/`
for (const product of catalog.filter(product => product.id > 5)) {
  const {id, title, format, summary, family} = product
  if (funnelPath(product.slug) === budgetingSystemPath) continue
  // The /go/ page carries the full details. This short entry stays out of search, or points there once that page is indexable.
  const visual = covers[id] ? cover(covers[id], `${title} cover`) : ''
  const details = `<h2>Product details</h2><dl class="facts"><div><dt>Format</dt><dd>${e(format)}</dd></div><div><dt>Topic</dt><dd>${e(families[family-1])}</dd></div></dl>`
  if (productPath(product) !== funnelPath(product.slug)) add(productPath(product), title, summary, 'Explain the product’s purpose and format.', 'Continue to the product funnel.', intro(title, summary, families[family-1]) +
    section(`<div class="${visual ? 'two' : 'narrow'}"><div>${details}${link('Explore this product', funnelPath(product.slug), 'button')}</div>${visual}</div>`, 'plain'), {fullPage: funnelPath(product.slug)})
  if ([starterKitPath, roommateToolkitPath, mealSystemPath].includes(funnelPath(product.slug)) || id === billCalendar.id || productOffers.some(offer => offer.id === id)) continue
  const plannedAction = id === 21 ? 'Open the free hardship guidance.' : family === 9 && id >= 44 ? 'Request program information or enroll, depending on the approved offer.' : 'Complete Stripe Checkout for the matching offer.'
  add(funnelPath(product.slug), title, summary, 'Dedicated funnel entry for campaign traffic and catalog referrals.', plannedAction, intro(title, summary, families[family-1]) +
    section(`<div class="${visual ? 'two' : 'narrow'}"><div>${details}<div class="notice"><p>${id === 7 && checkoutEnabled && spreadsheetConfigured ? `You can add this to your order when you buy the ${link('Frugal Living Starter Kit', starterKitPath)}.` : 'This product isn’t for sale yet.'} Have a question? ${link('Contact us', '/contact/')}.</p></div><div class="inline-links">${link('Digital delivery', '/legal/digital-delivery/')}${link('Refund policy', '/legal/refunds/')}${link('Customer support', '/support/')}</div></div>${visual}</div>`, 'plain'), {noindex:true})
}

const freeResourcePaths = new Set(resources.map(resource => funnelPath(catalog.find(product => product.id === resource.id).slug)))
const moneyInput = '<input type="text" inputmode="decimal" placeholder="0.00" maxlength="14" autocomplete="off">'
const countInput = '<input type="text" inputmode="numeric" placeholder="0" maxlength="4" autocomplete="off" data-kind="count">'
const percentInput = '<input type="text" inputmode="decimal" placeholder="0.00" maxlength="8" autocomplete="off" data-kind="percent">'
const answerSelect = '<select><option value="">Choose an answer</option><option value="yes">Yes</option><option value="not-yet">Not yet</option><option value="unsure">I’m unsure</option></select>'
function addTool({ key, tool, hint, fields, headline, description, prompt, example }) {
  const title = toolTitle(key)
  const isChecklist = tool === 'grocery'
  const guide = toolGuides[key]
  const article = guides.find(item => item.slug === guide.guide)
  const controls = fields.map(([label, kind]) => isChecklist
    ? `<label class="resource-check"><input type="checkbox"> ${e(label)}</label>`
    : `<label class="resource-field">${e(label)}${{ answer: answerSelect, count: countInput, percent: percentInput }[kind] ?? moneyInput}</label>`).join('')
  add(toolPath(key), title, description, 'Provide a free self-guided activity.', 'Complete the activity.',
    section(`<div class="purchase-heading"><p class="eyebrow">${e(title)} · Free tool</p><h1>${e(headline)}</h1><p class="lede">${e(description)}</p></div>
      <div class="purchase-support resource-layout">
        <section class="purchase-panel"><h2>${e(prompt)}</h2>
          <div class="resource-fields" data-resource="${tool}">
            ${hint ? `<p>${e(hint)}</p>` : ''}
            ${controls}
            ${isChecklist ? '' : '<button class="button" type="button" disabled>See my result</button><p class="resource-result" role="status" tabindex="-1" hidden></p><noscript><p>Enable JavaScript for a result, or follow the example on this page.</p></noscript>'}
          </div>
          <p class="resource-privacy">Free to use. Your entries stay on this page.</p>
        </section>
        <aside class="purchase-aside resource-example"><h2>Try it with an example</h2><p>${e(example)}</p></aside>
      </div>`, 'purchase-section purchase-intro') +
    section(`<div class="editorial-split tool-guide"><div><h2>${e(guide.title)}</h2><ol class="tool-steps">${guide.steps.map(([title, text]) => `<li><h3>${e(title)}</h3><p>${e(text)}</p></li>`).join('')}</ol></div>
      <div><h2>Common questions</h2>${accordion(guide.faqs)}<p class="tool-guide-link">Read more: ${link(article.title, guidePath(article.slug))}</p></div></div>`, 'purchase-section') +
    section(`<h2>Try another free tool</h2>${toolCards(guide.related)}`, 'purchase-section purchase-soft tool-related') +
    section(`<div class="band"><div><h2>Keep going with the free checklist</h2><p>Get 25 small spending tasks, one for each day, sent to your email.</p></div>${link('Get the free checklist', leadPath, 'button secondary')}</div>`, 'editorial-values') +
    '<script src="/assets/resource-tools.js" defer></script>', {crumbs: [['Free tools', toolsPath]], freeTool: title})
  freeResourcePaths.add(toolPath(key))
}
for (const resource of resources) addTool({
  ...resource,
  key: resource.id,
  hint: ['spending', 'payday'].includes(resource.tool) ? 'Enter amounts in USD. Enter 0 if there’s nothing for that field.' : '',
  fields: resource.fields.map(label => [label, resource.tool === 'scorecard' ? 'answer' : 'money'])
})
for (const item of calculators) addTool({ ...item, tool: item.key })

const hardshipGuide = catalog.find(item => item.id === 21)
add(toolsPath, 'Free budgeting tools', 'Free tools for payday planning, spending, savings goals, debt, groceries, and shared bills.', 'Help visitors choose a free tool.', 'Open a free tool.',
  intro('Free budgeting tools', 'Pick the question you need answered. Each tool takes a minute or two, and you don’t need an account or a bank login.') +
  section(`<h2>Choose a tool</h2>${grid([
    ...[5, 3, 'savings', 'debt', 'split', 4, 2].map(key => ({
      title: toolGuides[key].cardTitle, summary: toolGuides[key].card, topic: toolTitle(key), glyph: toolGuides[key].glyph,
      href: toolPath(key), label: `Open ${toolTitle(key).replace(/^(?:The )?(?!Where)/, 'the ').replace(/\?$/, '')}`
    })),
    { title: 'What do I say to a creditor?', summary: 'Prepare for a call about a payment, with an opening line and questions to ask.', topic: 'Free guide', glyph: 'clipboard', href: funnelPath(hardshipGuide.slug), label: 'Open the creditor call guide' },
    { title: 'Can I work on this a day at a time?', summary: 'Get 25 small spending tasks in a 15-page PDF, sent by email.', topic: '25-Day Checklist', glyph: 'mail', href: leadPath, label: leadLabel }
  ])}`, 'plain') +
  section(`<div class="editorial-split"><div><h2>Which one should I start with?</h2><p class="lede">If a bill is due before you get paid, start with the payday planner. If your bills are covered, add up a week of spending or plan your next grocery trip.</p></div>${accordion([
    ['Are these tools really free?', 'Yes. The browser tools and the creditor call guide are free to use. The 25-Day Checklist is a free PDF sent by email after you sign up.'],
    ['Do I need to connect a bank account?', 'No. You type in the amounts yourself.'],
    ['Do you save what I enter?', 'No. Your entries stay on the page while it’s open. Write down any result you want to keep.']
  ])}</div>`, 'editorial-values'))

const richText = text => e(text).replace(/\[([^\]]+)\]\((\/[^)\s]*)\)/g, '<a href="$2">$1</a>')
const list = (tag, items) => items ? `<${tag}>${items.map(item => `<li>${richText(item)}</li>`).join('')}</${tag}>` : ''
const paragraphs = items => (items ?? []).map(text => `<p>${richText(text)}</p>`).join('')
const guideTable = table => table ? `<div class="guide-table"><table><caption>${e(table.caption)}</caption><tbody>${table.rows.map(([label, value]) => `<tr><th scope="row">${e(label)}</th><td>${e(value)}</td></tr>`).join('')}${table.total ? `<tr class="guide-total"><th scope="row">${e(table.total[0])}</th><td>${e(table.total[1])}</td></tr>` : ''}</tbody></table></div>` : ''
const guideId = title => title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const guideDate = new Date(`${guidesPublished}T00:00:00Z`).toLocaleDateString('en-US', { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' })

add(guidesPath, 'Money guides', 'Plain-language guides for payday planning, saving, spending, and shared costs.', 'Help visitors find a guide.', 'Read a guide.',
  intro('Simple money guides for everyday life', 'Learn how to get to payday, save for a bill, pay off debt, and more. Each guide has simple steps and an example you can follow.') +
  section(`<h2>Pick a guide</h2>${guideCards(guides)}`, 'plain') +
  section(`<div class="band"><div><h2>Want to try it with your own numbers?</h2><p>Our free tools do the math for you. No account needed.</p></div>${link('Browse free tools', toolsPath, 'button secondary')}</div>`, 'editorial-values'))
for (const guide of guides) {
  add(guidePath(guide.slug), guide.title, guide.description, 'Teach one practical money task.', 'Use a related free tool or request the checklist.',
    section(`<div class="narrow"><p class="eyebrow">${e(guide.topic)}</p><h1>${e(guide.title)}</h1><p class="lede">${richText(guide.intro)}</p><p class="guide-meta">By Get Money Reset · <time datetime="${guidesPublished}">${guideDate}</time></p></div>`, 'intro guide-intro') +
    section(`<div class="guide-layout"><article class="prose guide-body">${guide.sections.map(({ title, p, ul, ol, table, after }) =>
      `<h2 id="${guideId(title)}">${e(title)}</h2>${paragraphs(p)}${list('ul', ul)}${list('ol', ol)}${guideTable(table)}${paragraphs(after)}`).join('')}
      <p class="article-foot">This guide is general financial education. ${link('Read our educational disclaimer', '/legal/educational-disclaimer/')}.</p></article>
      <aside class="guide-aside"><nav class="privacy-contents" aria-label="Guide contents"><h2>In this guide</h2><ul>${guide.sections.map(({ title }) => `<li>${link(title, `#${guideId(title)}`)}</li>`).join('')}</ul></nav>
      <div class="purchase-aside"><h2>Free 25-Day Checklist</h2><p>One small spending task a day, in a PDF sent by email.</p>${link('Get the checklist', leadPath, 'button')}</div></aside></div>`, 'plain') +
    section(`<h2>Free tools for this</h2>${toolCards(guide.tools)}`, 'purchase-section purchase-soft tool-related') +
    section(`<h2>Keep reading</h2>${guideCards([1, 2, 3].map(step => guides[(guides.indexOf(guide) + step) % guides.length]))}`, 'plain'),
    { crumbs: [['Guides', guidesPath]], article: guide, listing: { title: guide.searchTitle } })
}

if (process.env.ENABLE_CATALOG_CHECKOUT === 'true' && !catalogCheckoutEnabled) {
  throw new Error('Catalog launch needs valid prices and deliverables for these IDs: ' + missingCatalogProducts.map(item => item.id).join(', '))
}

const catalogPurchase = id => {
  if (!catalogCheckoutEnabled) return ''
  const item = catalogProducts.find(entry => entry.id === id)
  if (!item) return ''
  const price = new Intl.NumberFormat('en-US', {style:'currency', currency: item.currency}).format(item.cents / 100)
  return `<form class="purchase-panel kit-checkout" action="/api/starter-kit-checkout" method="post">
    <input type="hidden" name="offer" value="${e(item.sku)}">
    <div class="kit-price-row"><strong>One-time price</strong><span class="kit-amount">${e(price)} USD</span></div>
    <p>After payment, open Order Status in this browser to download your files.</p>
    <button type="submit" class="button">Continue to Stripe checkout</button>
    <div class="purchase-links">${link('Refund policy', '/legal/refunds/')}${link('Digital delivery', '/legal/digital-delivery/')}${link('Get order help', orderStatusPath)}</div>
  </form>`
}

const billProduct = catalog.find(item => item.id === billCalendar.id)
add(funnelPath(billProduct.slug), billProduct.title, billCalendar.description, 'Preview the bill organization method.', 'Try the free payday planner.',
  section(`<div class="purchase-heading"><p class="eyebrow">${e(billProduct.title)}${catalogCheckoutEnabled ? '' : ' · Not for sale yet'}</p><h1>${e(billCalendar.headline)}</h1><p class="lede">${e(billCalendar.description)}</p></div>
    <div class="purchase-support"><section class="purchase-panel"><h2>A sample week</h2>
    <p class="offer-format">Sample dates and amounts</p><div class="bill-example">${billCalendar.example.map(([date, name, amount, status]) =>
      `<div><p><strong>${e(name)}</strong><br>${e(date)}</p><p>${e(amount)}<br>${e(status)}</p></div>`).join('')}</div></section>
    <aside class="purchase-aside"><h2>What to write down for each bill</h2><ul><li>The amount and the due date.</li><li>Whether it’s on autopay or you pay it yourself.</li><li>A note if the amount is a guess you need to check.</li></ul></aside></div>`, 'purchase-section purchase-intro') +
  (catalogCheckoutEnabled ? section(catalogPurchase(billCalendar.id), 'purchase-section') : '') +
  section(`<div class="band"><div><h2>What’s due before payday?</h2><p>Use the free planner to see what’s left after bills and essentials.</p></div>${link('Open the free payday planner', funnelPath('next-payday-survival-planner'), 'button secondary')}</div>`, 'editorial-values'), {noindex:!catalogCheckoutEnabled})

for (const offer of productOffers) {
  const product = catalog.find(item => item.id === offer.id)
  const purchase = catalogPurchase(offer.id)
  const formatLabel = offer.freeGuide ? 'Free guide' : purchase ? product.format : `Not for sale yet · ${product.format}`
  const resourceDescription = offer.freeGuide
    ? 'See what you have left for bills and essentials before payday.'
    : 'You can use one of our free tools right now. No account needed.'
  add(funnelPath(product.slug), product.title, offer.description, offer.freeGuide ? 'Provide free preparation guidance.' : 'Preview a planned paid product.', 'Review the example or use a related free tool.',
    section(`<div class="purchase-hero offer-preview">
      <div class="purchase-copy">
        <p class="eyebrow">${e(product.title)}</p>
        <h1>${e(offer.headline)}</h1>
        <p class="lede">${e(offer.description)}</p>
        <p class="offer-format">${e(formatLabel)}</p>
        ${link('See an example', '#product-example', 'button secondary')}
      </div>
      <section class="purchase-panel offer-example">
        <h2 id="product-example" tabindex="-1">${e(offer.exampleTitle)}</h2>
        <dl class="offer-sample">${offer.example.map(([label, value]) => `<div><dt>${e(label)}</dt><dd>${e(value)}</dd></div>`).join('')}</dl>
        <p>${e(offer.takeaway)}</p>
      </section>
    </div>`, 'purchase-section purchase-intro') +
    section(`<div class="purchase-preview">
      <div><h2>${offer.freeGuide ? 'Three steps for the call' : 'What it helps you do'}</h2>${offer.freeGuide ? '<p>Have your statement and something to write with nearby.</p>' : ''}</div>
      <ol class="offer-actions">${offer.activities.map(activity => `<li>${e(activity)}</li>`).join('')}</ol>
    </div>`, 'purchase-section') +
    (purchase ? section(purchase, 'purchase-section') : '') +
    section(`<div class="band"><div><h2>Start with a free tool</h2><p>${e(resourceDescription)}</p></div>${link(offer.toolLabel, funnelPath(offer.toolSlug), 'button secondary')}</div>`, 'editorial-values'),
    {noindex:!offer.freeGuide && !purchase, ...(offer.freeGuide ? {crumbs: [['Free tools', toolsPath]]} : {})})
}

add(mealSystemPath, 'The Money Reset Meal System', 'A meal planning workbook for eating well on a budget. Use what’s already in your kitchen, plan a few easy meals, and buy only what you need.', 'Show how the Meal System works and what is included.', 'Preview the workbook and get the free spending checklist.',
  section(`<div class="purchase-hero">
    <div class="purchase-copy">
      <p class="eyebrow">The Money Reset Meal System</p>
      <h1>Plan meals that fit your week and your budget.</h1>
      <p class="lede">Start with the food you already have, choose a few meals that share ingredients, and buy only what’s missing.</p>
      <div class="hero-actions">${link('See a page from the workbook', '#meal-system-preview', 'button secondary')}</div>
    </div>
    <figure class="purchase-cover">${cover(covers[12], 'The Money Reset Meal System cover')}</figure>
  </div>`, 'purchase-section purchase-intro') +
  section(`<div class="purchase-preview">
    <div><h2 id="meal-system-preview" tabindex="-1">Start with a flexible grocery list</h2>
      <div class="purchase-detail"><h3>Check the kitchen first</h3><p>Look in the fridge, freezer, and pantry, and use up what won’t last first.</p></div>
      <div class="purchase-detail"><h3>Use ingredients twice</h3><p>Choose meals that share ingredients. A pot of beans can go in rice bowls one night and wraps the next.</p></div>
      <div class="purchase-detail"><h3>Shop for what’s missing</h3><p>Write down only what you still need for the meals you’ve planned.</p></div>
    </div>
    <figure class="roommate-sample"><img src="/assets/covers/meal-system-sample.webp" width="400" height="269" alt="Workbook excerpt with a core grocery list and a checklist for what to look for in your kitchen first." loading="lazy"><figcaption>Excerpt from the workbook’s grocery guide</figcaption></figure>
  </div>`, 'purchase-section') +
  (catalogCheckoutEnabled ? section(catalogPurchase(12), 'purchase-section') : '') +
  section(`<div class="band"><div><h2>Start with the free checklist</h2><p>Get 25 small spending tasks, one for each day, sent to your email.</p></div>${link('Get the free checklist', leadPath, 'button secondary')}</div>`, 'editorial-values'), {noindex:!catalogCheckoutEnabled})

add(leadPath, 'Free 25-Day Spending Checklist', 'Review bills and everyday spending one task at a time with the free Get Money Reset 25-Day Checklist. Get the PDF by email.', 'Collect email requests for the free 25-Day Checklist.', 'Confirm the email address and receive the checklist.',
  section(`<div class="editorial-split checklist-hero-grid">
    <div class="checklist-hero-copy"><p class="eyebrow">Free 25-Day Checklist</p><h1>Where did your last paycheck go?</h1>
    <p class="lede">Find out with one small task a day. This free spending checklist helps you see where your money went, catch charges you forgot about, and choose what to change.</p>
    <div class="checklist-signup"><h2>Get the free PDF by email</h2><p class="checklist-signup-note">All we need is your email. No payment or bank login.</p>${signup()}</div></div>
    <figure class="checklist-spread">
      <div class="checklist-fan" aria-hidden="true">
        <div class="checklist-paper checklist-paper-left">
          <small>DAILY ACTIONS</small><strong>Days 1–3</strong>
          <ul><li>Review your spending</li><li>Choose one target</li><li>Find recurring charges</li></ul>
          <p>My focus category</p><div class="checklist-paper-field"></div>
        </div>
        <div class="checklist-paper checklist-paper-right">
          <small>SAVINGS TRACKER</small><strong>Running record</strong>
          <div class="checklist-record"><span>Day</span><span>Money kept</span><span>01</span><span></span><span>02</span><span></span><span>03</span><span></span></div>
          <p>Record actual changes.</p>
        </div>
        <img src="/assets/covers/25-day-checklist-brand.svg" width="1200" height="1500" fetchpriority="high" alt="">
      </div>
      <figcaption>25-Day Checklist with sample page layouts. 15-page fillable or printable PDF.</figcaption>
    </figure>
  </div>`, 'intro checklist-funnel') +
  section(`<div class="editorial-split"><div><h2>Who is this checklist for?</h2><p class="lede">Anyone who wants to know where their money goes. All you need to start is a recent bank statement, a bill, or a few receipts.</p></div><ul class="home-approach-list">
    <li>${icon('calendar')}<div><h3>You lose track of bills</h3><p>List the charges that come out every month and the day each one is due.</p></div></li>
    <li>${icon('wallet')}<div><h3>Small purchases add up</h3><p>Look at one category, such as groceries or takeout, and see what it really costs you.</p></div></li>
    <li>${icon('clipboard')}<div><h3>You’re ready to make a change</h3><p>Pick one expense to cut back on, then check later to see if it helped.</p></div></li>
  </ul></div>`, 'editorial-section checklist-detail') +
  section(`<div class="editorial-split checklist-sample"><div class="checklist-sample-copy"><h2>See how one task works.</h2>
    <p class="lede">On day three, you’ll look for charges that repeat. Write down when a subscription renews, ask yourself if you still use it, and decide whether to keep it.</p>
    <p>It takes a few minutes, and you’ll have a note to come back to.</p></div>
    <div class="lesson-sheet"><div class="sheet-heading">${icon('wallet')}<span>Day 3 · Find recurring charges</span></div>
    <dl><div><dt>Charge</dt><dd>Streaming subscription</dd></div><div><dt>Amount</dt><dd>$12 per month</dd></div><div><dt>Next charge</dt><dd>April 18</dd></div></dl>
    <p>This is an example. You’d write down whether you still use it before you decide.</p></div></div>`, 'editorial-lesson checklist-detail') +
  section(`<div class="section-head"><h2>What’s in the 15-page checklist</h2><p class="lede">You get a page to help you start, 25 daily tasks with space to write, and a two-page tracker. Fill it in on your device or print it.</p></div><div class="home-format-grid">
    <article>${icon('calendar')}<h3>Days 1–5 · See where you are</h3><p>Look at a week of spending, choose one goal, find repeat charges, question something you don’t use, and wait on an impulse buy.</p></article>
    <article>${icon('clipboard')}<h3>Days 6–10 · Spend less on food</h3><p>Check your kitchen, plan three meals, compare prices, write a grocery list, and swap one convenience buy for something cheaper.</p></article>
    <article>${icon('wallet')}<h3>Days 11–15 · Check bills and fees</h3><p>See how your first change went, look for fees you can avoid, compare a household bill, plan a cheaper trip, and use something you already own.</p></article>
    <article>${icon('check-circle')}<h3>Days 16–20 · Look at everyday costs</h3><p>Go back to the purchase you put off, plan a low-cost activity, agree on a shared cost, prepare for an occasional bill, and see if anything can be returned.</p></article>
    <article>${icon('calendar')}<h3>Days 21–25 · See what changed</h3><p>Try a low-spend day, decide what to do with money you’ve saved, set a reminder, look back at your progress, and choose what’s next.</p></article>
    <article>${icon('clipboard')}<h3>Your savings tracker</h3><p>Write down what you really saved over the 25 days, and keep it separate from refunds and guesses.</p></article>
    </div>`, 'editorial-section checklist-detail') +
  section(`<div class="editorial-split"><div><h2>Stop and start whenever you need to.</h2><p class="lede">Missed a few days? That’s fine. Leave yourself a short note when you stop so you know where to pick up.</p></div>
    <div class="lesson-sheet"><h3>What to write down</h3><dl><div><dt>Confirmed</dt><dd>Amounts from a bill, receipt, or statement.</dd></div><div><dt>Estimated</dt><dd>Your best guess, until you can check it.</dd></div><div><dt>Next step</dt><dd>One thing to look up next time.</dd></div></dl></div></div>`, 'editorial-lesson checklist-detail') +
  section(`<div class="editorial-split"><div><h2>How to get your checklist</h2><p class="lede">It’s free, and we’ll send it straight to your inbox.</p></div><ol class="checklist-benefits">
    <li>Enter your email address in the form above.</li><li>If we ask you to confirm it, click the link in the email.</li><li>Open the next email from us to get your PDF.</li>
    </ol></div>`, 'editorial-values checklist-detail') +
  section(`<div class="editorial-split"><div><h2>Questions about the checklist?</h2></div>${accordion([
    ['Do I need to finish in 25 days?', 'You can work through the tasks at your own pace and pick up where you left off.'],
    ['Do I need a complete budget to start?', 'No. You can start with one bill or something you bought this week.'],
    ['What if I can’t find the PDF email?', `Look for an email asking you to confirm your address, and check your spam and promotions folders. If it’s still missing, ${link('contact customer support', '/support/')}.`],
    homeQuestions[3]
  ])}</div>`, 'editorial-section checklist-detail') +
  section(`<div class="section-head"><h2>Which one is right for you?</h2></div>
    <div class="grid cols-2 checklist-choices">
      <article class="purchase-panel"><h3>25-Day Checklist</h3>
        <p class="choice-format">Free · 15-page PDF by email</p>
        <p>Choose this if you want to start small, with one quick task a day.</p>
        ${link('Get the free checklist', '#signup', 'button')}
      </article>
      <article class="purchase-panel"><h3>Frugal Living Starter Kit</h3>
        <p class="choice-format">${checkoutEnabled ? `${usd(starterKit.cents)} · ` : 'Product preview · '}25-page digital workbook</p>
        <p>Choose this if you want to go through all of your spending and make a plan you can use every month.</p>
        ${link('See what’s inside the Starter Kit', starterKitPath, 'button secondary')}
      </article>
    </div>`, 'editorial-values checklist-detail'))


add('/contact/', 'Contact Get Money Reset', 'Contact Get Money Reset LLC about our budgeting guides, workbooks, accessibility, feedback, or business inquiries. Find dedicated help for existing orders.', 'Route questions to the right contact channel.', 'Email the team or open Customer Support.',
  intro('Contact Get Money Reset', 'Have a question, an idea, or something that isn’t working? Send us an email.') +
  section(`<div class="service-grid">
    <article class="service-card">${icon('mail')}<h2>Questions and feedback</h2><p>Ask us about a tool or tell us what we could do better. If something is hard to use because of a disability, tell us which page or file it was and where you got stuck.</p>${link('Email us a question', contact('General inquiry'), 'button')}</article>
    <article class="service-card">${icon('book')}<h2>Business inquiries</h2><p>Tell us who you are, what you have in mind, and the best way to reach you.</p>${link('Email us about business', contact('Business inquiry'), 'button secondary')}</article>
    <article class="service-card">${icon('download')}<h2>Help with an order</h2><p>Get help with a missing email, a download that won’t open, or a refund.</p>${link('Open customer support', '/support/', 'button secondary')}</article>
  </div>`, 'editorial-section') +
  section(`<div class="band"><div><h2>Our email address</h2><p>You can reach us at ${link(email, contact())}.</p></div></div>`, 'editorial-values') +
  section(`<div class="editorial-split"><div><h2>Before you write</h2><p class="lede">You may find your answer faster here.</p></div>${accordion([
    ['I bought something and can’t find it.', `Open ${link('Order status', orderStatusPath)} in the same browser you used to pay. If your files aren’t there, use ${link('Download help', downloadRecoveryPath)}.`],
    ['Can you tell me what to do with my money?', 'We can explain how our tools and guides work, but we can’t give advice about your own finances. For that, talk to a qualified professional.'],
    ['When will a product go on sale?', `We don’t have dates to share yet. Our ${link('products page', '/products/')} shows what you can buy now.`],
    ['What should I leave out of my email?', 'Please don’t send passwords, full card numbers, bank details, or your Social Security number. We don’t need them to help you.']
  ])}</div>`, 'purchase-section'))

const faqs = [
  ['Where do I find my digital order?', `Open ${link('Order status', orderStatusPath)} in the same browser you used to pay. If your files aren’t there, email us from the address you used at checkout and include your receipt or order number.`],
  ['What if a file or download link won’t open?', 'Try opening the link in a different browser. If that doesn’t work, email us with the product name, the device you’re using, and the error message.'],
  ['Where is my free 25-Day Checklist?', 'Look for an email asking you to confirm your address first. The checklist comes in a second email. If you can’t find either one, tell us which address you signed up with.'],
  ['How do I ask for a refund?', 'Email us from the address you used at checkout. Include the product name and your order number, if you have it.', link('Email about a refund', contact('Refund request'), 'button secondary faq-action')],
  ['How can I stop marketing emails?', 'Click the unsubscribe link in any marketing email. If it doesn’t work, email us and we’ll help.']
]
add('/support/', 'Customer Support', 'Get help with Get Money Reset orders, missing emails, digital downloads, and refund requests. Find troubleshooting steps and contact customer support.', 'Help customers resolve delivery and access issues or contact the team.', 'Email customer support when help is needed.',
  section(`<div class="purchase-heading"><h1>Customer support</h1><p class="lede">Get help with an order, a download, or a refund.</p></div>
  <div class="grid cols-3 support-actions">
    <article class="purchase-panel"><h2>Find your order</h2><p>Open this page in the same browser you used to pay, and you’ll see your files.</p>${link('Check my order', orderStatusPath, 'button')}</article>
    <article class="purchase-panel"><h2>Fix a download</h2><p>Get help if you’ve changed devices, a file won’t open, or you were charged but didn’t get your files.</p>${link('Get download help', downloadRecoveryPath, 'button secondary')}</article>
    <article class="purchase-panel"><h2>Request a refund</h2><p>Email us the product name and your order number, if you have it.</p>${link('Email about a refund', contact('Refund request'), 'button secondary')}${link('Read the refund policy', '/legal/refunds/', 'text-link')}</article>
  </div>`, 'purchase-section purchase-intro') +
  section(`<div class="editorial-split service-support"><div><h2>Common questions</h2>${accordion(faqs)}</div>
    <section class="service-card"><h2>Email customer support</h2><p>To help us fix it faster, please include:</p><ul>
    <li>The email address you used at checkout</li><li>The product name and order number, if you have it</li><li>What went wrong, including any error message</li>
    </ul><p>Please don’t send passwords or full card numbers.</p>${link('Email customer support', contact('Customer support'), 'button')}</section>
  </div>`, 'editorial-section') +
  section(`<div class="band"><div><h2>Have a question before you buy?</h2><p>Get in touch and we’ll help you decide.</p></div>${link('Contact us', '/contact/', 'button secondary')}</div>`, 'editorial-values'))

add('/legal/', 'Policies and disclosures', 'Find the Get Money Reset pages for privacy, terms, refunds, digital delivery, and educational scope.', 'Provide a central policy directory.', 'Open the relevant policy.', intro('Policies and disclosures', 'Read the rules for using our site, buying our products, and getting a refund, and find out how we handle your information.') +
  section(grid(policies.map(policy => ({...policy, level:2, href:`/legal/${policy.slug}/`, label:`View ${policy.title.toLowerCase()}`})), 2), 'plain'))

const webPolicies = {
  privacy: JSON.parse(await readFile('content/privacy-policy.json', 'utf8')),
  terms: JSON.parse(await readFile('content/terms-and-conditions.json', 'utf8')),
  refunds: JSON.parse(await readFile('content/refund-policy.json', 'utf8')),
  'digital-delivery': JSON.parse(await readFile('content/digital-delivery-policy.json', 'utf8')),
  'educational-disclaimer': JSON.parse(await readFile('content/educational-disclaimer.json', 'utf8'))
}
const policyText = text => e(text.replace(/\s+/g, ' ')).replaceAll(email, link(email, contact()))
const policyBlock = block => {
  const lines = block.split('\n')
  if (/^\s*●/.test(block)) {
    const items = block.trim().split(/(?:^|\n)\s*●\s*/).filter(Boolean)
    return `<ul>${items.map(item => `<li>${policyText(item)}</li>`).join('')}</ul>`
  }
  if (['IMPORTANT LEGAL NOTICE', 'IMPORTANT NOTICE TO CUSTOMERS', 'IMPORTANT CUSTOMER NOTICE', 'IMPORTANT EDUCATIONAL NOTICE'].includes(lines[0])) return `<h2>${e(lines[0])}</h2><p>${policyText(lines.slice(1).join(' '))}</p>`
  if (lines.length > 1 && /^(?:Get Money Reset LLC$|(?:Policy Version|Version|Document Version|Document Owner):)/.test(lines[0])) {
    return `<p>${lines.map(policyText).join('<br>')}</p>`
  }
  return `<p>${policyText(block)}</p>`
}
for (const policy of policies) {
  const document = webPolicies[policy.slug]
  if (document) {
    const [company, title, ...details] = document.preamble
    const contents = `<nav class="privacy-contents" aria-label="${e(policy.title)} contents"><h2>On this page</h2><ul>${document.sections.flatMap(({level, title}, index) => level === 2 ? [`<li>${link(title, `#policy-${index}`)}</li>`] : []).join('')}</ul></nav>`
    add(`/legal/${policy.slug}/`, policy.title, policy.summary, `Present the full ${policy.title.toLowerCase()}.`, 'Read the policy or contact the team.',
      section(`<div class="narrow"><p class="eyebrow">${e(company)}</p><h1>${policyText(title)}</h1>${details.map(policyBlock).join('')}</div>`, 'intro') +
      section(`<article class="narrow prose privacy-policy">${contents}${document.sections.map(({level, title, blocks}, index) => `<h${level} id="policy-${index}">${e(title)}</h${level}>${blocks.map(policyBlock).join('')}`).join('')}</article>`, 'plain'), {crumbs: [['Policies', '/legal/']]})
    continue
  }
  add(`/legal/${policy.slug}/`, policy.title, policy.summary, `Provide a dedicated location for ${policy.title.toLowerCase()} information.`, 'Read the policy or contact the team.', intro(policy.title, policy.summary, 'Get Money Reset LLC') +
    section(`<article class="narrow prose"><div class="notice"><p>Policy placeholder. Approved text will be added before this page is published. You can send policy questions to Get Money Reset LLC using the link below.</p></div><h2>Topics covered by this policy</h2><ul>${policy.scope.map(item => `<li>${e(item)}</li>`).join('')}</ul>
      ${link('Ask our team a question', contact(policy.title), 'button secondary')}</article>`, 'plain'), {noindex:true})
}

const kitPrice = usd(starterKit.cents)
console.info(`Starter Kit checkout: ${checkoutEnabled ? 'enabled' : 'disabled'}; spreadsheet add-on: ${checkoutEnabled && spreadsheetConfigured ? 'enabled' : 'disabled'}`)
const spreadsheetOffer = checkoutEnabled && spreadsheetConfigured ? `
  <label class="checkout-bump">
    <input type="checkbox" name="order_bump" value="${spreadsheet.sku}">
    <span><strong>Optional add-on · ${usd(spreadsheet.cents)} USD</strong><strong class="checkout-bump-name">Advanced Budgeting &amp; Savings Spreadsheet</strong>
    <small>Plan your spending, keep track of bills, and watch your savings and debt goals. Excel file (.xlsx).</small>
    <small>With the add-on: ${usd(starterKit.cents + spreadsheet.cents)} USD total.</small></span>
  </label>` : ''
const kitCheckout = `<form id="starter-kit-order" tabindex="-1" class="kit-checkout purchase-panel" action="/api/starter-kit-checkout" method="post">
  <div class="kit-price-row"><div><strong>Frugal Living Starter Kit</strong><span class="kit-format">25-page fillable or printable PDF</span></div><span class="kit-amount">${kitPrice} USD</span></div>
  ${spreadsheetOffer}
  <div class="kit-price-row kit-total"><span>One-time total</span><output id="kit-total" aria-live="polite" data-base="${kitPrice}" data-with-bump="${usd(starterKit.cents + spreadsheet.cents)}">${kitPrice} USD</output></div>
  <button type="submit" class="button" ${checkoutEnabled ? '' : 'disabled'}>Continue to Stripe checkout</button>
  <p class="kit-delivery">Your download opens in this browser as soon as your payment goes through.</p>
  <div class="purchase-links">${link('Refund policy', '/legal/refunds/')}${link('Digital delivery', '/legal/digital-delivery/')}${link('Customer support', '/support/')}</div>
</form>`



add(starterKitPath, 'Frugal Living Starter Kit', 'A 25-page fillable or printable spending workbook. Review everyday expenses, build a flexible plan, and keep a reusable record for $7.95.', 'Sell the Frugal Living Starter Kit.', 'Complete Stripe Checkout.',
  section(`<div class="editorial-split checklist-offer-hero">
    <div><p class="eyebrow">Frugal Living Starter Kit</p><h1>Spend less without making life harder.</h1>
    <p class="lede">This frugal living workbook helps you find spending you can cut and keep the things that matter to you. Try one change at a time and see what it saves you.</p>
    <p class="purchase-preview-link">${link('See what’s included', '#what-you-get', 'text-link')}</p>${kitCheckout}
    ${checkoutEnabled ? '' : '<p class="hero-offer">Checkout is disabled in this preview.</p>'}</div>
    <figure class="checklist-offer-cover"><div class="starter-kit-cover-stack">${coverImage(covers[6], { alt: 'Get Money Reset Frugal Living Starter Kit cover', sizes: '250px', attributes: 'fetchpriority="high"' })}</div></figure>
  </div>`, 'intro checklist-offer-section') +
  section(`<div class="section-head"><h2 id="what-you-get">What you get in the 25-page workbook</h2></div>
  <div class="home-format-grid">
    <article>${icon('wallet')}<h3>A spending review and category map</h3><p>See where your money goes and sort what you need from what you could cut.</p></article>
    <article>${icon('clipboard')}<h3>A flexible spending plan</h3><p>Plan for food, bills, and shopping, with room to change it when your week does.</p></article>
    <article>${icon('calendar')}<h3>A tracker and monthly review</h3><p>Write down what you tried, see what it saved, and decide what to do next month.</p></article>
  </div>`, 'editorial-section checklist-offer-section') +
  section(`<div class="editorial-split checklist-status">
    <div><h2>Try one change and see if it’s worth it.</h2><p class="lede">Say you order takeout after long shifts. Pick one night to cook something easy instead. Then look at the money you saved and the time it took, and decide whether to do it again.</p></div>
    <div class="lesson-sheet"><p class="eyebrow">Worked example</p><h3>One dinner after a long shift</h3><dl>
      <div><dt>Usual takeout</dt><dd>$24</dd></div>
      <div><dt>Groceries used for dinner</dt><dd>$11</dd></div>
      <div><dt>Difference for this meal</dt><dd>$13</dd></div>
    </dl><p>Write down how long it took, too. Your time counts.</p></div>
  </div>`, 'editorial-lesson checklist-offer-section') +
  section(`<div class="editorial-split"><div><h2>Questions before you buy?</h2></div>${accordion([
    ['Can I use it on paper?', 'Yes. Print the pages you need, or type straight into the PDF with an app that can save fillable forms.'],
    ['Do I need the free checklist first?', 'No. The Starter Kit works on its own.'],
    ['How do I get the workbook?', 'After you pay, you can download the PDF in the same browser. Save a copy to your device.'],
    ['How much will I save?', 'That depends on what you spend now and what you choose to change, so we can’t promise an amount. The tracker shows you what each change saves.']
  ])}</div>`, 'editorial-section checklist-offer-section') +
  section(`<div class="band"><div><h2>Ready to see where you can save?</h2><p>${kitPrice} USD · One-time purchase · ${link('Read the refund policy', '/legal/refunds/')}</p></div>${link('Get the Starter Kit', '#starter-kit-order', 'button secondary')}</div>`, 'editorial-values checklist-offer-section'), {
    noindex:!checkoutEnabled,
    socialImage: '/assets/covers/01-frugal-living-starter-kit.png', socialImageAlt: 'Frugal Living Starter Kit cover', socialImageSize: [960, 1200],
    productData: { name: starterKit.name, sku: starterKit.sku, cents: starterKit.cents }
  })

const budgetingPrice = budgetingSystemPrice()
const budgetingOfferEnabled = Boolean(checkoutEnabled && budgetingPrice &&
  process.env.BUDGETING_SYSTEM_WORKBOOK_BLOB_PATH?.trim() &&
  process.env.BUDGETING_SYSTEM_SPREADSHEET_BLOB_PATH?.trim())
const budgetingCheckout = budgetingOfferEnabled ? `
  <div class="hero-actions">
    <form action="/api/starter-kit-checkout" method="post">
      <input type="hidden" name="offer" value="${budgetingSystem.sku}">
      <button class="button" type="submit">Get the budgeting system · ${usd(budgetingPrice)} USD</button>
    </form>
    ${link('Return to my Starter Kit', starterKitDownloadPath, 'button secondary')}
  </div>
  <p class="small">This is optional, and you’ll only pay once. Use the same browser you bought the Starter Kit in.</p>`
  : `<p>This offer is currently unavailable.</p>${link('Return to my Starter Kit', starterKitDownloadPath, 'button secondary')}`

const budgetingDescription = 'A budget workbook and Excel spreadsheet that cover six months. Plan each month, track what you spend, and see what to change before the next one.'
const budgetingCover = `<figure class="checklist-offer-cover">
  <img class="budgeting-system-cover" src="/assets/covers/complete-personal-budgeting-system.webp" width="594" height="840" alt="Complete Personal Budgeting System workbook cover" fetchpriority="high">
</figure>`
const budgetingContents = section(`<div class="section-head"><h2>What’s included</h2></div>
  <div class="home-format-grid">
    <article>${icon('book')}<h3>16-page fillable PDF workbook</h3><p>Learn how to set up a monthly budget, plan when your pay changes, and save for occasional bills. Then use the six monthly reviews to see how it’s going.</p></article>
    <article>${icon('clipboard')}<h3>Six-month Excel spreadsheet</h3><p>Enter your plan and your spending to see how they compare. It also has a sheet for checking your bank balance and a yearly calendar for bills.</p></article>
    <article>${icon('calendar')}<h3>Six reusable planning pages</h3><p>Start each month with a fresh page for the numbers you know and the ones you still need to check.</p></article>
  </div>`, 'editorial-section checklist-offer-section')

add('/products/complete-personal-budgeting-system/', budgetingSystem.name, budgetingDescription,
  'Describe the six-month budgeting workbook and Excel spreadsheet.', 'Explore the Starter Kit purchase path.',
  section(`<div class="editorial-split checklist-offer-hero">
    <div><h1>Complete Personal Budgeting System</h1>
    <p class="lede">Six months of budgeting in one place, with a workbook that shows you how and a spreadsheet that does the math.</p>
    <p>You can add it to your order after you buy the Frugal Living Starter Kit.</p>
    ${link('See the Frugal Living Starter Kit', starterKitPath, 'button')}</div>
    ${budgetingCover}
  </div>`, 'intro checklist-offer-section') + budgetingContents, {
    socialImage: '/assets/covers/complete-personal-budgeting-system.webp',
    socialImageAlt: 'Complete Personal Budgeting System workbook cover', socialImageSize: [594, 840]
  })

add(budgetingSystemPath, budgetingSystem.name, budgetingDescription, 'Offer the six-month budgeting system after a Starter Kit purchase.', 'Buy the optional budgeting system.',
  section(`<div class="editorial-split checklist-offer-hero">
    <div><p class="eyebrow">Complete Personal Budgeting System</p>
    <h1>Make a monthly budget you can stick to.</h1>
    <p class="lede">Plan what’s coming in, track what goes out, and see what to change before next month. The workbook walks you through it, and the spreadsheet keeps six months of numbers together.</p>
    ${budgetingCheckout}</div>
    ${budgetingCover}
  </div>`, 'intro checklist-offer-section') +
  budgetingContents +
  section(`<div class="editorial-split checklist-status">
    <div><h2>What if something changes mid-month?</h2><p class="lede">A small paycheck or a surprise bill can throw off any budget. Cover the bills you’re sure about first, make your best guess at the rest, and update it when you know more.</p></div>
    <div class="lesson-sheet"><h3>Example</h3><p>You planned $90 for utilities, but the bill is $112. Write down the real amount, find the extra $22 somewhere else this month, and plan for a higher bill next time.</p></div>
  </div>`, 'editorial-lesson checklist-offer-section') +
  section(`<div class="editorial-split"><div><h2>Before you buy</h2></div>${accordion([
    ['Do I need the optional Starter Kit spreadsheet?', 'No. This comes with its own Excel spreadsheet.'],
    ['Do I need to connect a bank account?', 'No. You type in the numbers yourself.'],
    ['What software do I need?', 'You’ll need Excel for the spreadsheet and a PDF app that can fill in forms for the workbook. You can also print the workbook.'],
    ['How do I get the files?', 'After you pay, you can download both files in the same browser. Save a copy to your device.'],
    ['Can I skip this offer?', 'Yes. You can go back to your Starter Kit download while your order access is still active.']
  ])}</div>`, 'editorial-section checklist-offer-section') +
  section(`<div class="band"><div><h2>Start with this month.</h2><p>${link('Read the refund policy', '/legal/refunds/')}</p></div>${budgetingCheckout}</div>`, 'editorial-values checklist-offer-section'), {noindex:true})

const roommatePrice = roommateToolkitPrice()
const roommateOfferEnabled = Boolean(budgetingOfferEnabled && roommatePrice && process.env.ROOMMATE_TOOLKIT_BLOB_PATH?.trim())

add(budgetingSystemDownloadPath, 'Download your budgeting system', 'Save your purchased workbook and companion spreadsheet.', 'Offer verified downloads.', 'Download both files.',
  intro('Download your budgeting system', 'Save both files to your device. Start with the workbook, then open the spreadsheet when you’re ready to add your numbers.') +
  section(`<div class="hero-actions">
    ${link('Download the workbook PDF', '/api/starter-kit-download?file=budgeting-workbook', 'button')}
    ${link('Download the Excel spreadsheet', '/api/starter-kit-download?file=budgeting-spreadsheet', 'button secondary')}
    ${link('Return to my Starter Kit', starterKitDownloadPath, 'text-link')}
    ${link('Check my order', orderStatusPath, 'text-link')}
  </div>`, 'plain') + downloadTips +
  (roommateOfferEnabled ? section(`<div class="band"><div><h2>Planning to share a place?</h2>
    <p>Get help finding a roommate and agreeing on how you’ll split the bills.</p></div>
    ${link('See the optional Roommate Toolkit', roommateToolkitPath, 'button secondary')}</div>`, 'editorial-values') : ''), {noindex:true})

const roommateCheckout = roommateOfferEnabled
  ? `<form action="/api/starter-kit-checkout" method="post">
      <input type="hidden" name="offer" value="${roommateToolkit.sku}">
      <button class="button" type="submit">Continue to Stripe checkout</button>
    </form>`
  : '<p>This offer is currently unavailable.</p>'
const orderPolicies = `<div class="purchase-links">
  ${link('Refund policy', '/legal/refunds/')}
  ${link('Digital delivery', '/legal/digital-delivery/')}
  ${link('Customer support', '/support/')}
</div>`

add(roommateToolkitPath, roommateToolkit.name, 'Get a room for rent flyer and a roommate agreement template to help you sort out rent, bills, and house rules before move-in.', 'Offer the toolkit after a Budgeting System purchase.', 'Buy or skip the optional Roommate Toolkit.',
  section(`<div class="purchase-hero">
    <div class="purchase-copy">
      <p class="eyebrow">Optional offer for Budgeting System customers</p>
      <h1>Complete Roommate Toolkit</h1>
      <p class="lede">Find the right roommate, then agree on rent, bills, and house rules in writing before anyone moves in.</p>
      <p class="purchase-preview-link">${link("See what’s inside", "#roommate-preview", "text-link")}</p>
      <div class="purchase-panel">
        <div class="purchase-price">${roommateOfferEnabled ? `<strong>${usd(roommatePrice)} USD</strong><span>One-time payment · Digital PDF</span>` : '<span>Digital PDF</span>'}</div>
        ${roommateCheckout}
        <p>After payment, download the PDF in this browser.</p>
      </div>
      <div class="purchase-skip">${link('Skip and return to my Budgeting System downloads', budgetingSystemDownloadPath, 'text-link')}</div>
      ${orderPolicies}
    </div>
    <figure class="purchase-cover">${cover(covers[24], 'Get Money Reset Roommate Toolkit cover')}</figure>
  </div>`, 'purchase-section purchase-intro') +
  section(`<div class="purchase-preview"><div>
    <h2 id="roommate-preview" tabindex="-1">What’s inside</h2>
    <div class="purchase-detail"><h3>Room for Rent</h3><p>Share the rent, deposit, move-in date, utilities, and what the room is like. It includes a form for interested people to fill in.</p></div>
    <div class="purchase-detail"><h3>Roommate Agreement</h3><p>Write down when rent is due, how you’ll split utilities, and what you’ve agreed about guests and shared spaces.</p></div>
    </div><figure class="roommate-sample"><img src="/assets/covers/roommate-toolkit-sample.webp" width="860" height="260" alt="Header of the Room for Rent flyer." loading="lazy"><figcaption>Excerpt from the Room for Rent page</figcaption></figure></div>`, 'purchase-section') +
  section(`<div class="purchase-preview"><div><h2>Before you buy</h2><p>Questions about an order? ${link('Contact our team', '/support/')}.</p></div>${accordion([
    ['How do I use the PDF?', 'Print the pages. Start with the flyer and inquiry section, then complete the agreement together once you’ve chosen a roommate.'],
    ['Can I use the agreement alongside my lease?', 'Yes, but check your lease first. You may need your landlord’s approval. The agreement is a general template, not legal advice.'],
    ['What happens if I skip?', 'You can return to your Budgeting System workbook and spreadsheet.'],
    ['Where will I find my purchase later?', `Open ${link('Order status', orderStatusPath)} in your checkout browser. If you’ve switched devices, use ${link('Download help', downloadRecoveryPath)}.`]
  ])}</div>`, 'purchase-section purchase-soft'), {noindex:true})
add(roommateToolkitDownloadPath, 'Download your Roommate Toolkit', 'Access your purchased PDF.', 'Offer the verified Toolkit download.', 'Download the PDF.',
  intro('Download your Roommate Toolkit', 'Save the PDF to your device so you have it when you need it.') +
  section(`<div class="hero-actions">
    ${link('Download the Roommate Toolkit PDF', '/api/starter-kit-download?file=roommate-toolkit', 'button')}
    ${link('Return to my Budgeting System', budgetingSystemDownloadPath, 'button secondary')}
    ${link('Check my order', orderStatusPath, 'text-link')}
  </div>`, 'plain') + downloadTips, {noindex:true})

add(starterKitDownloadPath, 'Download your Frugal Living Starter Kit', 'Save your purchased Starter Kit PDF.', 'Offer a verified customer download.', 'Download the PDF.',
  intro('Download your Starter Kit', 'Save a copy of the PDF to your device. If it won’t open, email us with the details from your receipt.') +
  section(`<div class="hero-actions">${checkoutEnabled ? link('Download the PDF', '/api/starter-kit-download', 'button') : '<button type="button" class="button" disabled>Download the PDF</button>'}${link('Check my order', orderStatusPath, 'button secondary')}</div>
  <p id="spreadsheet-download" hidden>${link('Download the budgeting spreadsheet (.xlsx)', '/api/starter-kit-download?file=spreadsheet', 'button secondary')}</p>`, 'plain') + downloadTips +
  (budgetingOfferEnabled ? section(`<div class="band"><div><h2>Want to plan further ahead?</h2>
    <p>The Complete Personal Budgeting System has a workbook and a spreadsheet for your next six months.</p></div>
    ${link('See the optional budgeting system', budgetingSystemPath, 'button secondary')}</div>`, 'editorial-values') : ''), {noindex:true})

const supportOrderLink = contact('Digital download help')

add(orderStatusPath, 'Order status', 'Check for verified purchases and open your digital downloads.', 'Show verified files for the checkout browser.', 'Open an available download.',
  section(`<div class="purchase-heading"><p class="eyebrow">Customer orders</p><h1>Your order and downloads</h1><p class="lede">Open this page in the same browser you used to pay, and your files will be here.</p></div>
  <div class="purchase-support">
    <section class="purchase-panel" aria-labelledby="available-downloads"><h2 id="available-downloads">Available downloads</h2>
      <p id="order-message" role="status"></p><ul id="order-files" class="order-files" hidden></ul>
      <button class="button secondary" type="button" id="order-retry" hidden>Check again</button>
      <noscript><p>Enable JavaScript to look up your order, or use Download help.</p></noscript>
    </section>
    <aside class="purchase-aside"><h2>Missing a purchase?</h2><p>If you’ve changed devices, cleared your browser, or been charged without getting your files, we can help.</p>
      ${link('Get download help', downloadRecoveryPath, 'button secondary')}</aside>
  </div>${orderPolicies}
  <script type="module" src="/assets/order-status.js"></script>`, 'purchase-section purchase-intro') +
  section(`<div class="editorial-split"><div><h2>Common questions</h2></div>${accordion([
    ['Why can’t I see my order?', `Your order is linked to the browser you paid in. If you used your phone to pay, open this page on your phone. If it’s still missing, use ${link('Download help', downloadRecoveryPath)}.`],
    ['Where is my free checklist?', `The free checklist comes by email, so it won’t show up here. Check your spam folder, or ${link('ask for it again', leadPath)}.`],
    ['Can I use my files on another device?', 'Yes. Download them here first, then email them to yourself or move them with a cloud drive or USB stick.']
  ])}</div>`, 'purchase-section'), {noindex:true})

add(downloadRecoveryPath, 'Download help', 'Get help recovering purchased files and resolving interrupted checkout.', 'Guide customers through download recovery.', 'Check the order or contact support.',
  section(`<div class="purchase-heading"><p class="eyebrow">Customer support</p><h1>Get help with a download</h1><p class="lede">Already paid? Check your order or email us before you try to pay again.</p></div>
  <div class="purchase-support"><section class="purchase-panel"><h2>Find your files</h2>
    <p>Open Order status in the same browser you used to pay. If a file is missing or won’t open, see below.</p>
    <div class="purchase-help-actions">
      ${link('Check my order', orderStatusPath, 'button')}
      ${link('Email support', supportOrderLink, 'text-link')}
    </div>
    ${accordion([
      ['I see a charge but checkout stopped', 'Look for a receipt in your email. Then tell us the product name and what happened, and we’ll look into the payment.'],
      ['I changed devices or my download won’t open', 'Email us from the address you used at checkout. Include the product name, your order number if you have it, and any error message.'],
      ['I’m looking for the free checklist', `Check Spam or Promotions. If the email is missing, ${link('request the free checklist', leadPath)} again.`]
    ])}</section>
    <aside class="purchase-aside"><h2>Email Get Money Reset</h2>
    <p>Tell us the product name and your order number, if you have it. Please don’t send passwords or card details.</p>
    ${link(email, supportOrderLink, 'text-link')}</aside>
  </div>${orderPolicies}`, 'purchase-section purchase-intro'), {noindex:true})

add(starterKitRetryPath, 'Starter Kit checkout help', 'Get help with Starter Kit payment or access.', 'Help customers recover from a checkout or download issue.', 'Contact support or return to the offer.',
  intro('Let’s get your order sorted out.', 'If you’ve already paid, email us from the address you used at checkout and include your receipt. If you haven’t, you can go back and try again.') +
  section(`<div class="hero-actions">${link('Get download help', downloadRecoveryPath, 'button')}${link('Return to the Starter Kit', starterKitPath, 'button secondary')}</div>`, 'plain') +
  section(`<div class="editorial-split"><div><h2>What happened at checkout?</h2></div>${accordion([
    ['I was charged but didn’t get my download.', `Open ${link('Order status', orderStatusPath)} in the browser you used to pay. If the file isn’t there, email us before you pay again.`],
    ['My payment didn’t go through.', 'Check the card details and try again, or use a different card. If you see a message from your bank, contact them to approve the payment.'],
    ['I closed the page before it finished.', 'Look for a receipt in your email. If you have one, your payment went through and we can help you get your file.']
  ])}</div>`, 'purchase-section'), {noindex:true})

const checklistFollowUp = ({ status, instructions, helpTopic, placement }) =>
  section(`<div class="narrow checklist-delivery">
    <h1>${e(status)}</h1>
    <p class="lede">${e(instructions)}</p>
    <details class="checklist-delivery-help">
      <summary>Can’t find your checklist email?</summary>
      <p>Check Spam or Promotions. If you still need help, ${link('contact our team', contact(helpTopic))}.</p>
    </details>
  </div>`, 'intro') +
  section(`<div class="editorial-split checklist-follow-up">
    <div><p class="eyebrow">Optional workbook</p>
      <h2>Frugal Living Starter Kit</h2>
      <p class="lede">The checklist helps you start small. When you’re ready for more, this 25-page workbook helps you go through all of your spending and track what you change.</p>
      <div class="hero-actions"><a class="button secondary" data-carry-campaign href="${e(starterKitPath + '?' + new URLSearchParams({ funnel_id: checklistFunnel, offer_placement: placement }))}">See the Starter Kit${checkoutEnabled ? ` · ${kitPrice}` : ''}</a></div>
      <p class="hero-offer">${checkoutEnabled ? 'One-time purchase in USD. ' : ''}Your free checklist arrives separately by email.</p>
    </div>
    <figure class="checklist-offer-cover"><div class="starter-kit-cover-stack">${coverImage(covers[6], { alt: 'Get Money Reset Frugal Living Starter Kit cover', sizes: '250px', attributes: 'loading="lazy"' })}</div></figure>
  </div>`, 'editorial-section checklist-follow-up-section')

add(checklistInboxPath, 'Check your inbox for the 25-Day Checklist', 'Confirm your email to get your free checklist and explore the Frugal Living Starter Kit.', 'Explain email confirmation and introduce the Starter Kit.', 'Confirm via email or view the Starter Kit sales page.',
  checklistFollowUp({
    status: 'Check your inbox to confirm.',
    instructions: 'If you’re new here, click the link in our email to confirm your address. We’ll send your free checklist in a second email.',
    helpTopic: '25-Day Checklist request',
    placement: 'checklist_inbox'
  }), {noindex:true})

add(checklistThanksPath, 'Thanks for confirming your email', 'Find your free checklist delivery email and explore the Frugal Living Starter Kit.', 'Confirm the delivery step and introduce the Starter Kit.', 'View the Starter Kit sales page.',
  checklistFollowUp({
    status: 'Thanks! Your checklist is on its way.',
    instructions: 'Look for a second email from Get Money Reset. Your free PDF is inside.',
    helpTopic: '25-Day Checklist delivery',
    placement: 'checklist_thank_you'
  }), {noindex:true})

add(checklistRetryPath, 'Try your signup again', 'Get help completing your Get Money Reset email signup.', 'Recover from an unsuccessful signup.', 'Retry signup.', intro('We couldn’t complete your signup', 'Check that your email address is right and try again. If it still doesn’t work, email us.') + section(`<div class="narrow">${`<a class="button" href="${leadPath}" data-carry-campaign>Try again</a>`}${link('Contact support', '/support/', 'text-link back')}</div>`, 'plain') +
  section(`<div class="editorial-split"><div><h2>Things to check</h2><ul><li>Look for typos, such as “gmial” instead of “gmail”.</li><li>Make sure there are no spaces before or after your address.</li><li>If you’ve signed up before, search your inbox for “Get Money Reset”.</li></ul></div>
    <div><h2>While you’re here</h2><p>You don’t need to sign up to use our ${link('free budgeting tools', toolsPath)} or read our ${link('money guides', guidesPath)}.</p></div></div>`, 'purchase-section'), {noindex:true})
// Until the catalog is on sale, the /products/ page holds the full preview and is the one search engines should list.
// The matching /go/ page keeps working for campaigns and points its canonical link to it.
const familyGuides = { 2: ['budget-until-payday', 'budget-with-irregular-income'], 3: ['sinking-funds', 'start-an-emergency-fund'], 4: ['debt-snowball-vs-avalanche', 'what-to-do-when-you-cant-pay-a-bill'], 5: ['split-bills-with-roommates', 'cost-of-moving-into-an-apartment'], 6: ['budget-until-payday', 'set-a-grocery-budget'], 7: ['start-an-emergency-fund', 'sinking-funds'], 8: ['budget-until-payday', 'start-an-emergency-fund'], 9: ['budget-with-irregular-income', 'debt-snowball-vs-avalanche'] }
const pageAt = path => pages.find(page => page.path === path)
const detailSection = ({ id }) => {
  const details = productDetails[id]
  return section(`<div class="editorial-split"><div><h2>Who it’s for</h2><p class="lede">${e(details.who)}</p></div><div><h2>Common questions</h2>${accordion(details.faqs.map(([question, answer]) => [question, e(answer)]))}</div></div>`, 'purchase-section')
}
const fullProduct = (product, { description, body, status }) => {
  const page = pageAt(productPath(product))
  const alsoSee = catalog.filter(item => item.id > 5 && item.family === product.family && item.id !== product.id).slice(0, 3)
  delete page.fullPage
  Object.assign(page, { description, purpose: 'Describe the product and its status.', conversion: 'Use a related guide or tool.', crumbs: [['Products', productsPath]], body: body + detailSection(product) +
    section(`<div class="editorial-split"><div><h2>Can I buy it?</h2><p class="lede">${status}</p></div>
      <div class="prose"><h2>Read a free guide</h2><ul>${familyGuides[product.family].map(slug => `<li>${link(guides.find(guide => guide.slug === slug).title, guidePath(slug))}</li>`).join('')}</ul>
      <h2>Related products</h2><ul>${alsoSee.map(item => `<li>${link(item.title, productPath(item))}</li>`).join('')}</ul></div></div>`, 'purchase-section') })
}
for (const id of [billCalendar.id, 12, ...productOffers.filter(offer => !offer.freeGuide).map(offer => offer.id)]) {
  const product = catalog.find(item => item.id === id)
  const campaign = pageAt(funnelPath(product.slug))
  if (!campaign.noindex) continue
  fullProduct(product, { description: campaign.description, body: campaign.body, status: 'Not yet. In the meantime, you can use the example on this page and our free guides and tools.' })
  delete campaign.noindex
  campaign.canonicalPath = productPath(product)
}
if (checkoutEnabled && spreadsheetConfigured) fullProduct(catalog.find(item => item.id === 7), {
  description: 'An Excel budget spreadsheet for planning your spending, keeping track of bills, and watching your savings and debt goals. $3.95 with the Starter Kit.',
  status: `Yes. It’s an optional ${usd(spreadsheet.cents)} add-on when you buy the ${link('Frugal Living Starter Kit', starterKitPath)}. Check the box on the order form to include it.`,
  body: section(`<div class="purchase-hero"><div class="purchase-copy"><p class="eyebrow">Excel workbook (.xlsx)</p><h1>${e(spreadsheet.name)}</h1>
      <p class="lede">Plan your spending, keep track of bills, and watch your progress on savings and debt.</p>
      <div class="hero-actions">${link('See it with the Starter Kit', `${starterKitPath}#starter-kit-order`, 'button')}</div></div>
      <figure class="roommate-sample"><img src="/assets/covers/expense-tracker-preview.webp" width="600" height="340" fetchpriority="high" alt="Sample Expense Tracker sheet with dates, spending categories, and amounts."><figcaption>Expense Tracker with sample data</figcaption></figure></div>`, 'purchase-section purchase-intro') +
    section(`<div class="purchase-preview"><div><h2>What you can keep track of</h2>
      <div class="purchase-detail"><h3>Your plan and your spending</h3><p>Enter what you plan to spend and what you really spent to see the difference.</p></div>
      <div class="purchase-detail"><h3>Upcoming bills</h3><p>Keep your bills in one list so you know what’s coming.</p></div>
      <div class="purchase-detail"><h3>Savings and debt goals</h3><p>Set a goal and see how far you’ve come.</p></div></div>
      <figure class="roommate-sample"><img src="/assets/covers/savings-goals-preview.webp" width="600" height="340" loading="lazy" alt="Sample Savings Goals sheet showing target amounts and amounts saved."><figcaption>Savings Goals with sample data</figcaption></figure></div>`, 'purchase-section')
})
fullProduct(catalog.find(item => item.id === 24), {
  description: 'A PDF toolkit for finding a roommate and planning a shared home, with a Room for Rent flyer and a roommate agreement template for rent and bills.',
  status: roommateOfferEnabled ? 'It’s offered as an optional extra after you buy the Complete Personal Budgeting System.' : 'Not right now. In the meantime, you can use our free guides and tools.',
  body: section(`<div class="purchase-hero"><div class="purchase-copy"><p class="eyebrow">Digital PDF</p><h1>${e(roommateToolkit.name)}</h1>
      <p class="lede">Find the right roommate, then agree on rent, bills, and house rules in writing before anyone moves in.</p></div>
      <figure class="purchase-cover">${cover(covers[24], 'Get Money Reset Roommate Toolkit cover')}</figure></div>`, 'purchase-section purchase-intro') +
    section(`<div class="purchase-preview"><div><h2>What’s inside</h2>
      <div class="purchase-detail"><h3>Room for Rent</h3><p>Share the rent, deposit, move-in date, utilities, and what the room is like. It includes a form for interested people to fill in.</p></div>
      <div class="purchase-detail"><h3>Roommate Agreement</h3><p>Write down when rent is due, how you’ll split utilities, and what you’ve agreed about guests and shared spaces. It’s a general educational template, so review your lease before you use it.</p></div></div>
      <figure class="roommate-sample"><img src="/assets/covers/roommate-toolkit-sample.webp" width="860" height="260" alt="Header of the Room for Rent flyer." loading="lazy"><figcaption>Excerpt from the Room for Rent page</figcaption></figure></div>`, 'purchase-section')
})

const budgetingProduct = catalog.find(item => item.id === 8)
pageAt(productPath(budgetingProduct)).body += detailSection(budgetingProduct)
pageAt(productPath(hardshipGuide)).body += detailSection(hardshipGuide) +
  section(`<div class="narrow prose"><h2>Read next</h2><ul>${['what-to-do-when-you-cant-pay-a-bill', 'budget-until-payday', 'debt-snowball-vs-avalanche'].map(slug => `<li>${link(guides.find(guide => guide.slug === slug).title, guidePath(slug))}</li>`).join('')}</ul></div>`, 'plain')
// These two /go/ pages are offers inside an order. Search engines should list the matching /products/ page.
for (const id of [7, 24]) {
  const product = catalog.find(item => item.id === id)
  const page = pageAt(productPath(product))
  const campaign = pageAt(funnelPath(product.slug))
  if (page.fullPage) continue
  delete campaign.noindex
  campaign.canonicalPath = page.path
  if (id === 7) campaign.body = page.body
}

const onSale = new Set([6, ...(checkoutEnabled && spreadsheetConfigured ? [7] : []), ...(budgetingOfferEnabled ? [8] : []), ...(roommateOfferEnabled ? [24] : []), ...(catalogCheckoutEnabled ? catalogProducts.map(item => item.id) : [])])
const productCard = product => ({ title: product.title, summary: product.summary, href: productPath(product), label: 'See details', topic: product.id === 21 ? 'Free guide' : onSale.has(product.id) ? 'Available now' : 'Not for sale yet' })
add(productsPath, 'Budgeting workbooks, spreadsheets, and courses', 'Browse Get Money Reset budgeting workbooks, spreadsheets, planners, and money courses. See what’s available now and what’s planned next.', 'Help visitors find a product.', 'Open a product or a free tool.',
  intro('Budgeting workbooks, spreadsheets, and courses', 'Find something to help with the part of your money you’re working on. Each page has an example, so you can see how it works first.') +
  section(`<h2>Start here</h2>${grid([
    { title: 'Frugal Living Starter Kit', summary: `A 25-page workbook to help you find spending you can cut and track what you save. ${usd(starterKit.cents)}.`, href: starterKitPath, label: 'See the Starter Kit', topic: 'Available now' },
    { title: '25-Day Checklist', summary: 'One small spending task a day, in a free PDF we’ll send to your email.', href: leadPath, label: 'Get the free checklist', topic: 'Free' },
    { title: 'Free budgeting tools', summary: 'Calculators and planners you can use right now, with no account.', href: toolsPath, label: 'See all free tools', topic: 'Free' }
  ])}`, 'plain') +
  families.slice(1).map((family, index) => {
    const items = catalog.filter(product => product.id > 6 && product.family === index + 2)
    return items.length ? section(`<h2>${e(family)}</h2>${grid(items.map(productCard))}`, 'plain') : ''
  }).join('') +
  section(`<div class="editorial-split"><div><h2>Questions about our products</h2></div>${accordion([
    ['Which products can I buy today?', `You can buy the ${link('Frugal Living Starter Kit', starterKitPath)} now. Anything else marked “Available now” is an optional extra you can add during or after that order.`],
    ['What does “Not for sale yet” mean?', 'We’re still working on it. You can read what it’s for and use the example on its page, but you can’t order it.'],
    ['How will I get my order?', 'Our products are digital. After you pay, your download opens in the same browser. Nothing is mailed to you.'],
    ['Where should I start?', `If money is tight right now, try the ${link('free payday planner', funnelPath('next-payday-survival-planner'))} first. If you want to work on your spending over the month, start with the checklist or the Starter Kit.`]
  ])}</div>`, 'purchase-section'))

const sitemapSections = [
  ['Main pages', ['/', toolsPath, productsPath, '/about/', '/mission/', '/contact/', '/support/']],
  ['Free tools', [...freeResourcePaths, ...productOffers.filter(offer => offer.freeGuide).map(offer => funnelPath(catalog.find(item => item.id === offer.id).slug))]],
  ['Guides', [guidesPath, ...guides.map(({ slug }) => guidePath(slug))]],
  ['Checklist and Starter Kit', [leadPath, starterKitPath]],
  ...families.slice(1).map((family, index) => [
    family,
    catalog.filter(product => product.id > 6 && product.id !== 21 && product.family === index + 2).map(productPath)
  ]),
  ['Policies and disclosures', ['/legal/', ...policies.map(({slug}) => `/legal/${slug}/`)]]
]
const productPreviews = pages.filter(page =>
  page.path.startsWith('/go/') && page.path.split('/').length === 4 && page.noindex &&
  !freeResourcePaths.has(page.path) && page.path !== leadPath && page.path !== starterKitPath && page.path !== budgetingSystemPath && page.path !== roommateToolkitPath
)

add('/sitemap/', 'Site map', 'Browse Get Money Reset’s main pages, checklist, Starter Kit, individual product pages, and policies.', 'Provide a human-readable website directory.', 'Find a destination page.',
  intro('Site map', 'Every page on our site, in one place.') +
  section(`<div class="narrow prose">${sitemapSections.map(([heading, paths]) =>
    `<h2>${e(heading)}</h2><ul>${paths.map(path => linkList(pages.find(page => page.path === path))).join('')}</ul>`
  ).join('')}${productPreviews.length ? `<details><summary>More product pages</summary><ul>${productPreviews.map(linkList).join('')}</ul></details>` : ''}</div>`, 'plain'))
const notFound = {path:'/404.html', title:'Page not found', description:'Find your way back to Get Money Reset.', purpose:'Recover from an invalid address.', conversion:'Return home.', noindex:true, body:intro('Page not found', 'We couldn’t find that page. It may have moved, or there may be a typo in the address.') + section(`<div class="hero-actions">${link('Go to the homepage', '/', 'button')}${link('Browse free tools', toolsPath, 'text-link')}${link('Get customer support', '/support/', 'text-link')}</div>`, 'plain') +
  section(`<div class="narrow prose"><h2>Were you looking for one of these?</h2><ul><li>${link('Free 25-Day Checklist', leadPath)}</li><li>${link('Money guides', guidesPath)}</li><li>${link('Workbooks, spreadsheets, and courses', productsPath)}</li><li>${link('Your order and downloads', orderStatusPath)}</li></ul></div>`, 'plain')}

function linkList(page) { return `<li>${link(page.path === '/' ? 'Home' : page.title, page.path)}</li>` }

for (const page of pages) {
  if (!page.fullPage) continue
  if (pages.some(({ path, noindex }) => path === page.fullPage && !noindex)) page.canonicalPath = page.fullPage
  else page.noindex = true
}
const inSearch = page => !page.noindex && !page.canonicalPath
const searchTitle = page => `${searchListing[page.path]?.title ?? page.listing?.title ?? page.title} | Get Money Reset`
const searchDescription = page => searchListing[page.path]?.description ?? page.description

function structuredData(page) {
  const url = `${origin}${page.path}`
  const organization = { '@id': `${origin}/#organization` }
  const graph = []
  if (page.path === '/') graph.push(
    { '@type': 'WebSite', '@id': `${origin}/#website`, url: `${origin}/`, name: 'Get Money Reset', inLanguage: 'en-US', publisher: organization },
    { '@type': 'Organization', ...organization, name: 'Get Money Reset', legalName: 'Get Money Reset LLC', url: `${origin}/`, logo: `${origin}/assets/logos/compact.webp`, email, sameAs: socialLinks.map(({ href }) => href.split('?')[0]) }
  )
  if (page.crumbs) graph.push({
    '@type': 'BreadcrumbList',
    itemListElement: [['Home', '/'], ...page.crumbs, [page.title, page.path]].map(([name, path], index) => ({ '@type': 'ListItem', position: index + 1, name, item: `${origin}${path}` }))
  })
  if (page.article) graph.push({
    '@type': 'Article', headline: page.title, description: searchDescription(page), mainEntityOfPage: url, inLanguage: 'en-US', image: `${origin}/assets/social-preview.png`,
    datePublished: guidesPublished, dateModified: guidesPublished,
    author: { '@type': 'Organization', ...organization, name: 'Get Money Reset', url: `${origin}/` }, publisher: { '@type': 'Organization', ...organization, name: 'Get Money Reset' }
  })
  if (page.freeTool) graph.push({
    '@type': 'WebApplication', name: page.freeTool, url, description: searchDescription(page), applicationCategory: 'FinanceApplication', operatingSystem: 'Any',
    isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, publisher: { '@type': 'Organization', ...organization, name: 'Get Money Reset' }
  })
  if (page.productData && !page.noindex) graph.push({
    '@type': 'Product', name: page.productData.name, sku: page.productData.sku, description: searchDescription(page), image: `${origin}${page.socialImage}`,
    brand: { '@type': 'Brand', name: 'Get Money Reset' },
    offers: { '@type': 'Offer', url, price: (page.productData.cents / 100).toFixed(2), priceCurrency: 'USD', availability: 'https://schema.org/InStock' }
  })
  if (!graph.length) return ''
  return `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c')}</script>`
}

function layout(page) {
  const title = searchTitle(page)
  const description = searchDescription(page)
  const canonical = `${origin}${page.canonicalPath ?? page.path}`
  const [socialWidth, socialHeight] = page.socialImageSize ?? [1200, 630]
  const breadcrumbs = page.crumbs ? `<nav class="breadcrumbs wrap" aria-label="Breadcrumb"><ol>${[['Home', '/'], ...page.crumbs].map(([label, path]) => `<li>${link(label, path)}</li>`).join('')}<li aria-current="page">${e(page.title)}</li></ol></nav>` : ''
  const socialImage = page.socialImage ?? '/assets/social-preview.png'
  const socialImageAlt = page.socialImageAlt ?? 'Get Money Reset brand graphic'
  const nav = [['Free Tools', toolsPath], ['Guides', guidesPath], ['About','/about/'], ['Free Checklist',leadPath], ['Support','/support/']]
  const navLinks = nav.map(([label, path]) => `<a href="${path}"${page.path === path ? ' aria-current="page"' : ''}>${label}</a>`).join('')
  const isHome = page.path === '/'
  const isAbout = page.path === '/about/'
  const footerGroups = [
    ['Get started', [[leadLabel, leadPath], ['Free tools', toolsPath], ['Guides', guidesPath], ['Products', productsPath], ['About', '/about/'], ['Our mission', '/mission/'], ['Site map', '/sitemap/']]],
    ['Get help', [['Customer support', '/support/'], ['Order status', orderStatusPath], ['Download help', downloadRecoveryPath], ['Contact us', '/contact/']]],
    ['Policies', policies.map(policy => [policy.title, `/legal/${policy.slug}/`])]
  ]
  return `<!doctype html><html lang="en-US"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(title)}</title><meta name="description" content="${e(description)}">
${!indexable || page.noindex ? '<meta name="robots" content="noindex,follow">' : ''}
${page === notFound ? '' : `<link rel="canonical" href="${e(canonical)}">`}<meta property="og:site_name" content="Get Money Reset"><meta property="og:locale" content="en_US"><meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(description)}"><meta property="og:url" content="${e(canonical)}"><meta property="og:type" content="${page.article ? 'article' : 'website'}"><meta property="og:image" content="${origin}${e(socialImage)}"><meta property="og:image:width" content="${socialWidth}"><meta property="og:image:height" content="${socialHeight}"><meta property="og:image:alt" content="${e(socialImageAlt)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${e(title)}"><meta name="twitter:description" content="${e(description)}"><meta name="twitter:image" content="${origin}${e(socialImage)}"><meta name="twitter:image:alt" content="${e(socialImageAlt)}">
${structuredData(page)}
<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" type="image/png" href="/assets/logos/favicon-32.png" sizes="32x32"><link rel="apple-touch-icon" href="/assets/logos/favicon-180.png"><link rel="preload" href="/assets/inter.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/assets/tokens.css"><link rel="stylesheet" href="/assets/site.css"><script src="/assets/site.js" defer></script><script src="/assets/funnel-browser.js" type="module"></script></head>
<body${isHome ? ' class="homepage"' : isAbout ? ' class="about-page"' : ''}><a class="skip" href="#main">Skip to content</a><header class="header header-home"><div class="wrap nav-wrap"><a class="brand" href="/" aria-label="Get Money Reset home"><img src="/assets/logos/compact.webp" alt="" width="520" height="134"></a>
<nav class="nav-desktop" aria-label="Main navigation">${navLinks}</nav>
<details class="nav-mobile"><summary aria-label="Main navigation menu">${icon('menu')}</summary><nav aria-label="Main navigation">${navLinks}</nav></details>
</div></header><main id="main" tabindex="-1">${breadcrumbs}${page.body}</main>
<footer class="footer footer-home"><div class="wrap"><div class="footer-grid"><div class="footer-brand"><a class="brand" href="/" aria-label="Get Money Reset home"><img src="/assets/logos/compact.webp" alt="" width="520" height="134"></a><p>Simple money tools and guides for everyday life.</p>
<nav class="footer-socials" aria-label="Social media">${socialLinks.map(({ label, icon: name, href }) => `<a href="${e(href)}" aria-label="${e(label)}"><img src="/assets/icons/${e(name)}.svg" alt="" width="20" height="20"></a>`).join('')}</nav></div>
${footerGroups.map(([heading, links]) => `<div><h2>${e(heading)}</h2><ul>${links.map(([label,path])=>`<li>${link(label,path)}</li>`).join('')}</ul></div>`).join('')}</div>
<div class="footer-base"><small>© ${new Date().getUTCFullYear()} Get Money Reset LLC</small>${link(email, contact())}</div></div></footer>${analyticsEnabled && page !== notFound && !freeResourcePaths.has(page.path) && page.path !== starterKitDownloadPath && page.path !== budgetingSystemDownloadPath && page.path !== roommateToolkitDownloadPath && page.path !== orderStatusPath && page.path !== downloadRecoveryPath
  ? `<script type="module" src="/assets/analytics.js"${analyticsScript ? ` data-analytics-script="${e(analyticsScript)}"` : ''}></script>`
  : ''}</body></html>`
}

await rm('dist', {recursive:true, force:true})
await mkdir('dist')
await cp('assets', 'dist/assets', {recursive:true})
if (analyticsEnabled) {
  await cp(new URL(import.meta.resolve('@vercel/analytics')), 'dist/assets/vercel-analytics.mjs')
}
await cp('assets/logos/favicon.ico', 'dist/favicon.ico')
for (const page of [...pages, notFound]) {
  const output = page === notFound ? 'dist/404.html' : join('dist', page.path, 'index.html')
  if (page !== notFound) await mkdir(join('dist', page.path), {recursive:true})
  await writeFile(output, layout(page))
}
await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\nDisallow: /api/\n${indexable ? `Sitemap: ${origin}/sitemap.xml\n` : ''}`)
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.filter(page => indexable && inSearch(page)).map(page => `  <url><loc>${origin}${page.path}</loc></url>`).join('\n')}\n</urlset>\n`)
const specs = [...pages, notFound].map(page => [
  '`' + page.path + '`', searchTitle(page).replaceAll('|', '&#124;'), searchDescription(page),
  page.purpose, page.conversion, page.noindex ? 'No' : page.canonicalPath ? `Canonical: ${page.canonicalPath}` : 'Yes'
].join(' | ')).map(row => '| ' + row + ' |')
await writeFile('PAGE-SPECIFICATION.md', `# Get Money Reset page specification

The canonical host is \`${origin}\`. This inventory includes every implemented page and its intended primary conversion. Index eligibility applies after the production indexing switch is enabled. Preview pages carry \`noindex\`.

| URL | SEO title | Meta description | Page purpose | Primary conversion | Index eligible |
| --- | --- | --- | --- | --- | --- |
${specs.join('\n')}
`)
console.log(`Built ${pages.length} pages plus the 404 page.`)
