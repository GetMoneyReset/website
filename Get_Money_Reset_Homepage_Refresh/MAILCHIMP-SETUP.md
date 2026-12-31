# Connect the 25-Day Checklist to Mailchimp

The intended journey is signup → confirm by email → receive a separate checklist delivery email. The website submits the address as pending. Mailchimp sends the confirmation and runs the delivery automation after the contact subscribes.

## In Mailchimp

1. Choose the existing Get Money Reset marketing audience. Record its **Audience ID** from Audience → More options → Audience settings. Keep your existing unsubscribe history and audience preferences.
2. Create a Marketing API key under Profile → Extras → API keys → Create A Key. Name it Get Money Reset – Vercel, generate it, and copy the full value immediately. Save it directly in Vercel’s environment settings as a sensitive variable. Keep the key out of the repository and chat.
3. Verify the sender address and configure the confirmation message for the audience. Check that the email-only signup matches the audience’s required fields.
4. Create an automation that starts when a contact subscribes to this audience and sends the checklist delivery email. Filter the entry to contacts with the `GMR 25-Day Checklist` tag that the website sets. Start the flow on subscription so delivery follows confirmation. Keep this delivery flow separate from `GMR | NURTURE | FREE-CHECKLIST`. As its last step, add the tag `GMR | PRODUCT | FREE-CHECKLIST`, which starts that nurture flow.
5. In the flow, add a Send email action with no delay. In the email editor, link the button to the approved GMR-1001 V2 checklist PDF (use the File link option to upload or select it in Mailchimp). Use a delivery URL accessible to the recipient and keep the PDF out of the public website build. Open the link in a private window to confirm it opens the intended version. A normal file link can be forwarded.
6. Preview the email, activate the flow when ready to test, and keep Mailchimp’s unsubscribe and business-identification content in the footer. No campaign send is needed to test the automation with a fresh address once configured.

### Redirect after email confirmation

In Mailchimp, open **Forms → Other forms → Form builder → Manage forms**. Select the relevant audience, then select **Confirmation thank you page** in **Forms and response emails**. Enter your deployed thank-you URL in the redirect field and save:

`https://www.getmoneyreset.com/go/25-day-checklist/thank-you/`

Mailchimp’s default confirmation page has a “Continue to website” button that opened `/1eac6830/`. `vercel.json` sends that address to the thank-you page. Keep the redirect until the audience’s website URL is corrected.

Use the reachable preview host during testing if production is not ready. This setting can affect other opt-ins to the same audience. If the audience also serves unrelated signup flows, keep its generic Mailchimp confirmation page until you choose a shared destination or can isolate this funnel. The Vercel form already redirects to `/go/25-day-checklist/check-your-inbox/` after submission. Opening the thank-you URL by itself does not confirm an address or trigger delivery.

### Checklist delivery email

**Subject:** Your Get Money Reset 25-Day Checklist

**Preview text:** Open your PDF and choose one spending task to try.

Thanks for signing up for Get Money Reset. Your 25-Day Checklist is ready.

[Open the 25-Day Checklist PDF]

Start with one task that fits your week. The checklist is yours to work through at your own pace.

If the link won’t open, reply to this email or write to operations@getmoneyreset.com.

The Get Money Reset Team

Use a monitored reply-to address if you retain the invitation to reply.

## In Vercel

Set these variables for the deployment environment in Project Settings → Environment Variables, then redeploy.

| Variable | Value |
| --- | --- |
| MAILCHIMP_API_KEY | Mailchimp Marketing API key. Save as sensitive. |
| MAILCHIMP_AUDIENCE_ID | ID of the selected Mailchimp audience. |
| SIGNUP_ORIGIN | Exact lowercase site origin, including HTTPS and with no trailing slash, such as https://www.getmoneyreset.com. Use the actual stable preview origin when testing. |
| ENABLE_EMAIL_SIGNUP | true when ready to test. Keep false while preparing the production privacy page and delivery. |

The feature flag is read at build time to render the form and at runtime to accept requests. Vercel applies environment variable changes on a new deployment.

## Live acceptance test

Use a fresh, owner-controlled inbox. Visit /go/25-day-checklist/, submit the email, and verify the Mailchimp contact is pending. Open the confirmation email, confirm, verify the contact becomes subscribed and lands on the configured thank-you page, then open the separate delivery email and its PDF. Use a different signup source to verify contacts without the checklist tag do not enter this flow. Repeat with a subscribed address and a previously unsubscribed address to verify neither is silently changed. For a previously subscribed visitor who needs another copy, the confirmation page gives the support email.

## Verification status

The request handler was tested locally with mocked Mailchimp responses. The actual audience, confirmation message, automation, sending domain, and inbox delivery require account access and a deployment.
