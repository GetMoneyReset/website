// Order email copy, keyed by SKU. It follows operations/EMAILS.md. Products from the catalog use the general wording below.
export const orderEmails = {
  'GMR-1006': {
    subject: 'Your Frugal Living Starter Kit', preview: 'Download your workbook and save a copy.', title: 'Your Starter Kit is ready',
    body: 'Thanks for your order. Download the workbook and save it to your device. Start by reviewing one spending category you can do something about this week.',
    files: ['Frugal Living Starter Kit (PDF)']
  },
  'GMR-1007': {
    body: 'Your order includes the budgeting spreadsheet too. Open it in Excel and start with the Monthly Budget tab, then add what you spend to the Expense Tracker.',
    files: ['Advanced Budgeting & Savings Spreadsheet (Excel)']
  },
  'GMR-1008': {
    subject: 'Your Complete Personal Budgeting System', preview: 'Your workbook and spreadsheet are ready.', title: 'Your budgeting system is ready',
    body: 'Thanks for your order. Save both files. Start with the workbook, then open the spreadsheet to add your first monthly plan.',
    files: ['Budgeting workbook (PDF)', 'Six-month spreadsheet (Excel)']
  },
  'GMR-1024': {
    subject: 'Your Complete Roommate Toolkit', preview: 'Download the PDF before you start looking for a roommate.', title: 'Your Roommate Toolkit is ready',
    body: 'Thanks for your order. Save the PDF to your device. Use it to describe your room and to agree on bills and house rules.',
    files: ['Roommate Toolkit (PDF)']
  }
}
export const catalogEmail = name => ({
  subject: `Your order: ${name}`, preview: 'Your files are ready to download.', title: 'Your order is ready',
  body: `Thanks for buying ${name}. Download your files and save a copy to your device.`, files: [name]
})
