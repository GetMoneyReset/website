# Coordinated 36-product release

The catalog contains six free resources and 30 paid offers. The four existing paid offers are the Starter Kit, spreadsheet add-on, Budgeting System, and Roommate Toolkit. The other 26 use the shared catalog checkout.

- For each of the 26 entries in content/catalog-launch.json, enter the approved one-time USD price in cents and an array containing every private Blob pathname included in the order. The row keys are catalog IDs from content/catalog.json. Bundles list their complete approved file set and may reuse paths from individual products.
- Use versioned Blob pathnames. Keep the purchase file list in its original order and keep the files available during the access window. Changing the path list invalidates browser access for older orders for that item. Support can recover those orders after verification.
- Configure the four original offers using the existing Production environment settings. The Budgeting System follows the Starter Kit and the Toolkit follows the Budgeting System.
- Before switching on catalog checkout, run `node operations/check-launch.mjs --verify-blob` with deployment-equivalent environment variables. The command checks for missing configuration and opens every distinct paid file in private storage. It does not print credentials.
- Set ENABLE_CATALOG_CHECKOUT to true for the coordinated release. A build with incomplete entries is rejected. Verify all six free paths as well. The checklist uses the existing email delivery setting and the other free tools and guide are available on the site.
- Test each approved catalog price, the Stripe payment receipt, the correct files in Order Status, and stalled or canceled checkout. Record an owner for support and verify product-specific recovery for interrupted payments. Validate each bundle's file list with a test checkout.

The checkout returns buyers to the existing Order Status page. Browser access lasts seven days. Automatic branded fulfillment emails, webhook-backed delivery, durable cross-device order recovery, and independent marketing opt-in for the emailed checklist are still pending. Configure and test those before marking the full release ready.

## Product-by-product mapping

| Catalog ID | Product | Delivery configuration |
| --- | --- | --- |
| 1 | 25-Day Checklist | Free checklist email workflow |
| 2 | The Financial Reset Scorecard | Free browser tool |
| 3 | Where Is My Money Going? | Free browser tool |
| 4 | The Grocery Savings Quickstart | Free browser tool |
| 5 | The Next-Payday Survival Planner | Free browser tool |
| 6 | Frugal Living Starter Kit | STARTER_KIT_BLOB_PATH |
| 7 | Advanced Budgeting & Savings Spreadsheet | STARTER_KIT_SPREADSHEET_BLOB_PATH |
| 8 | Complete Personal Budgeting System | BUDGETING_SYSTEM_WORKBOOK_BLOB_PATH and BUDGETING_SYSTEM_SPREADSHEET_BLOB_PATH |
| 9 | Bill Calendar & Payment Organizer | Catalog manifest row 9 |
| 10 | Irregular Income Budgeting Toolkit | Catalog manifest row 10 |
| 11 | Subscription & Recurring Expense Audit Kit | Catalog manifest row 11 |
| 12 | The Money Reset Meal System | Catalog manifest row 12 |
| 13 | The 30-Day Spending Reduction Challenge | Catalog manifest row 13 |
| 14 | The Household Savings Toolkit | Catalog manifest row 14 |
| 15 | Emergency Fund Builder | Catalog manifest row 15 |
| 16 | Sinking Funds & Major Purchases Planner | Catalog manifest row 16 |
| 17 | Complete Expense Reduction Bundle | Catalog manifest row 17 |
| 18 | Debt Organization Starter Kit | Catalog manifest row 18 |
| 19 | Debt Payoff Planning System | Catalog manifest row 19 |
| 20 | Credit Understanding & Improvement Course | Catalog manifest row 20 |
| 21 | Debt Negotiation & Financial Hardship Resource Guide | Free guide on website |
| 22 | Credit & Debt Foundations Bundle | Catalog manifest row 22 |
| 23 | Roommate Inquiry Flyer & Roommate Contract Pack | Catalog manifest row 23 |
| 24 | Complete Roommate Toolkit | ROOMMATE_TOOLKIT_BLOB_PATH |
| 25 | Rent & Housing Cost Optimizer | Catalog manifest row 25 |
| 26 | Shared Household Finance System | Catalog manifest row 26 |
| 27 | Moving & Renting Financial Planner | Catalog manifest row 27 |
| 28 | 30-Day Money Reset | Catalog manifest row 28 |
| 29 | The 7-Day Financial Organization Intensive | Catalog manifest row 29 |
| 30 | Financial Foundations Masterclass | Catalog manifest row 30 |
| 31 | Household Financial Management Program | Catalog manifest row 31 |
| 32 | The Complete Money Reset Learning Bundle | Catalog manifest row 32 |
| 33 | Investing Fundamentals for Beginners | Catalog manifest row 33 |
| 34 | Retirement Planning Fundamentals | Catalog manifest row 34 |
| 35 | Financial Planning for Major Life Changes | Catalog manifest row 35 |
| 36 | Financial Protection & Fraud Prevention Toolkit | Catalog manifest row 36 |
