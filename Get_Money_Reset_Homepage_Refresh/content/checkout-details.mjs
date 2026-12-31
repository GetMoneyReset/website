// What buyers see on the Stripe payment page, keyed by SKU. Stripe needs a PNG or JPG it can reach from the public site.
export const checkoutDetails = {
  'GMR-1006': { description: '25-page fillable or printable PDF workbook. Digital download.', image: '/assets/covers/01-frugal-living-starter-kit.png' },
  'GMR-1007': { description: 'Excel spreadsheet (.xlsx) for spending, bills, savings, and debt. Digital download.', image: '/assets/covers/advanced-budgeting-and-savings-spreadsheet.png' },
  'GMR-1008': { description: '16-page fillable PDF workbook and a six-month Excel spreadsheet. Digital download.', image: '/assets/covers/complete-personal-budgeting-system.png' },
  'GMR-1024': { description: 'Room for Rent flyer and roommate agreement template in one PDF. Digital download.', image: '/assets/covers/02-roommate-toolkit.png' }
}
export const refundNote = 'You pay once. There’s no subscription. If it’s not for you, email us within 14 days for a refund. After you pay, you’ll go back to our site to download your files.'

// Section 14 of the refund policy covers a course only when its offer says so. Confirm that before promising refunds on one.
export const isCourse = ({ family, format = '' }) => family === 6 || /course|lessons/i.test(format)
const approvedCovers = { 12: '03-meal-system', 28: '04-30-day-money-reset' }
export const detailsFor = item => checkoutDetails[item.sku] ?? (item.id
  ? { description: `${item.summary} Digital download.`, image: `/assets/covers/${approvedCovers[item.id] ?? item.slug}.png` } : undefined)
