import { isCourse, workbookPages, workbookV3 } from './content/checkout-details.mjs'
import { catalogOnSale, catalogProducts, incompleteCatalogProducts } from './server/catalog-checkout.mjs'
import { productDetails } from './content/product-details.mjs'
import { freeToolOffers, offerMap } from './content/offer-map.mjs'
import { productOffers } from './content/product-offers.mjs'
import { productClosing, productDesign } from './content/product-designs.mjs'
import { checklistPage } from './content/checklist-page.mjs'
import { salesPages } from './content/sales-pages.mjs'
import { billCalendar, resources } from './content/resource-pages.mjs'
import { searchListing, toolGuides } from './content/seo.mjs'
import { calculators, guides, guidePath, guidesPath, guidesPublished } from './content/guides.mjs'
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { email, metaPixelId, policies, privacyChoicesPath, socialLinks } from './content/site.mjs'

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
const wave = '<div class="hero-wave" aria-hidden="true"><svg viewBox="0 0 1600 100" preserveAspectRatio="none"><path d="M0 50Q250 120 550 55T1150 58T1600 5L1600 100H0Z" fill="#D4E7FB"/><path d="M0 85Q320 32 700 90T1300 60T1600 42L1600 100H0Z" fill="#A5CFF4" opacity=".8"/></svg></div>'
const section = (body, style = '') => `<section class="section ${style}"><div class="wrap">${body}</div>${style.includes('sales-intro') ? wave : ''}</section>`
const intro = (title, description, eyebrow = '', actions = '') => section(`<div class="narrow">${eyebrow ? `<p class="eyebrow">${e(eyebrow)}</p>` : ''}<h1>${e(title)}</h1><p class="lede">${e(description)}</p>${actions ? `<div class="hero-actions">${actions}</div>` : ''}</div>`, 'intro')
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
// Visitors can sign up where they are instead of opening the checklist page first. Use it once per page.
const freeChecklist = (heading, text, style = 'purchase-section') => section(`<div class="pp-free"><div><h2>${heading}</h2><p>${text}</p></div>${signupEnabled ? `<div class="cl-signup">${signup()}</div>` : `<div>${link('Get the free checklist', leadPath, 'button')}</div>`}</div>`, style)
const accordion = questions => `<div class="faq">${questions.map(([question, answer, action = '']) => `<details><summary>${e(question)}${icon('chevron-down')}</summary><p>${answer}</p>${action}</details>`).join('')}</div>`
const homeHero = section(`<div class="editorial-hero">
  <div class="editorial-hero-copy">
  <p class="eyebrow">For the math that never stops</p>
  <h1>Make your money last until payday.</h1>
  <p class="lede">Free budgeting tools and simple money guides that show you which bills are due, where your money went, and what you can change this week.</p>
  ${signupEnabled ? `<div class="cl-signup"><h2>Get the free 25-Day Checklist</h2><p>One small money task a day, in a PDF we email you.</p>${signup()}</div>
  <p class="hero-offer">Don’t want to sign up? ${link('Try a free tool', '#free-tools')}.</p>` : `<div class="hero-actions">${link('Get the free 25-Day Checklist', leadPath, 'button')}${link('Try a free tool', '#free-tools', 'text-link')}</div>`}</div>
  <figure class="product-spread" aria-label="Get Money Reset digital products and sample spreadsheet views">
    <img class="spread-checklist" src="/assets/covers/25-day-checklist.webp" width="480" height="600" alt="25-Day Checklist cover">
    ${coverImage('30-day-spending-reduction-challenge', { alt: '30-Day Spending Reduction Challenge cover', style: 'spread-course', sizes: '(max-width: 900px) 23vw, 165px' })}
    ${coverImage('03-meal-system', { alt: 'Meal System cover', style: 'spread-meal', sizes: '(max-width: 900px) 23vw, 165px' })}
    ${coverImage('bill-calendar-and-payment-organizer', { alt: 'Bill Calendar & Payment Organizer cover', style: 'spread-roommate', sizes: '(max-width: 900px) 23vw, 165px' })}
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
    <div class="hero-actions">${link('Get the free checklist', leadPath, 'button')}${link('Try a free tool', toolsPath, 'text-link')}</div>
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

add('/mission/', 'Our mission', 'Get Money Reset helps more people build practical money skills through plain-language education and useful tools.', 'Explain the educational mission and teaching standards.', 'Visit the checklist signup page.', intro('Our mission', 'We want everyone to feel able to handle their own money. That means teaching it in plain English, in small steps you can use on an ordinary Tuesday.', '', `${link('Get the free checklist', leadPath, 'button')}${link('Try a free tool', toolsPath, 'text-link')}`) + section(`<div class="section-head"><h2>How we do it</h2></div>${grid([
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

const kitPrice = usd(starterKit.cents)
const budgetingPrice = budgetingSystemPrice()
const budgetingOfferEnabled = Boolean(checkoutEnabled && budgetingPrice &&
  process.env.BUDGETING_SYSTEM_WORKBOOK_BLOB_PATH?.trim() &&
  process.env.BUDGETING_SYSTEM_SPREADSHEET_BLOB_PATH?.trim())
const roommatePrice = roommateToolkitPrice()
const roommateOfferEnabled = Boolean(budgetingOfferEnabled && roommatePrice && process.env.ROOMMATE_TOOLKIT_BLOB_PATH?.trim())


// Sales page parts. Guarantee wording follows Part II of the refund policy: 14 days, even after downloading.
const refundPath = '/legal/refunds/'
const spreadsheetOnSale = Boolean(checkoutEnabled && spreadsheetConfigured)
const prices = {
  ...(checkoutEnabled ? { 6: starterKit.cents } : {}),
  ...(spreadsheetOnSale ? { 7: spreadsheet.cents } : {}),
  ...(budgetingOfferEnabled ? { 8: budgetingPrice } : {}),
  ...(roommateOfferEnabled ? { 24: roommatePrice } : {}),
  ...Object.fromEntries(catalogOnSale.map(item => [item.id, item.cents]))
}
const productById = id => catalog.find(item => item.id === id)
const productCover = (id, options = {}) => coverImage(covers[id] ?? productById(id).slug, options)
const heroCover = (id, attributes = 'fetchpriority="high"') => `<figure class="sales-cover sales-cover-${productById(id).family}">${productCover(id, { alt: `${productById(id).title} cover`, sizes: '(max-width: 760px) 200px, 300px', attributes })}</figure>`
const statusOf = id => id === 21 ? 'Free guide' : prices[id] ? 'Available now' : 'Not for sale yet'
// Lists and suggestions only show products people can get now. The rest keep their pages and come back when they have a price.
const isAvailable = id => id === 21 || Boolean(prices[id])
const statusPill = id => `<span class="status-pill${id === 21 || prices[id] ? ' is-live' : ''}">${statusOf(id)}</span>`
const checkList = items => `<ul class="check-list">${items.map(item => `<li>${icon('check-circle')}<span>${item}</span></li>`).join('')}</ul>`
const assurances = section(`<ul class="assurance">${[
  ['shield', '14-day money-back guarantee', 'You can ask for a refund even after you’ve downloaded it.'],
  ['download', 'Download it right away', 'Your files open in your browser once you’ve paid.'],
  ['wallet', 'Pay once', 'There’s no subscription and nothing to cancel.'],
  ['lock', 'Secure checkout', 'You pay on Stripe. We never see your card number.']
].map(([glyph, title, text]) => `<li>${icon(glyph)}<div><strong>${title}</strong><span>${text}</span></div></li>`).join('')}</ul>`, 'assurance-section')
const guarantee = section(`<div class="guarantee">${icon('shield')}<div><h2>Try it for 14 days</h2>
  <p>If it’s not for you, email us within 14 days of buying it and we’ll refund what you paid. You don’t have to finish it first, and there’s no fee.</p>
  <p>${link('Read the refund policy', refundPath, 'text-link')}</p></div></div>`, 'guarantee-section')
const stepCards = steps => `<ol class="step-cards">${steps.map(([title, text]) => `<li><h3>${title}</h3>${text ? `<p>${text}</p>` : ''}</li>`).join('')}</ol>`
const orderPolicies = `<div class="purchase-links">${link('Refund policy', refundPath)}${link('Digital delivery', '/legal/digital-delivery/')}${link('Get order help', '/support/')}</div>`
// Turn this on once the Stripe webhook and Resend are working. See operations/EMAIL-SETUP.md.
const orderEmailsOn = process.env.ENABLE_ORDER_EMAILS === 'true'
const emailedToo = orderEmailsOn ? ' We’ll email you a download link too.' : ''
const optIn = orderEmailsOn && signupEnabled ? `<div class="opt-in"><label><input type="checkbox" name="marketing_opt_in" value="yes"><span>Email me money tips and offers too. I can unsubscribe at any time.</span></label>${link('Privacy policy', '/legal/privacy/')}</div>` : ''
const orderPromise = `<ul class="order-promise"><li>${icon('shield')}14-day money-back guarantee</li><li>${icon('lock')}Secure payment with Stripe</li></ul>`
const orderItem = (id, format, price) => `<div class="order-item">${productCover(id, { sizes: '64px' })}<div><strong>${e(productById(id).title)}</strong><span class="kit-format">${e(format)}</span></div><span class="kit-amount">${price}</span></div>`
// With early set, the bar also shows before the visitor has scrolled down to the order form, and its button goes straight to checkout.
const buyBar = (label, price, target, action = 'See my order', early = false, extra = '') => `<div class="buy-bar" data-buy-bar="${target}"${early ? ' data-early' : ''} hidden><p><strong>${e(label)}</strong><span${target === 'starter-kit-order' ? ' data-order-total' : ''}>${price}</span>${extra}</p>${early ? `<button class="button" type="submit" form="${target}">${action}</button>` : link(action, `#${target}`, 'button')}</div>`

const suggestionCard = ([label, id]) => `<li class="suggestion">${productCover(id, { sizes: '88px', attributes: 'loading="lazy"' })}<div><p class="eyebrow">${label}</p>
  <h3>${link(productById(id).title, productPath(productById(id)))}</h3><p>${e(productById(id).summary)}</p><p class="suggestion-status">${usd(prices[id])}</p></div></li>`
const suggestions = id => {
  const { alongside, next, later } = offerMap[id] ?? {}
  const items = [['Good next step', next], ['Works well with it', alongside], ['For later', later],
    ...[8, 9, 12, 6].map(item => ['Also available', item])]
    .filter(([, item], index, all) => prices[item] && item !== id && all.findIndex(([, other]) => other === item) === index).slice(0, 3)
  if (!items.length) return ''
  return section(`<div class="section-head"><h2>What goes well with this</h2><p>These are all optional. You don’t need them to use this one.</p></div><ul class="suggestions">${items.map(suggestionCard).join('')}</ul>`, 'purchase-section purchase-soft')
}
const familyGuides = { 2: ['budget-until-payday', 'budget-with-irregular-income'], 3: ['sinking-funds', 'start-an-emergency-fund'], 4: ['debt-snowball-vs-avalanche', 'what-to-do-when-you-cant-pay-a-bill'], 5: ['split-bills-with-roommates', 'cost-of-moving-into-an-apartment'], 6: ['budget-until-payday', 'set-a-grocery-budget'], 7: ['start-an-emergency-fund', 'sinking-funds'], 8: ['budget-until-payday', 'start-an-emergency-fund'], 9: ['budget-with-irregular-income', 'debt-snowball-vs-avalanche'] }
const detailSection = ({ id }) => {
  const details = productDetails[id]
  if (salesPages[id]) return section(`<div class="editorial-split"><div><h2>Common questions</h2><p class="lede">Can’t find your answer? ${link('Ask our team', '/support/')}.</p></div>${accordion([...details.faqs.map(([question, answer]) => [question, e(answer)]), ...(prices[id] && workbookOffers[id] ? workbookQuestions : [])])}</div>`, 'purchase-section')
  return section(`<div class="editorial-split"><div><h2>Who it’s for</h2><p class="lede">${e(details.who)}</p></div><div><h2>Common questions</h2>${accordion(details.faqs.map(([question, answer]) => [question, e(answer)]))}</div></div>`, 'purchase-section')
}
const freeStart = (product, { toolLabel, toolSlug, toolPath: path = funnelPath(toolSlug) }) => section(`<div class="free-start"><div><h2>${prices[product.id] ? 'Want to try something free first?' : 'Start for free today'}</h2>
  <p>${prices[product.id] ? 'Our tools and guides are free, and you don’t need an account.' : 'This one isn’t for sale yet. Our tools and guides are free, and you can use them right now without an account.'}</p>${link(toolLabel, path, 'button')}</div>
  <div class="prose"><h3>Free guides on this topic</h3><ul>${familyGuides[product.family].map(slug => `<li>${link(guides.find(guide => guide.slug === slug).title, guidePath(slug))}</li>`).join('')}</ul></div></div>`, 'purchase-section')
// Longer sales sections, written in content/sales-pages.mjs. Copy there can link to a product with [label](@slug).
const salesText = text => e(text).replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, target) => {
  const product = target.startsWith('@') && catalog.find(item => item.slug === target.slice(1))
  if (target.startsWith('@') && !product) throw new Error(`Unknown product link in sales-pages.mjs: ${target}`)
  return `<a href="${product ? productPath(product) : target}">${label}</a>`
})
const problemGrid = (heading, problems, turn) => section(`<div class="section-head"><h2>${heading}</h2></div><div class="home-format-grid">
    ${problems.map(([symbol, title, text]) => `<article>${icon(symbol)}<h3>${e(title)}</h3><p>${e(text)}</p></article>`).join('')}
  </div><p class="sales-turn">${e(turn)}</p>`, 'purchase-section')
const problemSection = id => problemGrid('Does this sound familiar?', salesPages[id].problems, salesPages[id].turn)
const wideWorkbookPages = new Set(['income-page-scenarios', 'subs-page-renewals', 'subs-page-savings', 'challenge-page-tracker']);
const pageHeight = name => wideWorkbookPages.has(name) ? 537 : name.startsWith('challenge-') ? 806 : 1074;
const pageGallery = pages => `<ul class="page-gallery">${pages.map(([name, title, text]) => `<li><img src="/assets/covers/${name}.webp" width="760" height="${pageHeight(name)}" loading="lazy" alt="Workbook page: ${e(title)}"><h3>${e(title)}</h3><p>${e(text)}</p></li>`).join('')}</ul>`
const insideSection = id => {
  const { pages, inside } = salesPages[id]
  return pages ? section(`<div class="section-head"><h2 id="inside" tabindex="-1">See inside the workbook</h2><p>These are real pages, filled in with sample details.</p></div>${pageGallery(pages)}
    <div class="lesson-list"><h3>What’s included</h3>${checkList(inside.map(e))}</div>`, 'purchase-section') : ''
}
const fitGrid = (fit, other) => `<div class="fit"><div><h3>It’s a good fit if…</h3>${checkList(fit.map(salesText))}</div>
    <div class="fit-other"><h3>Try something else if…</h3><ul>${other.map(item => `<li>${salesText(item)}</li>`).join('')}</ul></div></div>`
const fitSection = (id, style = '') => section(`<div class="section-head"><h2>Who it’s for</h2><p>${e(productDetails[id].who)}</p></div>${fitGrid(salesPages[id].fit, salesPages[id].other)}`, `purchase-section ${style}`)
const orderBand = id => prices[id] && id !== 7 && id !== 24 ? (isCourse(productById(id)) ? '' : guarantee) + section(`<div class="band"><div><h2>Ready to get started?</h2><p>${usd(prices[id])} USD, paid once.</p></div>${link('Go to the order form', '#order', 'button')}</div>`, 'editorial-values') : ''
const salesHero = (product, { headline, lede, actions, format = product.format }) => section(`<div class="sales-hero">
    <div class="sales-copy">
      <p class="sales-name">${headline === product.title ? '' : `<span>${e(product.title)}</span>`}${prices[product.id] ? '' : statusPill(product.id)}</p>
      <h1>${e(headline)}</h1>
      <p class="lede">${e(lede)}</p>
      <p class="offer-format">${e(format)}</p>
      ${actions}
    </div>
    ${salesPages[product.id]?.pages ? `<figure class="page-stack">${productCover(product.id, { alt: `${product.title} cover`, sizes: '260px', attributes: 'fetchpriority="high"' })}<img src="/assets/covers/${salesPages[product.id].pages[1][0]}.webp" width="760" height="${pageHeight(salesPages[product.id].pages[1][0])}" alt="A page from the workbook, filled in with sample details."></figure>` : heroCover(product.id)}
  </div>`, 'purchase-section purchase-intro sales-intro')
const exampleActions = (tool, target = '#product-example', label = 'See how it works') => `<div class="hero-actions">${link(label, target, 'button')}${link(tool.toolLabel, funnelPath(tool.toolSlug), 'button secondary')}</div>`
// The five workbook pages have their own designs. They end with the same fit advice, questions, guarantee, and suggestions as other sales pages.
// Most people aren't ready to buy on their first visit, so the workbook pages also offer the free checklist by email.
const freeOffer = id => prices[id] ? freeChecklist('Not ready to buy?', 'Start with our free 25-Day Checklist. It gives you one small money task a day, and the PDF comes by email.') : ''
// Ads send people who don't know us yet to these two pages, so the free checklist sits right under the price.
const adPages = [11, 13]
const freeCard = id => prices[id] && signupEnabled ? `<div class="cl-signup pp-free-card"><h2>Not ready to buy? Start free.</h2><p>Get our 25-Day Checklist by email. It’s one small money task a day.</p>${signup()}</div>` : ''
const freeJump = id => adPages.includes(id) && signupEnabled ? `<a class="free-jump" href="#signup">Or start with the free checklist</a>` : ''
const designUi = { freeOffer, freeCard, e, link, section, statusPill, productCover, checkList, pageHeight, price: id => prices[id] ? usd(prices[id]) : '' }
const workbookQuestions = [
  ['Do I need Excel or a computer?', 'No. You can print the workbook and fill it in by hand. The spreadsheet is optional, and you’ll need a program that opens Excel files to use it.'],
  ['Does it work with Social Security or a pension?', 'Yes. Use whatever money you have coming in, including Social Security, a pension, or a paycheck.'],
  ['How do I get it after I pay?', `Your files open on your order page, and we email you a download link too. If you get stuck, ${link('send us a message', '/support/')} and we’ll help.`]
]
// The workbook pages keep the price in view on phones, and mention the guarantee in the closing band instead of in a section of its own.
const workbookOffers = {
  9: { name: 'Bill Calendar', button: 'Get the bill calendar', lede: 'Put every due date, amount, and payment on one list, so you can see what’s paid and what’s next.' },
  10: { name: 'Irregular Income Toolkit', button: 'Get the income toolkit', lede: 'For freelance, gig, tip, and hourly pay. Cover your bills first, and plan for the months when less comes in.' },
  11: { name: 'Subscription Audit Kit', button: 'Get the audit kit', lede: 'List every charge in one place, see what each one costs a year, and check renewal dates before you pay again.' },
  13: { name: '30-Day Challenge', button: 'Get the challenge', lede: 'You get one short activity a day. Most take 5 to 10 minutes, and you can skip any that don’t fit.' },
  12: { name: 'Meal System', button: 'Get the meal system', lede: 'Start with the food you already have, plan meals that share ingredients, and buy only what’s missing.' }
}
const designedPage = (id, copy, tool) => productDesign(designUi, productById(id), { ...copy, lede: (prices[id] && workbookOffers[id]?.lede) || copy.lede }) + fitSection(id, 'purchase-soft') + detailSection(productById(id)) + (prices[id] && !workbookOffers[id] ? guarantee : '') + productClosing(designUi, id, Boolean(workbookOffers[id])) + suggestions(id) + freeStart(productById(id), tool) +
  (prices[id] && workbookOffers[id] ? buyBar(...(freeJump(id) ? [`${usd(prices[id])}, paid once`, ''] : [workbookOffers[id].name, `${usd(prices[id])}, paid once`]), 'order', 'Check out', true, freeJump(id) && '<a href="#signup">or get the free checklist</a>') : '')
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
const toolOffer = key => {
  if (!checkoutEnabled) return ''
  const id = prices[freeToolOffers[key]] ? freeToolOffers[key] : 6
  const { title, summary } = productById(id)
  return section(`<div class="tool-offer">${productCover(id, { sizes: '120px', attributes: 'loading="lazy"' })}<div><p class="eyebrow">When you’re ready for more</p><h2>${e(title)}</h2>
    <p>${e(summary)} ${usd(prices[id])}, with a 14-day money-back guarantee.</p>${link('See what’s inside', productPath(productById(id)), 'button secondary')}</div></div>`, 'purchase-section')
}
function addTool({ key, tool, hint, fields, headline, description, prompt, example }) {
  const title = toolTitle(key)
  const isChecklist = tool === 'grocery'
  const guide = toolGuides[key]
  const article = guides.find(item => item.slug === guide.guide)
  const controls = fields.map(([label, kind]) => isChecklist
    ? `<label class="resource-check"><input type="checkbox"> ${e(label)}</label>`
    : `<label class="resource-field">${e(label)}${{ answer: answerSelect, count: countInput, percent: percentInput }[kind] ?? moneyInput}</label>`).join('')
  add(toolPath(key), title, description, 'Provide a free self-guided activity.', 'Complete the activity.',
    section(`<div class="resource-layout tool-hero"><div class="purchase-heading"><p class="eyebrow">${e(title)} · Free tool</p><h1>${e(headline)}</h1><p class="lede">${e(description)}</p></div>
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
    toolOffer(key) +
    section(`<h2>Try another free tool</h2>${toolCards(guide.related)}`, 'purchase-section purchase-soft tool-related') +
    freeChecklist('Keep going with the free checklist', 'Get 25 small spending tasks, one for each day, in a PDF we email you. We don’t send the numbers you typed above.', 'editorial-values') +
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
  intro('Simple money guides for everyday life', 'Learn how to get to payday, save for a bill, pay off debt, and more. Each guide has simple steps and an example you can follow.', '', `${link('Try a free tool', toolsPath, 'button')}${link('Get the free checklist', leadPath, 'text-link')}`) +
  section(`<h2>Pick a guide</h2>${guideCards(guides)}`, 'plain') +
  section(`<div class="band"><div><h2>Want to try it with your own numbers?</h2><p>Our free tools do the math for you. No account needed.</p></div>${link('Browse free tools', toolsPath, 'button secondary')}</div>`, 'editorial-values'))
for (const guide of guides) {
  add(guidePath(guide.slug), guide.title, guide.description, 'Teach one practical money task.', 'Use a related free tool or request the checklist.',
    section(`<div class="narrow"><p class="eyebrow">${e(guide.topic)}</p><h1>${e(guide.title)}</h1><p class="lede">${richText(guide.intro)}</p>
      <div class="hero-actions">${link(toolGuides[guide.tools[0]].action, toolPath(guide.tools[0]), 'button')}${link('Get the free checklist', signupEnabled ? '#signup' : leadPath, 'text-link')}</div><p class="guide-meta">By Get Money Reset · <time datetime="${guidesPublished}">${guideDate}</time></p></div>`, 'intro guide-intro') +
    section(`<div class="guide-layout"><article class="prose guide-body">${guide.sections.map(({ title, p, ul, ol, table, after }) =>
      `<h2 id="${guideId(title)}">${e(title)}</h2>${paragraphs(p)}${list('ul', ul)}${list('ol', ol)}${guideTable(table)}${paragraphs(after)}`).join('')}
      <p class="article-foot">This guide is general financial education. ${link('Read our educational disclaimer', '/legal/educational-disclaimer/')}.</p></article>
      <aside class="guide-aside"><nav class="privacy-contents" aria-label="Guide contents"><h2>In this guide</h2><ul>${guide.sections.map(({ title }) => `<li>${link(title, `#${guideId(title)}`)}</li>`).join('')}</ul></nav>
      <div class="purchase-aside"><h2>Free 25-Day Checklist</h2><p>One small spending task a day, in a PDF sent by email.</p>${signupEnabled ? signup() : link('Get the checklist', leadPath, 'button')}</div></aside></div>`, 'plain') +
    section(`<h2>Free tools for this</h2>${toolCards(guide.tools)}`, 'purchase-section purchase-soft tool-related') +
    section(`<h2>Keep reading</h2>${guideCards([1, 2, 3].map(step => guides[(guides.indexOf(guide) + step) % guides.length]))}`, 'plain'),
    { crumbs: [['Guides', guidesPath]], article: guide, listing: { title: guide.searchTitle } })
}

if (incompleteCatalogProducts.length) {
  throw new Error('Add both a price (at least 50 cents) and the files in catalog-launch.json, or clear the row, for these IDs: ' + incompleteCatalogProducts.map(item => item.id).join(', '))
}

const catalogPurchase = id => {
  const item = catalogOnSale.find(entry => entry.id === id)
  if (!item) return ''
  const price = new Intl.NumberFormat('en-US', {style:'currency', currency: item.currency}).format(item.cents / 100)
  return `<form class="purchase-panel kit-checkout" id="order" tabindex="-1" action="/api/starter-kit-checkout" method="post" data-product="${e(item.name)}" data-price="${item.cents / 100}">
    <input type="hidden" name="offer" value="${e(item.sku)}">
    <div class="kit-price-row"><strong>One-time price</strong><span class="kit-amount">${e(price)} USD</span></div>
    <button type="submit" class="button">${workbookOffers[id]?.button ?? 'Go to secure checkout'} · ${e(price)}</button>
    ${freeJump(id)}
    ${workbookOffers[id] ? orderPromise : ''}
    <p class="kit-delivery">After you pay, your files open on your order page in this browser.${emailedToo}</p>
    ${optIn}
    ${isCourse(item) || workbookOffers[id] ? '' : orderPromise}
    <div class="purchase-links">${link('Refund policy', refundPath)}${link('Digital delivery', '/legal/digital-delivery/')}${link('Get order help', orderStatusPath)}</div>
  </form>`
}

const billProduct = catalog.find(item => item.id === billCalendar.id)
const paydayTool = { toolLabel: 'Try the free payday planner', toolSlug: 'next-payday-survival-planner' }
add(funnelPath(billProduct.slug), billProduct.title, billCalendar.description, 'Preview the bill organization method.', 'Try the free payday planner.',
  designedPage(billProduct.id, { headline: billCalendar.headline, lede: billCalendar.description, actions: catalogPurchase(billCalendar.id) || exampleActions(paydayTool) }, paydayTool), {noindex:true})

for (const offer of productOffers) {
  const product = productById(offer.id)
  const purchase = catalogPurchase(offer.id)
  const example = `<section class="purchase-panel offer-example">
        ${offer.freeGuide ? `<h2 id="product-example" tabindex="-1">${e(offer.exampleTitle)}</h2>` : `<h3>${e(offer.exampleTitle.replace(/^Example: (.)/, (_, first) => first.toUpperCase()))}</h3>`}
        <dl class="offer-sample">${offer.example.map(([label, value]) => `<div><dt>${e(label)}</dt><dd>${e(value)}</dd></div>`).join('')}</dl>
        ${offer.freeGuide ? `<p>${e(offer.takeaway)}</p>` : ''}
      </section>`
  const body = offer.freeGuide
    ? section(`<div class="purchase-hero offer-preview">
      <div class="purchase-copy">
        <p class="eyebrow">${e(product.title)}</p>
        <h1>${e(offer.headline)}</h1>
        <p class="lede">${e(offer.description)}</p>
        <p class="offer-format">Free guide</p>
        ${link('See an example', '#product-example', 'button secondary')}
      </div>
      ${example}
    </div>`, 'purchase-section purchase-intro') +
    section(`<div class="section-head"><h2>Three steps for the call</h2><p>Have your statement and something to write with nearby.</p></div>${stepCards(offer.activities.map(activity => [e(activity)]))}`, 'purchase-section') +
    section(`<div class="band"><div><h2>Start with a free tool</h2><p>See what you have left for bills and essentials before payday.</p></div>${link(offer.toolLabel, funnelPath(offer.toolSlug), 'button secondary')}</div>`, 'editorial-values')
    : [10, 11, 13].includes(product.id) ? designedPage(product.id, { headline: offer.headline, lede: offer.description, actions: purchase || exampleActions(offer) }, offer)
    : salesHero(product, { headline: offer.headline, lede: offer.description, actions: purchase || exampleActions(offer) }) + problemSection(product.id) +
    section(`<div class="purchase-preview"><div><p class="eyebrow">Example</p><h2 id="product-example" tabindex="-1">See how it works</h2><p class="lede">${e(offer.takeaway)}</p></div>${example}</div>`, 'purchase-section') +
    section(`<div class="section-head"><h2>What it helps you do</h2></div>${stepCards(offer.activities.map(activity => [e(activity)]))}`, 'purchase-section purchase-soft') +
    insideSection(product.id) + fitSection(product.id, salesPages[product.id].pages ? 'purchase-soft' : '') + detailSection(product) + orderBand(product.id) + suggestions(product.id) + freeStart(product, offer)
  add(funnelPath(product.slug), product.title, offer.description, offer.freeGuide ? 'Provide free preparation guidance.' : 'Preview a planned paid product.', 'Review the example or use a related free tool.', body,
    {noindex:!offer.freeGuide, ...(offer.freeGuide ? {crumbs: [['Free tools', toolsPath]]} : {})})
}

const mealTool = { toolLabel: 'Try the free grocery planner', toolSlug: 'grocery-savings-quickstart' }
add(mealSystemPath, 'The Money Reset Meal System', 'A meal planning workbook for eating well on a budget. Use what’s already in your kitchen, plan a few easy meals, and buy only what you need.', 'Show how the Meal System works and what is included.', 'Preview the workbook and get the free spending checklist.',
  designedPage(12, { headline: 'Plan meals that fit your week and your budget.', lede: 'Start with the food you already have, choose a few meals that share ingredients, and buy only what’s missing. It’s a planning system for the way you eat, so there are no set recipes to follow.', actions: catalogPurchase(12) || exampleActions(mealTool, '#meal-system-preview', 'See how it works') }, mealTool), {noindex:true})

add(leadPath, 'Free 25-Day Spending Checklist', 'Review bills and everyday spending one task at a time with the free Get Money Reset 25-Day Checklist. Get the PDF by email.', 'Collect email requests for the free 25-Day Checklist.', 'Confirm the email address and receive the checklist.',
  checklistPage(designUi, { signup: signup(),
    questions: accordion([
      ['Is it really free?', 'Yes. You’ll also get occasional emails with money tips and offers, and you can unsubscribe at any time.'],
      ['Do I need to finish in 25 days?', 'No. Go at your own pace, skip what doesn’t fit, and pick up where you left off.'],
      ['What if I can’t find the PDF email?', `Look for an email asking you to confirm your address, and check your spam and promotions folders. If it’s still missing, ${link('contact customer support', '/support/')}.`]
    ]),
    kit: `<div class="tool-offer">${productCover(6, { sizes: '120px', attributes: 'loading="lazy"' })}<div><p class="eyebrow">Want to go further?</p><h2>Frugal Living Starter Kit</h2>
    <p>A 25-page workbook for going through all of your spending and making a plan you can use every month.${checkoutEnabled ? ` ${usd(starterKit.cents)}, with a 14-day money-back guarantee.` : ''}</p>${link('See what’s inside', starterKitPath, 'button secondary')}</div></div>` }) +
  buyBar('25-Day Checklist', 'Free PDF by email', 'signup', 'Get it free'))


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

console.info(`Starter Kit checkout: ${checkoutEnabled ? 'enabled' : 'disabled'}; spreadsheet add-on: ${checkoutEnabled && spreadsheetConfigured ? 'enabled' : 'disabled'}`)
const spreadsheetOffer = spreadsheetOnSale ? `
  <label class="checkout-bump">
    <input type="checkbox" name="order_bump" value="${spreadsheet.sku}">
    <span><span class="bump-head"><strong>Add the spreadsheet</strong><span class="kit-amount">+${usd(spreadsheet.cents)}</span></span>
    <strong class="checkout-bump-name">Advanced Budgeting &amp; Savings Spreadsheet</strong>
    <small>An Excel file (.xlsx) for tracking your spending, bills, savings, and debt. Optional.</small></span>
  </label>` : ''
const trackerSheet = (name, height, width, title, text, alt, wide = true) => `<article${wide ? ' class="is-wide"' : ''}><div><h3>${title}</h3><p>${text}</p></div><div class="sheet-scroll" tabindex="0" role="group" aria-label="${e(alt)}"><img src="/assets/covers/tracker-sheet-${name}.webp" width="${width}" height="${height}" loading="lazy" alt="${e(alt)}"></div></article>`
const trackerPreviews = `<div class="sheet-features">
    ${trackerSheet('plan', 768, 1238, 'See which categories went over', 'Your plan and your spending sit side by side, with a note for each one. Here, groceries ran $34 over while everything else stayed on plan or under.', 'Plan vs Actual sheet with planned and actual amounts for each category.', false)}
    ${trackerSheet('bills', 462, 1449, 'Know which bills are next', 'Each bill shows whether it’s paid, coming up, or missing an amount, so you know what to do about it.', 'Bill Tracker sheet with due dates, amounts, and the next step for each bill.')}
    ${trackerSheet('goals', 216, 1227, 'Turn a goal into a monthly amount', 'Enter the goal, the date, and what you’ve saved so far. The sheet works out what to set aside each month.', 'Savings Goals sheet with targets, progress, and the monthly amount needed.')}
  </div>`
const kitCheckout = `<form id="starter-kit-order" tabindex="-1" class="kit-checkout purchase-panel order-card" action="/api/starter-kit-checkout" method="post" data-product="${e(starterKit.name)}" data-price="${starterKit.cents / 100}">
  <h2>Your order</h2>
  ${orderItem(6, '25-page fillable or printable PDF', kitPrice)}
  ${spreadsheetOffer}
  <div class="kit-price-row kit-total"><span>Total, paid once</span><output id="kit-total" aria-live="polite" data-base="${kitPrice}" data-with-bump="${usd(starterKit.cents + spreadsheet.cents)}">${kitPrice} USD</output></div>
  <button type="submit" class="button" ${checkoutEnabled ? '' : 'disabled'}>Go to secure checkout</button>
  <p class="kit-delivery">Your download opens in this browser as soon as your payment goes through.${emailedToo}</p>
  ${optIn}
  ${orderPromise}
  ${orderPolicies}
</form>`
const choiceCard = ({ id, title, price, best, points, href, label, featured }) => `<article class="choice${featured ? ' is-featured' : ''}">
  ${id === 1 ? '<img src="/assets/covers/25-day-checklist.webp" width="480" height="600" loading="lazy" alt="">' : productCover(id, { sizes: '110px', attributes: 'loading="lazy"' })}
  <h3>${title}</h3><p class="choice-price">${price}</p><p>${best}</p>${checkList(points)}${link(label, href, featured ? 'button' : 'button secondary')}</article>`
const productChoices = onKitPage => `<div class="choices">${[
  { id: 1, title: '25-Day Checklist', price: 'Free', best: 'Best if you want one small task a day.', points: ['15-page PDF', '25 short tasks', 'Sent to you by email'], href: leadPath, label: 'Get the free checklist' },
  { id: 6, title: 'Frugal Living Starter Kit', price: checkoutEnabled ? kitPrice : 'Digital PDF', best: 'Best if you want to spend less and see what each change saves.', points: ['25-page workbook', 'Spending plan and savings tracker', 'Type in it or print it'], href: onKitPage ? '#starter-kit-order' : starterKitPath, label: onKitPage ? 'Get the Starter Kit' : 'See the Starter Kit', featured: true },
  { id: 8, title: 'Complete Personal Budgeting System', price: budgetingOfferEnabled ? usd(budgetingPrice) : statusOf(8), best: 'Best if you want a full monthly budget for the next six months.', points: [`${workbookPages}-page workbook`, 'Six-month Excel spreadsheet to do the math', 'Works on its own'], href: productPath(productById(8)), label: 'See the budgeting system' }
].map(choiceCard).join('')}</div>`
const howBuyingWorks = steps => section(`<div class="section-head"><h2>How it works</h2></div>${stepCards(steps)}`, 'purchase-section purchase-soft')

add(starterKitPath, 'Frugal Living Starter Kit', 'A 25-page fillable or printable spending workbook. Review everyday expenses, build a flexible plan, and keep a reusable record for $7.95.', 'Sell the Frugal Living Starter Kit.', 'Complete Stripe Checkout.',
  section(`<div class="order-hero budget-hero">
    <div class="order-copy"><p class="sales-name"><span>Frugal Living Starter Kit</span></p><h1>Spend less without making life harder.</h1>
    <p class="lede">This frugal living workbook helps you find spending you can cut and keep the things that matter to you. Try one change at a time and see what it saves you.</p>
    ${checkList(['See where your money goes each month', 'Make a plan for food, bills, and shopping that can change with your week', 'Keep a record of what each change saves'])}
    <p class="purchase-preview-link">${link('See what’s included', '#what-you-get', 'text-link')}</p></div>
    <figure class="page-stack">${coverImage(covers[6], { alt: 'Get Money Reset Frugal Living Starter Kit cover', sizes: '260px', attributes: 'fetchpriority="high"' })}<img src="/assets/covers/kit-page-map.webp" width="760" height="1074" alt="The spending map page, filled in with sample numbers."></figure>
    <div class="order-side">${kitCheckout}
    ${checkoutEnabled ? '' : '<p class="hero-offer">Checkout is disabled in this preview.</p>'}</div>
  </div>`, 'purchase-section purchase-intro sales-intro') +
  assurances +
  problemGrid('Does this sound like you?', [
    ['wallet', 'You’re careful, and it’s still gone', 'You don’t buy anything fancy. But there’s nothing left by the end of the month, and you can’t say why.'],
    ['clipboard', 'The advice doesn’t fit your life', 'Skip the coffee. Cook everything from scratch. That’s hard to do after a ten-hour shift.'],
    ['calendar', 'You cut back, then it creeps up again', 'You’re strict for a week. Then you get tired of saying no to everything and go back to normal.']
  ], 'You don’t need to give up everything. Find one cost that isn’t worth it to you, try a change, and check whether it saved you money.') +
  section(`<div class="section-head"><h2>Three steps, one change at a time</h2><p>You don’t have to finish every page. If you only have 10 minutes, start with three things you bought this week.</p></div><ol class="routine">
    <li><p class="routine-time">Look</p><h3>See where it goes</h3><p>Use a week or a month of spending. Sort it into groups, and mark anything you’re not sure about.</p></li>
    <li><p class="routine-time">Try</p><h3>Test one change</h3><p>Pick something small, such as one packed lunch or a cheaper phone plan. Decide when you’ll check how it went.</p></li>
    <li><p class="routine-time">Decide</p><h3>Keep it or drop it</h3><p>Compare what you paid with what you usually pay. If it saved money and didn’t make life harder, keep it.</p></li>
  </ol>`, 'purchase-section purchase-soft') +
  section(`<div class="section-head"><h2 id="what-you-get" tabindex="-1">Look inside the 25-page workbook</h2><p>These are real pages, filled in with sample numbers. You can type in the PDF or print the pages you want.</p></div>${pageGallery([
    ['kit-page-map', 'Map your spending', 'Put each cost in a group and note what stands out.'],
    ['kit-page-recurring', 'Check what repeats', 'List your subscriptions and services, then keep, check, or change each one.'],
    ['kit-page-results', 'Compare the results', 'See what a change really saved after any extra costs.'],
    ['kit-page-tracker', 'Track it each month', 'Keep savings you’ve confirmed apart from guesses.']
  ])}<div class="lesson-list"><h3>What’s included</h3>${checkList(['A spending review and category map', 'What to say when you call about a phone, internet, insurance, or medical bill', 'A food plan that starts with what’s in your kitchen', 'A page for deciding when takeout and delivery are worth it', 'A side-by-side comparison for housing, transport, and phone costs', 'A spending plan that includes due dates', 'A weekly check-in and a month-end review', 'A monthly tracker you can use again'])}</div>
  ${checkoutEnabled ? `<div class="sales-cta">${link(`Get the Starter Kit for ${kitPrice}`, '#starter-kit-order', 'button')}<p class="small">Pay once. 14-day money-back guarantee.</p></div>` : ''}`, 'purchase-section') +
  section(`<div class="editorial-split"><div><h2>Know what to say before you call.</h2><p class="lede">Calling about a bill is easier when you have the words in front of you. The workbook has a short script for phone and internet companies, insurance, medical bills, and subscriptions.</p></div>
    <blockquote class="script-card"><p class="eyebrow">From the workbook</p><p>“I am reviewing my costs. What lower-cost plans, assistance options or payment arrangements may be available for my account? What would change, including fees, contract terms or service?”</p></blockquote></div>`, 'purchase-section purchase-soft') +
  section(`<div class="editorial-split checklist-status">
    <div><h2>Try one change and see if it’s worth it.</h2><p class="lede">Say you order takeout after long shifts. Pick one night to cook something easy instead. Then look at the money you saved and the time it took, and decide whether to do it again.</p></div>
    <div class="lesson-sheet"><p class="eyebrow">Worked example</p><h3>One dinner after a long shift</h3><dl>
      <div><dt>Usual takeout</dt><dd>$24</dd></div>
      <div><dt>Groceries used for dinner</dt><dd>$11</dd></div>
      <div><dt>Difference for this meal</dt><dd>$13</dd></div>
    </dl><p>Write down how long it took, too. Your time counts.</p></div>
  </div>`, 'editorial-lesson purchase-section') +
  section(`<div class="fit"><div><h2>It’s a good fit if…</h2>${checkList(['You want to spend less but don’t know where to start.', 'You like writing things down, on paper or on a screen.', 'You’d rather test one change than overhaul everything.'])}</div>
    <div class="fit-other"><h2>Try something else if…</h2><ul><li>You can’t cover this month’s bills. Start with the ${link('free payday planner', funnelPath('next-payday-survival-planner'))} or our ${link('free guide to calling a creditor', productPath(productById(21)))}.</li><li>You want something that does the math for you. ${spreadsheetOnSale ? 'Add the spreadsheet to your order, or look' : 'Look'} at the ${link('budgeting system', productPath(productById(8)))}.</li></ul></div></div>`, 'purchase-section') +
  (spreadsheetOnSale ? section(`<div class="section-head"><p class="eyebrow">Optional add-on · ${usd(spreadsheet.cents)}</p><h2>Want the math done for you?</h2><p>Add the Advanced Budgeting &amp; Savings Spreadsheet to your order. It’s an Excel file for your plan, spending, bills, savings, and debt. The Starter Kit works fine without it.</p></div>${trackerPreviews}`, 'purchase-section purchase-soft') : '') +
  howBuyingWorks([['Choose what you want', spreadsheetOnSale ? 'Get the workbook by itself, or check the box to add the spreadsheet.' : 'Get the workbook as a PDF.'], ['Pay securely on Stripe', 'You’ll see the full total before you pay.'], ['Download and get started', 'Save the PDF to your device. You can download it again in the same browser for 7 days.']]) +
  section(`<div class="section-head"><h2>Which one is right for you?</h2></div>${productChoices(true)}`, 'purchase-section') +
  guarantee +
  section(`<div class="editorial-split"><div><h2>Questions before you buy?</h2><p class="lede">Can’t find your answer? ${link('Ask our team', '/support/')}.</p></div>${accordion([
    ['Can I use it on paper?', 'Yes. Print the pages you need, or type straight into the PDF with an app that can save fillable forms.'],
    ['How long does it take?', 'You can make a start in about 10 minutes. The rest is split into short exercises, so you can stop after any of them.'],
    ['Is it only about cutting back?', 'No. Some pages help you decide what’s worth keeping. If takeout gets you through a busy week, you can plan for it.'],
    ['Do I need the free checklist first?', 'No. The Starter Kit works on its own.'],
    ['How do I get the workbook?', 'After you pay, you can download the PDF in the same browser for 7 days. Save a copy to your device so you always have it.'],
    ['How much will I save?', 'That depends on what you spend now and what you choose to change, so we can’t promise an amount. The tracker shows you what each change saves.'],
    ['Will I be charged again?', 'No. You pay once, and there’s no subscription.'],
    ['Can I get a refund?', `Yes. Email us within 14 days of buying it, even if you’ve already downloaded it. ${link('Read the refund policy', refundPath)}.`]
  ])}</div>`, 'purchase-section') +
  section(`<div class="band"><div><h2>Ready to see where you can save?</h2><p>${kitPrice} USD, paid once, with a 14-day money-back guarantee.</p></div>${link('Get the Starter Kit', '#starter-kit-order', 'button')}</div>`, 'editorial-values') +
  (checkoutEnabled ? buyBar('Starter Kit', kitPrice, 'starter-kit-order', 'Check out', true) : ''), {
    noindex:!checkoutEnabled,
    socialImage: '/assets/covers/01-frugal-living-starter-kit.png', socialImageAlt: 'Frugal Living Starter Kit cover', socialImageSize: [960, 1200],
    productData: { name: starterKit.name, sku: starterKit.sku, cents: starterKit.cents }
  })

const offerCard = ({ id, item, price, format, includes, skipLabel, skipPath, note, source = '' }) => price ? `<form class="purchase-panel kit-checkout order-card" id="order" tabindex="-1" action="/api/starter-kit-checkout" method="post" data-product="${e(item.name)}" data-price="${price / 100}">
    <input type="hidden" name="offer" value="${item.sku}">${source ? `\n    <input type="hidden" name="offer_source" value="${source}">` : ''}
    <h2>${source ? 'Your order' : 'Add it to what you have'}</h2>
    ${orderItem(id, format, usd(price))}
    ${checkList(includes)}
    <div class="kit-price-row kit-total"><span>Total, paid once</span><span class="kit-amount">${usd(price)} USD</span></div>
    <button class="button" type="submit">Go to secure checkout</button>
    ${source ? '' : link(skipLabel, skipPath, 'skip-offer')}
    <p class="kit-delivery">${note}${emailedToo}</p>
    ${optIn}
    ${orderPromise}
    ${orderPolicies}
  </form>` : `<div class="purchase-panel order-card"><h2>This offer is currently unavailable.</h2><p>Your earlier order isn’t affected.</p>${link(skipLabel, skipPath, 'button secondary')}</div>`

const budgetingDescription = 'A budget workbook and Excel spreadsheet that cover six months. Plan each month, track what you spend, and see what to change before the next one.'
const budgetingFirstPage = `<figure class="page-sample"><img src="/assets/covers/budgeting-system-first-page.webp" width="594" height="840" loading="lazy" alt="First page of the Complete Personal Budgeting System workbook."><figcaption>First page of the workbook</figcaption></figure>`
const budgetingContents = section(`<div class="purchase-preview"><div>
    <h2 id="what-you-get" tabindex="-1">What’s included</h2>
    <div class="purchase-detail"><h3>${workbookPages}-page fillable PDF workbook</h3><p>Learn how to set up a monthly budget, plan when your pay changes, and save for occasional bills. Then use the six monthly reviews to see how it’s going.</p></div>
    <div class="purchase-detail"><h3>Six-month Excel spreadsheet</h3><p>Enter your plan and your spending to see how they compare. It also has a sheet for checking your bank balance and a yearly calendar for bills.</p></div>
    <div class="purchase-detail">${workbookV3 ? '<h3>Six planning pages and six monthly reviews</h3><p>Each month gets its own page to plan before it starts and a page to look back when it ends.</p>' : '<h3>A planning page and six monthly reviews</h3><p>The workbook has a page for planning your first month and a review page for each of the six months. The spreadsheet holds your plan for every month.</p>'}</div>
  </div>${budgetingFirstPage}</div>`, 'purchase-section')
const budgetingExample = section(`<div class="editorial-split checklist-status">
    <div><h2>What if something changes mid-month?</h2><p class="lede">A small paycheck or a surprise bill can throw off any budget. Cover the bills you’re sure about first, make your best guess at the rest, and update it when you know more.</p></div>
    <div class="lesson-sheet"><p class="eyebrow">Worked example</p><h3>A higher utility bill</h3><dl>
      <div><dt>Planned for utilities</dt><dd>$90</dd></div>
      <div><dt>The real bill</dt><dd>$112</dd></div>
      <div><dt>Extra to find this month</dt><dd>$22</dd></div>
    </dl><p>Write down the real amount, find the extra $22 somewhere else this month, and plan for a higher bill next time.</p></div>
  </div>`, 'editorial-lesson purchase-section')
const budgetingIncludes = [`${workbookPages}-page fillable workbook`, 'Six-month Excel spreadsheet', workbookV3 ? 'Six planning pages and six monthly reviews' : 'A planning page and six monthly reviews']
const budgetingFaqs = [
    ['Do I need to connect a bank account?', 'No. You type in the numbers yourself.'],
    ['What software do I need?', 'You’ll need Excel for the spreadsheet and a PDF app that can fill in forms for the workbook. You can also print the workbook.'],
    ['How do I get the files?', 'After you pay, you can download both files in the same browser for 7 days. Save a copy to your device.'],
    ['Can I get a refund?', `Yes. Email us within 14 days of buying it, even if you’ve already downloaded it. ${link('Read the refund policy', refundPath)}.`]
]
const budgetingImage = { socialImage: '/assets/covers/complete-personal-budgeting-system.png', socialImageAlt: 'Complete Personal Budgeting System cover', socialImageSize: [960, 1200] }

const budgetingSteps = (budgetingOfferEnabled ? howBuyingWorks([['Pay securely on Stripe', `It’s ${usd(budgetingPrice)}, and you only pay once.`], ['Download both files', 'Save the workbook and spreadsheet to your device. You can download them again in the same browser for 7 days.'], ['Set up your first month', 'Start with the workbook, then add your numbers to the spreadsheet.']]) : '')

// One sales page, used at /products/ and at /go/ for ads, emails, and links. It's also the next offer after a Starter Kit order, so it can't assume either.
// The previews show the real files, filled in with one made-up household. Its numbers match everywhere on the page.
const sheetPreview = (name, width, height, alt, attributes = 'loading="lazy"') => `<div class="sheet-scroll" tabindex="0" role="group" aria-label="${e(alt)}"><img src="/assets/covers/budgeting-sheet-${name}.webp" width="${width}" height="${height}" alt="${e(alt)}" ${attributes}></div>`
const workbookPreview = (name, title, text) => `<li><img src="/assets/covers/budgeting-page-${name}.webp" width="760" height="1074" loading="lazy" alt="Workbook page: ${e(title)}"><h3>${title}</h3><p>${text}</p></li>`
const budgetingButton = budgetingOfferEnabled ? `<div class="sales-cta">${link(`Get the budgeting system for ${usd(budgetingPrice)}`, '#order', 'button')}<p class="small">Pay once. 14-day money-back guarantee.</p></div>` : ''
const budgetingSalesHero = (source, headline) => section(`<div class="order-hero budget-hero">
    <div class="order-copy"><p class="sales-name"><span>Complete Personal Budgeting System</span></p><h1>${headline}</h1>
    <p class="lede">Plan the month before it starts, check in for a few minutes a week, and see exactly what changed. You get a workbook that shows you how and a spreadsheet that does the math for six months.</p>
    ${checkList(['Know what’s spoken for before you spend it', 'Catch a category that’s running over', 'Set money aside for bills that only come once a year'])}
    <p class="purchase-preview-link">${link('See inside both files', '#inside', 'text-link')}</p></div>
    <figure class="budget-stack"><img class="stack-sheet" src="/assets/covers/budgeting-sheet-review.webp" width="840" height="881" fetchpriority="high" alt="Spreadsheet comparing planned and actual spending by category."><img class="stack-page" src="/assets/covers/budgeting-page-month.webp" width="760" height="1074" alt="Workbook page for planning a month."><figcaption>Real pages from both files, filled in with sample numbers.</figcaption></figure>
    <div class="order-side">${offerCard({ id: 8, item: budgetingSystem, price: budgetingOfferEnabled && budgetingPrice, format: 'PDF workbook and Excel spreadsheet', includes: budgetingIncludes, skipLabel: 'See all products', skipPath: productsPath, note: 'Your files open in this browser as soon as your payment goes through.', source })}</div>
  </div>`, 'purchase-section purchase-intro sales-intro')

const budgetingPage = (source, headline, more = '') =>
  budgetingSalesHero(source, headline) + (budgetingOfferEnabled ? assurances : '') +
  section(`<div class="section-head"><h2>Does this sound like your month?</h2></div><div class="home-format-grid">
    <article>${icon('wallet')}<h3>Payday was last week, and it’s mostly gone</h3><p>You paid the bills and bought groceries. Nothing felt like a big purchase, so you can’t say where the rest went.</p></article>
    <article>${icon('calendar')}<h3>A bill you knew about still caught you out</h3><p>Car registration, school supplies, and the holidays come every year. They’re hard to cover from one paycheck.</p></article>
    <article>${icon('clipboard')}<h3>You’ve started a budget before</h3><p>It worked for a week or two. Then something changed, the numbers stopped matching, and you quit opening it.</p></article>
  </div><p class="sales-turn">A budget that lasts has to handle months like these. This one gives you a plan to start with, a quick way to keep it up to date, and a set time to fix it.</p>`, 'purchase-section') +
  section(`<div class="section-head"><h2>A routine you can keep up with</h2><p>Your first month takes longer to set up. After that, the workbook breaks it into three short check-ins.</p></div><ol class="routine">
    <li><p class="routine-time">10 minutes</p><h3>Plan the month</h3><p>Write down your pay, your bills, and their due dates. Use your best guess for anything you don’t know yet.</p></li>
    <li><p class="routine-time">5 minutes a week</p><h3>Add what you spent</h3><p>Type in your purchases. The spreadsheet adds them up by category and compares them with your plan.</p></li>
    <li><p class="routine-time">5 minutes at month’s end</p><h3>Choose one change</h3><p>See what went over and why, then adjust next month’s plan so it fits what really happens.</p></li>
  </ol>`, 'purchase-section purchase-soft') +
  section(`<div class="section-head"><p class="eyebrow">The spreadsheet</p><h2 id="inside" tabindex="-1">You enter the numbers. It does the math.</h2><p>The six sheets work together, so you only type each purchase once. Here are three of them with sample numbers for a household that takes home $3,400 a month.</p></div>
  <div class="sheet-features">
    <article><div><h3>See what went over, by category</h3><p>Your plan and your real spending sit side by side. In this example, groceries ran $35 over and utilities ran $22 over, even though the month as a whole came in under plan.</p></div>${sheetPreview('review', 840, 881, 'Reconciliation sheet with planned amounts, actual amounts, and the difference for each spending category.')}</article>
    <article class="is-wide"><div><h3>Look at all six months together</h3><p>Income, spending, and savings for each month, with what’s left over. You can see whether a tight month was a one-off or something that keeps happening.</p></div>${sheetPreview('overview', 1249, 320, 'Overview sheet with planned and confirmed income, expenses, and savings for six months.')}</article>
    <article class="is-wide"><div><h3>Get ready for bills that aren’t monthly</h3><p>Enter the cost, the due date, and what you’ve already saved. The sheet works out how much to set aside each month. A $240 car registration due in six months, with $60 saved, comes to $30 a month.</p></div>${sheetPreview('calendar', 1631, 444, 'Annual Calendar sheet with yearly bills, due dates, months left, and a suggested monthly amount.')}</article>
  </div>${budgetingButton}`, 'purchase-section') +
  section(`<div class="section-head"><p class="eyebrow">The workbook</p><h2>It shows you what to do first, and what to do next.</h2><p>Type in the ${workbookPages}-page PDF or print it. Six short lessons take you from your first plan to your month-end check, with an example or a worksheet in each.</p></div>
  <ul class="page-gallery">
    ${workbookPreview('plan', 'Build your first plan', 'Start with what you take home and what has to be paid.')}
    ${workbookPreview('income', 'Plan for uneven pay', 'Find a safe number to plan around when your pay changes.')}
    ${workbookPreview('month', workbookV3 ? 'Plan each month' : 'Plan your month', workbookV3 ? 'A page for every month, with room for pay, bills, and due dates.' : 'Room for your pay, bills, and due dates.')}
    ${workbookPreview('review', 'Look back and adjust', 'A checklist and four questions to finish each month.')}
  </ul>
  <div class="lesson-list"><h3>What the lessons cover</h3>${checkList(['Building a monthly plan that covers essentials first', 'Choosing categories that fit your life', 'Reviewing bills and everyday costs', 'Budgeting when your income changes', 'Saving for yearly and seasonal bills', 'Comparing your plan with what you spent'])}</div>`, 'purchase-section purchase-soft') +
  section(`<div class="editorial-split checklist-status">
    <div><h2>A small miss tells you what to change.</h2><p class="lede">This household planned $2,720 of spending in January and spent $2,699. It looks like a perfect month, but two categories ran over. The rest came in under and made up the difference.</p><p class="lede example-next">So February’s plan gets more realistic: $375 for groceries and $95 for dining out. The total stays the same, and the plan is easier to follow.</p></div>
    <div class="lesson-sheet"><p class="eyebrow">Worked example</p><h3>January, planned and spent</h3><table class="example-table"><thead><tr><th scope="col">Category</th><th scope="col">Planned</th><th scope="col">Spent</th><th scope="col">Difference</th></tr></thead><tbody>
      <tr><th scope="row">Groceries</th><td>$350</td><td>$385</td><td>$35 over</td></tr>
      <tr><th scope="row">Utilities</th><td>$150</td><td>$172</td><td>$22 over</td></tr>
      <tr><th scope="row">Dining out</th><td>$120</td><td>$88</td><td>$32 under</td></tr>
      <tr><th scope="row">Everything else</th><td>$2,100</td><td>$2,054</td><td>$46 under</td></tr></tbody>
      <tfoot><tr><th scope="row">Total</th><td>$2,720</td><td>$2,699</td><td>$21 under</td></tr></tfoot></table></div>
  </div>`, 'editorial-lesson purchase-section') +
  section(`<div class="value-panel"><div><h2>Everything you get</h2><dl>
      <div><dt>${workbookPages}-page fillable workbook</dt><dd>Six lessons, plus ${workbookV3 ? 'a planning page and a review page for each of the six months' : 'a planning page and six monthly reviews'}.</dd></div>
      <div><dt>Six-month Excel spreadsheet</dt><dd>Setup steps, monthly plan, spending log, overview, month-end comparison, and a calendar for yearly bills.</dd></div>
      <div><dt>Built for real numbers</dt><dd>Mark an amount as confirmed, an estimate, or unknown, so a guess never gets mixed up with what you really spent.</dd></div>
      <div><dt>Private by design</dt><dd>You type in your own numbers and keep the files yourself. There’s no bank login and no app to sign up for.</dd></div>
    </dl></div>${budgetingOfferEnabled ? `<div class="value-price"><p class="value-amount">${usd(budgetingPrice)}</p><p>One payment for both files.</p>${link('Get both files', '#order', 'button')}<p class="small">You have 14 days to ask for a refund.</p></div>` : ''}</div>`, 'purchase-section') +
  section(`<div class="fit"><div><h2>It’s a good fit if…</h2>${checkList(['You want a budget for the whole month, not just one bill or category.', 'You’d like a spreadsheet to do the math.', 'Your pay or your bills change, and your plan needs to change with them.', 'You’ve tried budgeting before and want a set time to get back on track.'])}</div>
    <div class="fit-other"><h2>Try something else if…</h2><ul><li>You can’t cover this month’s bills. Start with the ${link('free payday planner', funnelPath('next-payday-survival-planner'))}.</li><li>You don’t have Excel. The spreadsheet is an Excel file, so you’d only be able to use the workbook.</li><li>You want your bank transactions to load by themselves. You’ll be typing these in.</li></ul></div></div>`, 'purchase-section purchase-soft') +
  budgetingSteps.replace('purchase-soft', '') + guarantee +
  section(`<div class="editorial-split"><div><h2>Questions before you buy?</h2><p class="lede">Can’t find your answer? ${link('Ask our team', '/support/')}.</p></div>${accordion([
    ['I’ve never made a budget. Can I use this?', 'Yes. The workbook shows you how to set up your first month. Start with the numbers you know, and use your best guess for the rest.'],
    ['Do I need to be good with Excel?', 'No. The formulas are already there. You type in the tan boxes, and the Start Here sheet explains what goes where.'],
    ['How much time does it take?', 'Set aside some time to set up your first month. After that, the workbook suggests about 10 minutes to plan, 5 minutes a week to add your spending, and 5 minutes at the end of the month.'],
    ['What if my income changes every month?', 'There’s a lesson on that. You’ll look at your recent months, choose a careful number to plan around, and decide what to do when more comes in.'],
    ['What if I start partway through the month?', 'That’s fine. Plan the days you have left, or set it up now and start on the first.'],
    ['Do I need to buy anything else first?', 'No. The workbook and spreadsheet are everything you need, and they work on their own.'],
    ...budgetingFaqs,
    ['Will I be charged again?', 'No. You pay once, and there’s no subscription.']
  ])}</div>`, 'purchase-section purchase-soft') +
  more +
  (budgetingOfferEnabled ? section(`<div class="band"><div><h2>Give next month a plan before it starts.</h2><p>${usd(budgetingPrice)} USD, paid once, with a 14-day money-back guarantee.</p></div>${link('Get the budgeting system', '#order', 'button')}</div>`, 'editorial-values') + buyBar('Budgeting System', usd(budgetingPrice), 'order', 'Check out', true) : '')

add('/products/complete-personal-budgeting-system/', budgetingSystem.name, budgetingDescription,
  'Sell the six-month budgeting workbook and Excel spreadsheet.', 'Complete Stripe Checkout.',
  budgetingPage('direct', 'Make a monthly budget you can stick to.', detailSection(productById(8)) + suggestions(8) +
    freeStart(productById(8), { toolLabel: 'Try the free spending calculator', toolSlug: 'where-is-my-money-going' })), { ...budgetingImage, crumbs: [['Products', productsPath]],
    ...(budgetingOfferEnabled ? { productData: { name: budgetingSystem.name, sku: budgetingSystem.sku, cents: budgetingPrice } } : {}) })
add(budgetingSystemPath, budgetingSystem.name, budgetingDescription, 'Sell the budgeting system to visitors from ads, emails, and links.', 'Complete Stripe Checkout.',
  budgetingPage('funnel', 'Stop wondering where your money went.'),
  { ...budgetingImage, canonicalPath: '/products/complete-personal-budgeting-system/' })

const fileCard = ({ title, text, href, label, style = '', attributes = '' }) => `<li${attributes}>${icon('download')}<div><h2>${title}</h2><p>${text}</p></div><a class="button ${style}" href="${href}">${label}</a></li>`
const downloadHero = (title, lede, files, links) => section(`<div class="purchase-heading"><p class="sales-name"><span class="status-pill is-live">Your order</span></p><h1>${title}</h1><p class="lede">${lede}</p></div>
  <ul class="file-cards">${files.map(fileCard).join('')}</ul>
  <p class="download-links">${links.map(([label, href]) => link(label, href)).join('')}</p>
  <p class="small">${orderEmailsOn ? 'We’ve emailed you a download link that works on any device for 7 days after you buy.' : 'You can download again in this browser for 7 days after you buy.'} Save a copy so you always have it.</p>`, 'purchase-section purchase-intro')
const nextOffer = ({ id, price, title, text, href, label }) => section(`<div class="next-offer">${productCover(id, { sizes: '200px', attributes: 'loading="lazy"' })}<div><p class="eyebrow">Optional extra</p><h2>${title}</h2><p class="lede">${text}</p>
  <p class="choice-price">${usd(price)}</p><div class="hero-actions">${link(label, href, 'button secondary')}</div><p class="small">Your download above is yours either way.</p></div></div>`, 'purchase-section purchase-soft')

add(budgetingSystemDownloadPath, 'Download your budgeting system', 'Save your purchased workbook and companion spreadsheet.', 'Offer verified downloads.', 'Download both files.',
  downloadHero('Your budgeting system is ready.', 'Save both files to your device. Start with the workbook, then open the spreadsheet when you’re ready to add your numbers.', [
    { title: 'Budgeting workbook', text: `${workbookPages}-page fillable PDF`, href: '/api/starter-kit-download?file=budgeting-workbook', label: 'Download the PDF' },
    { title: 'Budgeting spreadsheet', text: 'Six-month Excel file (.xlsx)', href: '/api/starter-kit-download?file=budgeting-spreadsheet', label: 'Download the Excel file' }
  ], [['See all my downloads', orderStatusPath], ['Get download help', downloadRecoveryPath]]) +
  section(`<div class="section-head"><h2>Your first three steps</h2></div>${stepCards([['Read the setup pages', 'The workbook shows you how to set up your first month.'], ['Fill in what you know', 'Add your pay and your fixed bills. Your best guess is fine for the rest.'], ['Check it once a week', 'Enter what you spent, and compare it with your plan.']])}`, 'purchase-section') +
  downloadTips +
  (roommateOfferEnabled ? nextOffer({ id: 24, price: roommatePrice, title: 'Planning to share a place?', text: 'Get help finding a roommate and agreeing on how you’ll split the bills.', href: roommateToolkitPath, label: 'See the Roommate Toolkit' }) : ''), {noindex:true})

add(roommateToolkitPath, roommateToolkit.name, 'Get a room for rent flyer and a roommate agreement template to help you sort out rent, bills, and house rules before move-in.', 'Offer the toolkit after a Budgeting System purchase.', 'Buy or skip the optional Roommate Toolkit.',
  section(`<p class="offer-note">${icon('check-circle')}<span>Your Budgeting System is ready to download whenever you want it. This offer is optional. ${link('Go to my downloads', budgetingSystemDownloadPath)}</span></p>
  <div class="order-hero">
    <div class="order-copy">
      <p class="eyebrow">Optional extra for Budgeting System customers</p>
      <h1>Complete Roommate Toolkit</h1>
      <p class="lede">Find the right roommate, then agree on rent, bills, and house rules in writing before anyone moves in.</p>
      ${checkList(['Describe your room clearly', 'Ask everyone the same questions', 'Put what you agree on in writing'])}
      <p class="purchase-preview-link">${link("See what’s inside", "#roommate-preview", "text-link")}</p>
    </div>
    <div class="order-cover">${productCover(24, { alt: 'Roommate Toolkit cover', sizes: '250px', attributes: 'fetchpriority="high"' })}</div>
    <div class="order-side">${offerCard({ id: 24, item: roommateToolkit, price: roommateOfferEnabled && roommatePrice, format: 'Digital PDF', includes: ['Room for Rent flyer and inquiry form', 'Roommate agreement template'], skipLabel: 'No thanks, go to my Budgeting System', skipPath: budgetingSystemDownloadPath, note: 'This is a separate payment. Use the same browser you bought the Budgeting System in.' })}</div>
  </div>`, 'purchase-section purchase-intro sales-intro') +
  (roommateOfferEnabled ? assurances : '') +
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
  downloadHero('Your Roommate Toolkit is ready.', 'Save the PDF to your device so you have it when you need it.', [
    { title: 'Roommate Toolkit', text: 'Printable PDF', href: '/api/starter-kit-download?file=roommate-toolkit', label: 'Download the PDF' }
  ], [['Return to my Budgeting System', budgetingSystemDownloadPath], ['Check my order', orderStatusPath]]) + downloadTips, {noindex:true})

add(starterKitDownloadPath, 'Download your Frugal Living Starter Kit', 'Save your purchased Starter Kit PDF.', 'Offer a verified customer download.', 'Download the PDF.',
  downloadHero('Your Starter Kit is ready.', 'Thank you for your order. Save the PDF to your device, then open it once to check that it works.', [
    { title: 'Frugal Living Starter Kit', text: '25-page fillable or printable PDF', href: checkoutEnabled ? '/api/starter-kit-download' : downloadRecoveryPath, label: checkoutEnabled ? 'Download the PDF' : 'Get download help' },
    { title: 'Budgeting &amp; Savings Spreadsheet', text: 'Excel file (.xlsx)', href: '/api/starter-kit-download?file=spreadsheet', label: 'Download the Excel file', attributes: ' id="spreadsheet-download" hidden' }
  ], [['Check my order', orderStatusPath], ['Get download help', downloadRecoveryPath]]) +
  section(`<div class="section-head"><h2>Your first three steps</h2></div>${stepCards([['Start with the spending review', 'Grab a recent bank statement and see where your money went.'], ['Pick one thing to change', 'Choose something small that you can try this week.'], ['Write down what it saved', 'Use the tracker, then decide whether to keep going.']])}`, 'purchase-section') +
  downloadTips +
  (budgetingOfferEnabled ? nextOffer({ id: 8, price: budgetingPrice, title: 'Want to plan the whole month?', text: 'The Complete Personal Budgeting System has a workbook and a spreadsheet for your next six months.', href: budgetingSystemPath, label: 'See the budgeting system' }) : ''), {noindex:true})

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
    ['Why can’t I see my order?', `Your order is linked to the browser you paid in. If you used your phone to pay, open this page on your phone.${orderEmailsOn ? ' You can also use the link in your order email on any device.' : ''} If it’s still missing, use ${link('Download help', downloadRecoveryPath)}.`],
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
    <div class="hero-actions">${[['Open Gmail', 'https://mail.google.com/'], ['Open Outlook', 'https://outlook.live.com/mail/'], ['Open Yahoo Mail', 'https://mail.yahoo.com/']].map(([label, href]) => `<a class="button secondary" href="${href}" rel="noreferrer">${label}</a>`).join('')}</div>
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
    <figure class="checklist-offer-cover"><div class="single-cover">${coverImage(covers[6], { alt: 'Get Money Reset Frugal Living Starter Kit cover', sizes: '250px', attributes: 'loading="lazy"' })}</div></figure>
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

add(checklistRetryPath, 'Try your signup again', 'Get help completing your Get Money Reset email signup.', 'Recover from an unsuccessful signup.', 'Retry signup.', intro('We couldn’t complete your signup', 'Check that your email address is right and try again. If it still doesn’t work, email us.') + section(`<div class="narrow">${signupEnabled ? signup() : `<a class="button" href="${leadPath}" data-carry-campaign>Try again</a>`}${link('Contact support', '/support/', 'text-link back')}</div>`, 'plain') +
  section(`<div class="editorial-split"><div><h2>Things to check</h2><ul><li>Look for typos, such as “gmial” instead of “gmail”.</li><li>Make sure there are no spaces before or after your address.</li><li>If you’ve signed up before, search your inbox for “Get Money Reset”.</li></ul></div>
    <div><h2>While you’re here</h2><p>You don’t need to sign up to use our ${link('free budgeting tools', toolsPath)} or read our ${link('money guides', guidesPath)}.</p></div></div>`, 'purchase-section'), {noindex:true})
// The matching /go/ page keeps working for campaigns and points its canonical link to it.
const pageAt = path => pages.find(page => page.path === path)
const fullProduct = (product, { description, body }) => {
  const page = pageAt(productPath(product))
  delete page.fullPage
  Object.assign(page, { description, purpose: 'Describe the product and its status.', conversion: 'Order it, or use a related guide or tool.', crumbs: [['Products', productsPath]], body })
}
for (const id of [billCalendar.id, 12, ...productOffers.filter(offer => !offer.freeGuide).map(offer => offer.id)]) {
  const product = productById(id)
  const campaign = pageAt(funnelPath(product.slug))
  fullProduct(product, campaign)
  // The /products/ page is the main one, with the order form on it once the product is for sale. Campaign links keep using /go/.
  const cover = covers[id] ? `${covers[id]}.png` : `${product.slug}.png`
  Object.assign(pageAt(productPath(product)), { socialImage: `/assets/covers/${cover}`, socialImageAlt: `${product.title} cover`, socialImageSize: [960, 1200],
    ...(prices[id] ? { productData: { name: product.title, sku: catalogOnSale.find(item => item.id === id).sku, cents: prices[id], noReturns: isCourse(product) } } : {}) })
  delete campaign.noindex
  campaign.canonicalPath = productPath(product)
}
const spendingTool = { toolLabel: 'Try the free spending calculator', toolSlug: 'where-is-my-money-going' }
if (spreadsheetOnSale) fullProduct(productById(7), {
  description: 'An Excel budget spreadsheet for planning your spending, keeping track of bills, and watching your savings and debt goals. $3.95 with the Starter Kit.',
  body: salesHero(productById(7), { headline: spreadsheet.name, lede: 'Plan your spending, keep track of bills, and watch your progress on savings and debt.', format: `Excel workbook (.xlsx) · ${usd(spreadsheet.cents)} with the Starter Kit`,
      actions: `<div class="hero-actions">${link(`Get both for ${usd(starterKit.cents + spreadsheet.cents)}`, `${starterKitPath}?add=spreadsheet#starter-kit-order`, 'button')}${link('See inside', '#inside', 'button secondary')}</div>
      <p class="small">That’s ${kitPrice} for the Starter Kit and ${usd(spreadsheet.cents)} for the spreadsheet. You can remove the spreadsheet before you pay.</p>` }) + assurances +
    problemSection(7) +
    section(`<div class="section-head"><h2 id="inside" tabindex="-1">See inside the spreadsheet</h2><p>These are real sheets, filled in with sample numbers.</p></div>${trackerPreviews}`, 'purchase-section') +
    section(`<div class="section-head"><h2>What you can keep track of</h2></div>${stepCards([['Your plan and your spending', 'Enter what you plan to spend and what you really spent to see the difference.'], ['Upcoming bills', 'Keep your bills in one list so you know what’s coming.'], ['Savings and debt goals', 'Set a goal and see how far you’ve come.']])}`, 'purchase-section purchase-soft') +
    section(`<div class="section-head"><h2>The sheets in the file</h2></div><div class="lesson-list is-first">${checkList(['Dashboard with your totals and progress', 'Monthly Budget for your plan', 'Expense Tracker for what you spend', 'Plan vs Actual to compare the two', 'Bill Tracker for up to 30 bills', 'Savings Goals for up to 15 goals', 'Debt Payoff Tracker for up to 20 debts', 'Instructions for setting it up'])}</div>`, 'purchase-section') +
    fitSection(7, 'purchase-soft') + detailSection(productById(7)) + guarantee + suggestions(7) + freeStart(productById(7), spendingTool)
})
const billSplitTool = { toolLabel: 'Try the free bill split calculator', toolPath: toolPath('split') }
fullProduct(productById(24), {
  description: 'A PDF toolkit for finding a roommate and planning a shared home, with a Room for Rent flyer and a roommate agreement template for rent and bills.',
  body: salesHero(productById(24), { headline: roommateToolkit.name, lede: 'Find the right roommate, then agree on rent, bills, and house rules in writing before anyone moves in.', format: `Digital PDF${roommateOfferEnabled ? ` · ${usd(roommatePrice)}, paid once` : ''}`,
      actions: `<div class="hero-actions">${link('See what’s inside', '#inside', 'button')}${link(billSplitTool.toolLabel, billSplitTool.toolPath, 'button secondary')}</div>${roommateOfferEnabled ? '<p class="small">You can add it after you buy the Complete Personal Budgeting System.</p>' : ''}` }) + problemSection(24) +
    section(`<div class="purchase-preview"><div><h2 id="inside" tabindex="-1">What’s inside</h2>
      <div class="purchase-detail"><h3>Room for Rent</h3><p>Share the rent, deposit, move-in date, utilities, and what the room is like. It includes a form for interested people to fill in.</p></div>
      <div class="purchase-detail"><h3>Roommate Agreement</h3><p>Write down when rent is due, how you’ll split utilities, and what you’ve agreed about guests and shared spaces. It’s a general educational template, so review your lease before you use it.</p></div></div>
      <figure class="roommate-sample"><img src="/assets/covers/roommate-toolkit-sample.webp" width="860" height="260" alt="Header of the Room for Rent flyer." loading="lazy"><figcaption>Excerpt from the Room for Rent page</figcaption></figure></div>`, 'purchase-section') +
    section(`<div class="section-head"><h2>How to use it</h2></div>${stepCards([['Describe the room', 'Fill in the flyer with the rent, the deposit, and what’s shared.'], ['Compare the replies', 'Use the same questions for everyone who’s interested.'], ['Write down what you agree', 'Complete the agreement together before anyone moves in.']])}`, 'purchase-section purchase-soft') +
    fitSection(24) + detailSection(productById(24)) + suggestions(24) + freeStart(productById(24), billSplitTool)
})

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
  if (id === 7 || !roommateOfferEnabled) campaign.body = page.body
}

const shelfCard = ({ id, title, summary, slug }) => `<li class="shelf-item"><a href="${productPath({ id, slug })}">${id === 21 ? `<span class="shelf-cover shelf-plain">${icon('book')}</span>` : `<span class="shelf-cover">${productCover(id, { sizes: '(max-width: 760px) 90px, 190px', attributes: 'loading="lazy"' })}</span>`}
  <span class="shelf-copy">${prices[id] ? '' : statusPill(id)}<strong>${e(title)}</strong><span>${e(summary)}</span>${prices[id] ? `<span class="choice-price">${usd(prices[id])}</span>` : ''}</span></a></li>`
add(productsPath, 'Budgeting workbooks and spreadsheets', 'Browse Get Money Reset budgeting workbooks and spreadsheets for bills, meals, subscriptions, and uneven income. Pay once and download them right away.', 'Help visitors find a product.', 'Open a product or a free tool.',
  section(`<div class="narrow"><h1>Budgeting workbooks and spreadsheets</h1><p class="lede">Find something to help with the part of your money you’re working on. Each page has an example, so you can see how it works first.</p><div class="hero-actions">${link('See all workbooks', '#all-products', 'button')}${link('Get the free checklist', leadPath, 'text-link')}</div></div>`, 'purchase-section purchase-intro sales-intro') +
  section(`<div class="section-head"><h2>Start here</h2></div>${productChoices(false)}`, 'purchase-section') +
  (checkoutEnabled ? assurances : '') +
  section(`<h2 id="all-products" tabindex="-1">Browse our workbooks and tools</h2><ul class="shelf">${catalog.filter(({ id }) => id > 6 && isAvailable(id)).map(shelfCard).join('')}</ul>`, 'plain shelf-section') +
  section(`<div class="editorial-split"><div><h2>Questions about our products</h2></div>${accordion([
    ['Which products can I buy today?', `Every product on this page is ready to download.${spreadsheetOnSale ? ` The ${link(productById(7).title, productPath(productById(7)))} is an add-on, so you order it with the ${link('Frugal Living Starter Kit', starterKitPath)}.` : ''}`],
    ['How will I get my order?', 'Our products are digital. After you pay, your download opens in the same browser. Nothing is mailed to you.'],
    ['Where should I start?', `If money is tight right now, try the ${link('free payday planner', funnelPath('next-payday-survival-planner'))} first. If you want to work on your spending over the month, start with the checklist or the Starter Kit.`]
  ])}</div>`, 'purchase-section'))

if (metaPixelId) add(privacyChoicesPath, 'Your privacy choices', 'Turn ad tracking on or off in your browser, and ask us to stop using your email address for ads.', 'Let visitors opt out of ad tracking.', 'Change the ad tracking setting.',
  intro('Your privacy choices', 'We use the Meta Pixel on some pages to see which Facebook and Instagram ads lead to signups and sales. You can turn it off here.') +
  section(`<div class="narrow prose"><h2>Ad tracking on our website</h2><p id="ad-choice-status" role="status">Turn on JavaScript to change this setting. Without it, the Meta Pixel doesn’t load.</p>
    <p><button class="button" type="button" id="ad-choice" hidden></button></p>
    <p>This setting applies to the browser you’re using now. If you clear your browser data or switch to another device, set it again.</p>
    <h2>Your email address</h2><p>We also upload email addresses to Meta for ads. To stop that, ${link('email us', contact('Do Not Sell or Share My Personal Information'))} and we’ll leave yours out and remove it from lists we’ve already uploaded.</p>
    <p>Our ${link('privacy policy', '/legal/privacy/')} explains what we share.</p></div><script src="/assets/privacy-choices.js" type="module"></script>`, 'plain'), {noindex:true})

const sitemapSections = [
  ['Main pages', ['/', toolsPath, productsPath, '/about/', '/mission/', '/contact/', '/support/']],
  ['Free tools', [...freeResourcePaths, ...productOffers.filter(offer => offer.freeGuide).map(offer => funnelPath(catalog.find(item => item.id === offer.id).slug))]],
  ['Guides', [guidesPath, ...guides.map(({ slug }) => guidePath(slug))]],
  ['Checklist and Starter Kit', [leadPath, starterKitPath]],
  ...families.slice(1).map((family, index) => [
    family,
    catalog.filter(product => product.id > 6 && product.id !== 21 && isAvailable(product.id) && product.family === index + 2).map(productPath)
  ]),
  ['Policies and disclosures', ['/legal/', ...policies.map(({slug}) => `/legal/${slug}/`)]]
]
const productPreviews = pages.filter(page =>
  page.path.startsWith('/go/') && page.path.split('/').length === 4 && page.noindex &&
  !freeResourcePaths.has(page.path) && page.path !== leadPath && page.path !== starterKitPath && page.path !== budgetingSystemPath && page.path !== roommateToolkitPath
)

add('/sitemap/', 'Site map', 'Browse Get Money Reset’s main pages, checklist, Starter Kit, individual product pages, and policies.', 'Provide a human-readable website directory.', 'Find a destination page.',
  intro('Site map', 'Find your way around our site.') +
  section(`<div class="narrow prose">${sitemapSections.filter(([, paths]) => [...paths].length).map(([heading, paths]) =>
    `<h2>${e(heading)}</h2><ul>${paths.map(path => linkList(pages.find(page => page.path === path))).join('')}</ul>`
  ).join('')}${productPreviews.length ? `<details><summary>More product pages</summary><ul>${productPreviews.map(linkList).join('')}</ul></details>` : ''}</div>`, 'plain'))
const notFound = {path:'/404.html', title:'Page not found', description:'Find your way back to Get Money Reset.', purpose:'Recover from an invalid address.', conversion:'Return home.', noindex:true, body:intro('Page not found', 'We couldn’t find that page. It may have moved, or there may be a typo in the address.') + section(`<div class="hero-actions">${link('Go to the homepage', '/', 'button')}${link('Browse free tools', toolsPath, 'text-link')}${link('Get customer support', '/support/', 'text-link')}</div>`, 'plain') +
  section(`<div class="narrow prose"><h2>Were you looking for one of these?</h2><ul><li>${link('Free 25-Day Checklist', leadPath)}</li><li>${link('Money guides', guidesPath)}</li><li>${link('Workbooks and spreadsheets', productsPath)}</li><li>${link('Your order and downloads', orderStatusPath)}</li></ul></div>`, 'plain')}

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
    offers: { '@type': 'Offer', url, price: (page.productData.cents / 100).toFixed(2), priceCurrency: 'USD', availability: 'https://schema.org/InStock',
      hasMerchantReturnPolicy: page.productData.noReturns ? undefined : { '@type': 'MerchantReturnPolicy', applicableCountry: 'US', returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow', merchantReturnDays: 14, returnFees: 'https://schema.org/FreeReturn', merchantReturnLink: `${origin}${refundPath}` } }
  })
  if (!graph.length) return ''
  return `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c')}</script>`
}

const orderPages = new Set([starterKitDownloadPath, budgetingSystemDownloadPath, roommateToolkitDownloadPath, orderStatusPath])
const orderProducts = e(JSON.stringify(Object.fromEntries([
  { ...starterKit, spreadsheet: spreadsheet.cents / 100 }, { ...budgetingSystem, cents: budgetingPrice }, { ...roommateToolkit, cents: roommatePrice }, ...catalogProducts.filter(item => item.approved)
].map(({ sku, name, cents, spreadsheet }) => [sku, { name, price: cents / 100, spreadsheet }]))))
// The Meta Pixel loads only where someone can sign up from an ad, buy, or finish an order.
const pixelTag = page => metaPixelId && (orderPages.has(page.path) || page.path === leadPath || page.path === checklistInboxPath || page.body.includes(' data-product="')) ? ` data-pixel="${metaPixelId}"` : ''
// The free tools never load analytics. Order pages load it only to report a purchase.
const analyticsTag = page => !analyticsEnabled || page === notFound || freeResourcePaths.has(page.path) || page.path === downloadRecoveryPath ? '' :
  `<script type="module" src="/assets/analytics.js" data-analytics${analyticsScript ? ` data-analytics-script="${e(analyticsScript)}"` : ''}${orderPages.has(page.path) ? ` data-order-page data-products="${orderProducts}"` : ''}${pixelTag(page)}></script>`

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
    ['Policies', [...policies.map(policy => [policy.title, `/legal/${policy.slug}/`]), ...(metaPixelId ? [['Your privacy choices', privacyChoicesPath]] : [])]]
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
<div class="footer-base"><small>© ${new Date().getUTCFullYear()} Get Money Reset LLC</small>${link(email, contact())}</div></div></footer>${analyticsTag(page)}</body></html>`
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
