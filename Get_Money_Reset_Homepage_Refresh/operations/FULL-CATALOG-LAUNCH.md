# Putting products on sale

Each product goes on sale by itself, as soon as its price and files are in place. The Starter Kit, spreadsheet, Budgeting System, and Roommate Toolkit use Vercel settings (see STARTER-KIT-CHECKOUT.md). The other 26 use content/catalog-launch.json.

1. Upload the approved files to the private Vercel Blob store. Use versioned pathnames, such as `bill-calendar/v1/GMR-1009.pdf`.
2. In content/catalog-launch.json, find the product's row by catalog ID. Set `cents` to the one-time USD price in cents and `files` to every private Blob pathname in the order. Bundles list their full set of files.
3. Run `node operations/check-launch.mjs --verify-blob` with production settings. It opens each paid file to confirm it's there and doesn't print credentials.
4. Push to main. The product page gets its order form, price, and "Available now" label, and the products page and suggestions update too.
5. Buy it once. Check the Stripe page, the download, and the order email.

An empty row stays off sale. A row with only a price or only files stops the build, so the last good version of the site stays live. To take every catalog product off sale, set `ENABLE_CATALOG_CHECKOUT` to `false`. Past buyers can still download.

Changing a product's file list ends browser and email access for people who already bought it, so support needs to send them the files. Access lasts seven days from checkout. Courses don't show the 14-day guarantee until the owner confirms it applies to them (refund policy, section 14).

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
