# Checklist funnel tracking

Send campaign traffic to /go/25-day-checklist/ with lower-case URL tags. For example, use ?utm_source=meta&utm_medium=paid_social&utm_campaign=checklist_launch&utm_content=creative_a. The site accepts utm_source, utm_medium, utm_campaign, utm_content and utm_term. Use letters, numbers, periods, hyphens and underscores, up to 80 characters per value. Keep personal information out of tags.

| Where | What to look for |
| --- | --- |
| Mailchimp | New contacts get the existing GMR 25-Day Checklist tag and a GMR Checklist Source tag. Supported source labels are direct, meta, facebook, instagram, pinterest, email, mailchimp, website and other. Existing contacts retain their existing status and tags. |
| Stripe | Checkout Session and PaymentIntent metadata include funnel_id, utm_source and any other supplied UTM values. The offer_placement field distinguishes checklist_inbox from checklist_thank_you. |
| Direct paid entry | A visitor entering the Starter Kit without a checklist offer link has funnel_id=frugal-living-starter-kit. |

The checklist signup redirect and checkout cancel URL carry campaign parameters. A confirmation redirect without UTM values can recover them in the same browser tab while its session is active. A different tab, device or cleared session may lose the original UTM values. The checkout still records the checklist funnel and offer placement when the customer follows its offer link.

## Verification

The desktop and 390px mobile-width journeys were tested in Chrome using mocked Mailchimp and Stripe responses. The signup flow reaches the inbox instructions without entering checkout, and the optional paid path reaches mock checkout. The desktop thank-you route and mobile inbox route were both exercised. Live Mailchimp confirmation, delivery email and PDF link, Stripe test payment, and protected PDF delivery still need verification on a configured Vercel Preview deployment. See MAILCHIMP-SETUP.md and STARTER-KIT-CHECKOUT.md.
