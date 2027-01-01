// Small examples on the product pages. Nothing typed or selected here is saved or sent.
const receipt = document.querySelector('[data-receipt]')
if (receipt) {
  // Adds up the sample receipt on the Subscription Audit page.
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
}

const yearly = document.querySelector('[data-yearly]')
if (yearly) {
  const price = yearly.querySelector('[data-yearly-price]')
  const times = yearly.querySelector('[data-yearly-times]')
  yearly.addEventListener('input', () => {
    const text = price.value.replace(/[$,\s]/g, '')
    const valid = /^(\d+\.?\d{0,2}|\.\d{1,2})$/.test(text)
    yearly.querySelector('[data-yearly-total]').textContent = valid
      ? (Math.round(Number(text) * 100) * Number(times.value) / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' })
      : 'Enter a price'
  })
}

const board = document.querySelector('[data-board]')
if (board) {
  // Shows the chosen day’s activity on the 30-Day Challenge page.
  board.addEventListener('change', ({ target }) => {
    board.querySelector('[data-day-note]').textContent = `Day ${target.value} · ${target.dataset.note}`
    board.querySelector('[data-day-task]').textContent = target.dataset.task
    board.querySelector('[data-day-what]').textContent = target.dataset.what
  })
}
