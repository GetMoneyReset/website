const tool = document.querySelector('[data-resource]')
const button = tool.querySelector('button')

if (button) {
  const result = tool.querySelector('[role="status"]')
  const fields = [...tool.querySelectorAll('select, input')]
  const usd = new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD'})
  const scorecardSteps = [
    'List every bill due before your next payday, with its due date and amount.',
    'Look through one week of spending and sort it into a few categories.',
    'Write down what money you could use in an emergency, then pick a small amount to start saving.'
  ]

  const scorecard = tool.dataset.resource === 'scorecard'
  // Accept amounts the way people type them, such as $1,200.50.
  const readEntry = field => scorecard ? field.value : field.value.replace(/[$%\s]/g, '').replace(/,(?=\d{3}(?:\D|$))/g, '')
  const isValid = (value, field) => scorecard ? Boolean(value)
    : field.dataset.kind === 'count' ? /^[1-9]\d{0,3}$/.test(value)
      : field.dataset.kind === 'percent' ? /^\d{1,3}(?:\.\d{1,3})?$/.test(value) && Number(value) <= 100
        : /^\d{1,9}(?:\.\d{1,2})?$/.test(value)

  function getResult() {
    const entries = fields.map(readEntry)
    const allValid = entries.every((value, index) => isValid(value, fields[index]))
    if (scorecard) {
      if (!allValid) return 'Choose an answer for each statement.'
      const next = entries.findIndex(value => value !== 'yes')
      return next === -1 ? 'You’re in good shape. Pick a day next week to check your bills, spending, and savings again.' : scorecardSteps[next]
    }

    if (!allValid) {
      if (tool.dataset.resource === 'savings') return 'Enter a dollar amount in the first two fields, and a whole number of 1 or more in the last one.'
      if (tool.dataset.resource === 'debt') return 'Enter dollar amounts for the balance and payment, and a rate from 0 to 100, such as 24.99.'
      return 'Enter a dollar amount in each field, such as 25.00. Enter 0 if there’s nothing for that field.'
    }
    const cents = entries.map(value => Math.round(Number(value) * 100))
    if (tool.dataset.resource === 'payday') {
      const remainder = cents[0] - cents[1] - cents[2]
      if (remainder < 0) return `You’re ${usd.format(-remainder / 100)} short before payday. Double-check the amounts and due dates first, then see whether any payment can move.`
      return `You have ${usd.format(remainder / 100)} left until payday after these costs.`
    }

    if (tool.dataset.resource === 'savings') {
      const remaining = cents[0] - cents[1]
      const times = Number(entries[2])
      if (cents[0] === 0) return 'Enter the amount you need to see how much to set aside.'
      if (remaining <= 0) return `You’ve reached this goal. You have ${usd.format(cents[1] / 100)} saved toward ${usd.format(cents[0] / 100)}.`
      return `Set aside ${usd.format(Math.ceil(remaining / times) / 100)} each time. You have ${usd.format(remaining / 100)} left to save${times === 1 ? '.' : ` over ${times} times.`}`
    }

    if (tool.dataset.resource === 'debt') {
      const [start, , payment] = cents
      const monthlyRate = Number(entries[1]) / 1200
      if (start === 0) return 'Enter the balance you owe to see an estimate.'
      if (payment <= Math.round(start * monthlyRate)) return `This payment wouldn’t bring the balance down. The first month’s interest is about ${usd.format(Math.round(start * monthlyRate) / 100)}. Try a higher amount, or ask your lender what options it offers.`
      let balance = start
      let interest = 0
      let months = 0
      while (balance > 0 && months < 600) {
        const charge = Math.round(balance * monthlyRate)
        interest += charge
        balance = Math.max(0, balance + charge - payment)
        months++
      }
      if (balance > 0) return 'At this payment, it would take more than 50 years to pay off. Try a higher amount to see the difference.'
      const years = Math.floor(months / 12)
      const span = months >= 24 ? ` (${years} years${months % 12 ? ` and ${months % 12} ${months % 12 === 1 ? 'month' : 'months'}` : ''})` : ''
      return `Paid off in about ${months} ${months === 1 ? 'month' : 'months'}${span}. Estimated interest: ${usd.format(interest / 100)}.`
    }

    if (tool.dataset.resource === 'split') {
      const [cost, yours, theirs] = cents
      if (cost === 0) return 'Enter a shared cost to compare the two ways to split it.'
      if (yours + theirs === 0) return 'Enter take-home pay for at least one person to compare the two ways to split it.'
      const half = Math.ceil(cost / 2)
      const yourShare = Math.round(cost * (yours / (yours + theirs)))
      const even = half * 2 === cost ? `${usd.format(half / 100)} each` : `${usd.format(half / 100)} and ${usd.format((cost - half) / 100)}`
      return `Even split: ${even}. By income: you pay ${usd.format(yourShare / 100)} and they pay ${usd.format((cost - yourShare) / 100)}.`
    }

    const total = cents.reduce((sum, amount) => sum + amount, 0)
    if (total === 0) return 'Total entered: $0.00. Enter at least one amount to see your result.'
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
      if (isValid(readEntry(field), field)) field.removeAttribute('aria-invalid')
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
