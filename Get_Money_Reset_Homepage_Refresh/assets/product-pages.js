// Adds up the sample receipt on the Subscription Audit page. Nothing is saved or sent.
const receipt = document.querySelector('[data-receipt]')
const boxes = [...receipt.querySelectorAll('input')]
const dollars = amount => '$' + amount.toLocaleString('en-US')
const all = boxes.reduce((sum, box) => sum + Number(box.value), 0)
const saved = receipt.querySelector('[data-receipt-saved]')
const start = saved.textContent
receipt.addEventListener('change', () => {
  const total = boxes.filter(box => box.checked).reduce((sum, box) => sum + Number(box.value), 0)
  receipt.querySelector('[data-receipt-total]').textContent = dollars(total)
  saved.textContent = total === all ? start : `Canceling those would save ${dollars(all - total)} a year.`
})
receipt.classList.add('is-ready')
