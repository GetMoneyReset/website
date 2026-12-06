# Checkout evidence

Local API-handler tests using simulated Stripe responses. The Toolkit used an illustrative $12.00 test price. No payments, emails, or private storage reads were made.

- PASS. Starter Kit alone produced a 795-cent Stripe line item and no add-on.
- PASS. Selected add-on produced a second 395-cent item for 1,190 cents total. Repeated submission sent the same Stripe idempotency key.
- PASS. Toolkit checkout required a Starter Kit purchase, returned to the offer on cancel, and issued a separate Toolkit cookie on verified payment.
- PASS. Budgeting System used a separate 2,495-cent checkout and the correct download page.
- PASS. Unpurchased items, unpaid sessions, incorrect amounts, refunded orders, and rejected checkout creation fell back to support before file access.

## Live status

Pending: PayPal capture and disclosures, actual payment record and customer email, inbox delivery, file access from private Blob, failed and interrupted provider payments, and duplicate test in the provider dashboard.
