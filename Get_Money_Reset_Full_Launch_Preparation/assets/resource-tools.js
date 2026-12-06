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

  function getResult() {
    const entries = fields.map(field => field.value.trim())
    if (tool.dataset.resource === 'scorecard') {
      if (entries.some(value => !value)) return 'Choose an answer for each statement.'
      const next = entries.findIndex(value => value !== 'yes')
      return next === -1 ? 'You have a clear starting point. Pick a day to revisit your bills, spending, and cushion next week.' : scorecardSteps[next]
    }

    if (entries.some(value => !/^\d{1,9}(?:\.\d{1,2})?$/.test(value))) {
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
    return `Total entered: ${usd.format(total / 100)}. Largest ${largest.length === 1 ? 'category' : 'categories'}: ${largest.join(', ')}.`
  }

  button.disabled = false
  button.addEventListener('click', () => {
    result.textContent = getResult()
    result.hidden = false
    result.focus()
  })
}
