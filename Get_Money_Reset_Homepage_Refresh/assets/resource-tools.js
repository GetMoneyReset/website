const tool = document.querySelector('[data-resource]')
const button = tool.querySelector('button')

if (button) {
  const result = tool.querySelector('[role="status"]')
  const fields = [...tool.querySelectorAll('select, input')]
  const usd = new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD'})
  const scorecardSteps = [
    'List each bill due before your next payday, with the due date and amount.',
    'Review one week of transactions and group them into a few spending categories.',
    'Write down what cash you could use for an urgent cost and one way you could build a cushion.'
  ]

  const scorecard = tool.dataset.resource === 'scorecard'
  // Accept amounts the way people type them, such as $1,200.50.
  const readEntry = field => scorecard ? field.value : field.value.replace(/[$\s]/g, '').replace(/,(?=\d{3}(?:\D|$))/g, '')
  const isValid = value => scorecard ? Boolean(value) : /^\d{1,9}(?:\.\d{1,2})?$/.test(value)

  function getResult() {
    const entries = fields.map(readEntry)
    if (scorecard) {
      if (!entries.every(isValid)) return 'Choose an answer for each statement.'
      const next = entries.findIndex(value => value !== 'yes')
      return next === -1 ? 'You have a clear starting point. Pick a day to revisit your bills, spending, and cushion next week.' : scorecardSteps[next]
    }

    if (!entries.every(isValid)) {
      return 'Enter a dollar amount in each field, such as 25.00. Use 0 for a confirmed zero.'
    }
    const cents = entries.map(value => Math.round(Number(value) * 100))
    if (tool.dataset.resource === 'payday') {
      const remainder = cents[0] - cents[1] - cents[2]
      if (remainder < 0) return `Your listed costs exceed available cash by ${usd.format(-remainder / 100)}. Double-check due dates and amounts before deciding what to do next.`
      return `You have ${usd.format(remainder / 100)} left after the costs you listed.`
    }

    const total = cents.reduce((sum, amount) => sum + amount, 0)
    if (total === 0) return 'Total entered: $0.00. Check that your entries cover the same week.'
    const largest = cents.flatMap((amount, index) =>
      amount === Math.max(...cents) ? [fields[index].parentElement.textContent.trim()] : [])
    const share = largest.length === 1 ? ` That’s ${Math.round(Math.max(...cents) / total * 100)}% of the total.` : ''
    return `Total entered: ${usd.format(total / 100)}. Largest ${largest.length === 1 ? 'category' : 'categories'}: ${largest.join(', ')}.${share}`
  }

  button.disabled = false
  function showResult() {
    result.textContent = getResult()
    result.hidden = false
    for (const field of fields) {
      if (isValid(readEntry(field))) field.removeAttribute('aria-invalid')
      else field.setAttribute('aria-invalid', 'true')
    }
    const firstInvalid = fields.find(field => field.hasAttribute('aria-invalid'))
    ;(firstInvalid ?? result).focus()
  }
  button.addEventListener('click', showResult)
  tool.addEventListener('keydown', event => {
    if (event.key === 'Enter' && event.target.matches('input')) showResult()
  })
}
