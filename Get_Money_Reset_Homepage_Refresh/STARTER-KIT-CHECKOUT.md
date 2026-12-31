# Frugal Living Starter Kit checkout

The free checklist still uses Mailchimp. Its inbox and thank-you pages link to the optional $7.95 USD Starter Kit at /go/frugal-living-starter-kit/. Buying the workbook does not affect free checklist delivery.

## Set up a Vercel Preview deployment

1. Use this package’s Vercel_Source as the Vercel project root. Run npm ci and npm run build locally if you want to verify the source before pushing.
2. Create or connect a **private** Vercel Blob store. Upload the approved 25-page GMR-1006 PDF there. Copy the blob pathname into STARTER_KIT_BLOB_PATH. Keep the workbook out of Git and the public assets folder.
3. Add the following Preview environment variables and redeploy.

| Variable | Value |
| --- | --- |
| ENABLE_STARTER_KIT_CHECKOUT | true |
| CHECKOUT_ORIGIN | Exact preview origin with https:// and no trailing slash |
| STRIPE_SECRET_KEY | Stripe test-mode secret key, recorded as sensitive |
| BLOB_READ_WRITE_TOKEN | Token for the private Blob store, recorded as sensitive |
| STARTER_KIT_BLOB_PATH | Exact pathname of the uploaded approved PDF |

The code creates one-time Stripe Checkout Sessions for one workbook at 795 US cents. Checkout currently accepts cards. The server sets the SKU, amount, and currency. Keep any Stripe receipt settings under your business account. Confirm your tax configuration before enabling production. The current session does not enable Stripe Tax.

## Run a test purchase

- Request the free checklist as usual and confirm that the inbox and thank-you pages offer the Starter Kit while the free PDF still arrives separately.
- Open the Starter Kit offer and complete a Stripe test-mode card payment. Confirm that the payment return opens the download page and the PDF opens correctly.
- Try the download endpoint in a fresh browser without making a purchase. It should go to checkout help. Refund the test payment and verify the original browser can no longer download through the endpoint.
- Cancel a checkout and confirm it returns to the Starter Kit. Check the failure and support paths as well.

## Access and support

The Stripe return verifies the Checkout Session and sets a secure browser cookie. Each download checks the paid session, product, amount, currency, purchase window, and charge status again. Download access through this flow lasts seven days from Checkout Session creation. Buyers should save a copy. The PDF is streamed through the server and the private Blob URL is never sent to the browser.

Customers who lose access or close Stripe before returning can contact support. Verify their order in Stripe before helping with delivery. Once operations/EMAIL-SETUP.md is complete, a Stripe webhook also emails each buyer a download link through Resend, even if they never return to the site. There are no customer accounts.

After the test purchase and support recovery check pass, configure the Production variables with the live Stripe key, the production private store settings, and https://www.getmoneyreset.com as CHECKOUT_ORIGIN. Redeploy and run a controlled live purchase before sending customers to the offer.

## References

- Stripe Checkout fulfillment: https://docs.stripe.com/checkout/fulfillment
- Vercel Blob SDK: https://vercel.com/docs/vercel-blob/using-blob-sdk

## Optional budgeting spreadsheet

Upload the approved GMR-1007 Excel workbook to the same private Blob store. Set `STARTER_KIT_SPREADSHEET_BLOB_PATH` to its exact pathname in the deployment environment and redeploy. The site then offers an unchecked $3.95 USD add-on on the Starter Kit page. Stripe charges $7.95 without it or $11.90 with it. Verify both in Stripe test mode before enabling the offer in Production. Only an eligible order that includes GMR-1007 can download the spreadsheet. Keep the workbook out of the source repository and public site assets.

## Complete Personal Budgeting System

Upload GMR-1008_Budgeting_System_Workbook_V3.pdf and GMR-1008_Budgeting_System_Spreadsheet_V3.xlsx to the same private Blob store. Keep `Workbook_V3` in the PDF's name: the site shows the 21-page wording only when that file is connected. Set BUDGETING_SYSTEM_WORKBOOK_BLOB_PATH and BUDGETING_SYSTEM_SPREADSHEET_BLOB_PATH to their exact pathnames, and BUDGETING_SYSTEM_PRICE_CENTS to the approved one-time USD price in cents. Set all three for the deployment environment, then redeploy. The offer stays unavailable until configured.

After buying the Starter Kit, the buyer sees their original download options followed by the optional offer. The offer opens a separate Stripe Checkout. The offer page, /go/complete-personal-budgeting-system/, is a complete sales page that anyone can buy from, so use it for ads and emails. The system is also sold at /products/complete-personal-budgeting-system/, which is the page search engines list. No Starter Kit purchase is required on either page. Stripe metadata `offer_placement` is `direct` for the product page, `funnel` for the /go/ page, and `starter_kit_post_purchase` when a Starter Kit buyer orders from the /go/ page in the same browser. Skipping or canceling leaves the original order available. Completing the second checkout unlocks both GMR-1008 files without replacing the Starter Kit's access cookie.

In a Stripe test environment, buy the Starter Kit, open the offer, cancel and verify the original download still works. Then complete the second checkout and test both downloads. Verify that a fresh browser and a Starter Kit-only buyer cannot access the GMR-1008 files. The existing return-page and support recovery model applies.

### Roommate Toolkit after the Budgeting System

The Budgeting System download page shows the optional Toolkit after both offers are configured. The Toolkit uses a separate Stripe checkout. It requires a verified Budgeting System purchase in the same browser. Skipping returns to the Budgeting System files, and an existing Toolkit purchase in that browser opens Order Status.

Set `ROOMMATE_TOOLKIT_PRICE_CENTS` to the approved price in USD cents and `ROOMMATE_TOOLKIT_BLOB_PATH` to the exact private Blob pathname of the approved Toolkit PDF. Stripe records `budgeting_system_post_purchase` as the offer placement.
