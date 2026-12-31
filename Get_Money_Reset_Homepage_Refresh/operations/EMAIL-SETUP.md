# Email setup

- **Resend** sends order emails: the download link and order details after each payment.
- **Mailchimp** sends marketing and the free checklist.

The code is in place. Nothing is sent until the settings below exist in Vercel.

## 1. Resend

1. Create an account at resend.com and add the domain `getmoneyreset.com`.
2. Resend shows a few DNS records. Add them where the domain's DNS is managed. Add them next to the existing records and don't replace any mail records.
3. Wait until Resend shows the domain as verified.
4. Create an API key with sending access only, limited to this domain.

## 2. Stripe webhook

1. In Stripe's live mode, add a webhook endpoint with this exact address, including the last slash:
   `https://www.getmoneyreset.com/api/stripe-webhook/`
2. Choose two events: `checkout.session.completed` and `checkout.session.async_payment_succeeded`.
3. Copy the endpoint's signing secret. It starts with `whsec_`.

## 3. Vercel

Add these to the Production environment as sensitive variables, then redeploy.

| Variable | Value |
| --- | --- |
| RESEND_API_KEY | The Resend API key |
| STRIPE_WEBHOOK_SECRET | The signing secret from Stripe |

Optional: `ORDER_EMAIL_FROM` changes the sender. The default is `The Money Reset Team <noreply@getmoneyreset.com>`. Replies go to operations@getmoneyreset.com. MAILCHIMP_API_KEY and MAILCHIMP_AUDIENCE_ID are the same ones the checklist signup uses.

## 4. Test, then switch on the wording

1. Buy the Starter Kit. Check that the email arrives, that its button works on a different device, and that Stripe shows the webhook delivery as successful.
2. Set `ENABLE_ORDER_EMAILS` to `true` in Vercel and redeploy. The site then tells buyers they'll get an email, and order forms show an unchecked box for marketing emails.

## What Mailchimp gets

- Buyers who check the box join the audience as subscribed.
- Buyers who don't check it are never added. If they're already in the audience, they only get tags.
- People who unsubscribed stay unsubscribed.
- Tags: `GMR | STATUS | CUSTOMER`, `GMR | PRODUCT | FRUGAL-STARTER-KIT` (the product's name in your Mailchimp automations; see server/mailchimp.mjs), and `GMR | FAMILY | BUDGETING` (or SAVINGS, DEBT AND CREDIT, HOUSING, FINANCIAL EDUCATION, FINANCIAL GROWTH).

An active Mailchimp automation that starts on one of these tags will run for subscribed contacts. Review those automations before finishing step 3.
