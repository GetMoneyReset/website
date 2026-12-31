# Get Money Reset website

Vercel-oriented first build for Get Money Reset LLC. The home page introduces the brand and invites readers onto the list. Product discovery lives under /products/ and campaign traffic can go directly to /go/{product-slug}/. No Systeme.io runtime dependency.

## Preview locally

Use Node.js 20 or newer. Run `npm run build`, then run `python3 -m http.server 8000 --directory dist` and open http://localhost:8000. This previews the static pages. Preview the Mailchimp API through Vercel's development environment or a private Vercel Preview Deployment.

Run npm ci to install the private Blob SDK used for Starter Kit delivery. See [STARTER-KIT-CHECKOUT.md](STARTER-KIT-CHECKOUT.md) for checkout setup and testing. Vercel reads the build command, output directory, and trailing slash setting from vercel.json. Import the source as its own project and start with a preview deployment. The canonical production host is https://getmoneyreset.com. Use the Vercel project’s displayed DNS records when connecting the domain through Namecheap. Preserve existing mail DNS records and plan redirects before switching traffic.

## Homepage content outline

| Order | Section | Job |
| --- | --- | --- |
| 1 | Brand introduction | Lead with the main promise, editorial imagery, and a direct link to email signup. |
| 2 | Payday planning example | Give readers a short, usable lesson in the first visit. |
| 3 | Editorial approach | Explain how the education handles unknowns and changing circumstances. |
| 4 | Checklist invitation | Point readers to the single email signup page. |
| 5 | Questions and footer | Provide answers, support and contact routes, policies, and social placeholders. |

The success metric for the homepage is a confirmed Mailchimp subscription. The email form joins the brand’s mailing list when the integration is enabled. See [MAILCHIMP-SETUP.md](MAILCHIMP-SETUP.md) for the exact configuration and delivery email. The 25-Day Checklist is the single signup offer at /go/25-day-checklist/. Older free guide and free product routes redirect there through Vercel. The public build does not include the guides or checklist PDF.

## Page structure and SEO

See [PAGE-SPECIFICATION.md](PAGE-SPECIFICATION.md) for all routes, SEO titles, meta descriptions, purposes, intended conversions and index eligibility. The build also produces /sitemap/ for people, /sitemap.xml for search engines and robots.txt. Preview pages use noindex by default. The production XML sitemap lists pages eligible for indexing. The internal page specification includes campaign and confirmation routes as well.

- Edit search titles and descriptions in content/seo.mjs. The same file holds the how-to steps and questions shown on the free tool pages.
- Edit guides and calculators in content/guides.mjs. Guides live at /guides/{slug}/. Update guidesPublished only when you publish or revise them.
- /tools/ is the hub for the free tools. Its page and each tool page link to one another.
- Until the catalog is on sale, /products/{slug}/ holds the full product preview and is the indexable page. The matching /go/{slug}/ page points its canonical link there. Once catalog checkout is on, /go/{slug}/ becomes the indexable page and the canonical link reverses. Entries without a full preview carry noindex. The XML sitemap lists only canonical pages.
- In vercel.json, list each redirect source with and without a trailing slash. Vercel adds the slash before it checks redirects, so the version without it never matches on its own.
- Product covers are served as -320.webp and -640.webp files. After replacing a cover PNG, regenerate both sizes. Covers, icons, and logos are cached for a week, so use a new filename when one changes.
- Use lowercase, hyphen-separated words and a trailing slash. Keep slugs stable after publication.
- Use /products/{slug}/ for a product's catalog entry, /go/{slug}/ for campaign traffic and /resources/{slug}/ for an open guide.
- Use /legal/{policy}/ for policies. Link to the same canonical policy from the footer, product funnels and checkout wherever applicable.
- Preserve legacy URLs with explicit permanent redirects after making an inventory of ads, emails, backlinks, and customer delivery links. Maintain UTM parameters during redirects.
- The source catalog’s 46 consumer entries are based on the portfolio blueprint, including planned memberships and guided programs. Institutional entries 47–50 are omitted. Confirm the name, availability, format, file contents, sales restrictions, pricing and enrollment flow for every entry before launch. The spreadsheet and roommate pack have separate catalog references. Their purchase and ownership rules must reflect the actual bundle configuration.
- Each funnel route currently shows product information and support links. Offer copy, checkout, delivery and campaign measurement are implementation work for the funnel phase.
- Policy destinations show the requested placeholders for privacy, terms, refunds and digital delivery. The footer shows Facebook and Pinterest placeholders as plain text until the official URLs are supplied. The educational disclaimer is drafted. Publish reviewed policy text matching the actual data and fulfillment architecture. Add separate subscription and cancellation information before selling recurring plans.

## Email signup configuration

The form uses the Vercel function at /api/subscribe. It creates pending Mailchimp members and asks visitors to confirm by email. Existing members are given the same generic confirmation screen and are not overwritten or automatically resubscribed. Validate the consent and rejoin experience for unsubscribed users in Mailchimp before release.

Use .env.example as the settings reference. Set MAILCHIMP_API_KEY and MAILCHIMP_AUDIENCE_ID in Vercel. Set SIGNUP_ORIGIN to the exact origin for the environment you are testing. Publish the real privacy policy before enabling ENABLE_EMAIL_SIGNUP. Configure the Mailchimp audience for double opt-in and set up a welcome email after confirmation. Put the approved 25-Day Checklist PDF delivery link in that welcome email. Keep the PDF outside the website build. Confirm the sender, unsubscribe link, and a real inbox delivery before enabling signup. Existing contacts can request a copy from support and are not silently resubscribed. Configure rate limiting for the public signup endpoint before sending campaign traffic. Test fresh subscribers and existing contacts, including inactive and unsubscribed addresses. A live Mailchimp account has not been used by this build.

## What replaces Systeme.io

| Capability | Proposed owner | What still needs building or configuring |
| --- | --- | --- |
| Website, campaign pages and APIs | Vercel project and a Git repository | Preview and production environments, environment variables, domain configuration, redirects and staged releases. |
| Domain and DNS | Existing Namecheap account | Export current DNS settings. Add Vercel's web records at cutover. Preserve MX, sender authentication and other mail-related records. |
| One-time purchases and recurring billing | Existing Stripe account | Create and map approved Stripe Products and Prices. Build Checkout Session creation, verified webhook handling, reconciliation, test mode purchases, and customer billing access for subscriptions. Confirm accepted payment methods and tax handling before launch. |
| Order and entitlement records | Managed Postgres, or equivalent durable database | Store orders, refunds, product ownership and processed Stripe events. Fulfill once per paid purchase even if Stripe retries or delivers events out of order. |
| Downloads and course access | Private file storage and account/access system | Use protected files and expiring download links or authenticated access. Add customer sign-in and course/account permissions where the product requires them. Keep course workbook entries device-local per course requirements. |
| Marketing email and consent | Existing Mailchimp account | Migrate active subscribers and suppression records accurately. Configure confirmed opt-in, list preferences, verified sending domain, and approved automations. |
| Order and access email | A transactional email provider | Use a service such as Postmark or Mailchimp Transactional for operational email. Keep purchased access available regardless of marketing preferences. Test delivery and support resend. |
| Support and internal operations | Existing support mailbox plus runbooks | Set up order lookup, refunds, access recovery, escalation, and basic error alerts. |
| Analytics and paid attribution | Vercel-compatible analytics plus ad platform integrations as approved | Define events and consent controls. Count confirmed signups and paid orders rather than clicks. Validate event deduplication and reconcile against Stripe. |

Before switching off the old system, inventory legacy URLs, products, purchases, downloads, subscribers with consent status, unsubscribes, automations, domain records, and active ad links. Preserve access for existing customers and maintain the old delivery path until replacement access is verified. Rehearse the move with one complete email journey and a controlled purchase and refund. Switch the website on Namecheap only after checking that the new host, mail and redirects behave as intended.

## Source map

- `content/catalog.json` holds catalog entries and stable slugs.
- `content/site.mjs` holds resource and legal scope copy.
- `build.mjs` renders static pages, metadata and the page specification.
- `assets/tokens.css` is the unmodified brand palette and token file. The navigation lockup, favicon, icons and four cover designs come from the supplied brand kit. Inter is self-hosted, with its license in assets/inter-OFL.txt.
- `api/subscribe.js` is the server-side Mailchimp signup handler.

## Funnel URL convention

Use /go/{offer-slug}/ for a campaign entry page. Keep offer slugs stable and use child routes for funnel-specific states such as /go/{offer-slug}/check-your-inbox/ and /go/{offer-slug}/try-again/. Keep catalog entries at /products/{slug}/. The checklist is the first implemented lead funnel. Its route constants are shared by the page builder and Mailchimp handler in content/funnel-routes.mjs.

Use the canonical funnel URL in campaign links. Campaign UTMs can be appended to that URL. This build does not collect attribution or install ad tracking. Future campaigns should point to their own offer slug rather than creating duplicate landing pages for every traffic source.
