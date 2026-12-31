# Get Money Reset order operations

| Purchase | Amount shown in USD | Files the order unlocks |
| --- | --- | --- |
| Free 25-Day Checklist | Free | Approved GMR-1001 V2 PDF, linked from the checklist delivery email |
| Frugal Living Starter Kit | $7.95 | GMR-1006 Starter Kit PDF |
| Starter Kit plus selected spreadsheet | $11.90 total | GMR-1006 PDF and GMR-1007 XLSX |
| Complete Personal Budgeting System | $24.95 | GMR-1008 V2 PDF and its own companion XLSX |
| Complete Roommate Toolkit | Approved price in ROOMMATE_TOOLKIT_PRICE_CENTS | Approved Toolkit PDF |

The $3.95 spreadsheet is unchecked by default and applies only to the Starter Kit checkout. The two optional post-purchase offers appear after the original download links. Each uses a separate checkout. The Budgeting System is also sold on its own at /products/complete-personal-budgeting-system/, with no earlier purchase needed. The Roommate Toolkit requires a verified Budgeting System purchase in the same browser. Refund or dispute status is verified before serving paid files. The Roommate Toolkit uses GMR-1024 as its Stripe metadata identifier, based on catalog entry 24. Set its approved price and private PDF pathname before enabling it.

## Customer support

1. Ask for the checkout email and order reference or receipt. Never request a card number or password. Find the order in the payment provider and verify the buyer, payment status, currency, total, and each line item.
2. For confirmed payment, resolve delivery through the original download flow or provide the files corresponding to the verified order in a direct support reply to the verified purchase address. Do not include unrelated products. Log the order ID, SKUs, time, and delivery outcome. The current website access window is seven days from Checkout Session creation.
3. For interrupted or failed payment, look up the payment before suggesting another attempt. A paid session can be recovered. If the payment is pending, wait for a definitive provider status. For an unpaid, canceled, or expired session, direct the customer to the original offer to retry.
4. For refunds, verify the order and apply the published refund policy. Check for an existing refund or dispute before initiating any action from the original provider. Record the refund reference, amount, affected line items, and confirmation sent to the buyer. The current download handler blocks a Checkout Session after any refund, including partial refunds. If a buyer retains rights to a nonrefunded item, support should verify it and deliver that item directly.
5. Checkout requests from the same rendered form and selections use a stable Stripe idempotency key. The verified session is the order reference and refreshes the same product-specific access cookie. Independent attempts, such as a new tab or reload, can create separate sessions. Avoid asking a buyer to retry until checking whether the first attempt was paid.

## Live PayPal verification

The Vercel implementation offers Stripe card checkout. Use a separately configured, authorized PayPal checkout for PayPal testing. Confirm the product mapping and disclosures on that checkout before payment. The account owner should submit the controlled payment. Record processor order and capture IDs, disclosed and actual USD amounts, customer email match, receipt arrival, every purchased and unpurchased file outcome, and failed/canceled/replayed outcomes. Redact personal details and credentials in shared evidence.

## Email delivery setup

Use the free checklist template in the Mailchimp delivery flow after confirmed signup and link only the approved free PDF. The paid templates below are ready for a verified-order send, either by support or a future transactional integration. Do not wire them to a marketing tag alone or attach all files to a generic paid email. The website can send these automatically through Resend after a Stripe webhook. Follow EMAIL-SETUP.md to turn that on and test it. Stripe receipts can remain separate from these delivery messages.
