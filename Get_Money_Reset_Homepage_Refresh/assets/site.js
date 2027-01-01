const mobileMenu = document.querySelector('.nav-mobile')
mobileMenu?.addEventListener('click', event => {
  if (event.target.closest('a')) mobileMenu.open = false
})
mobileMenu?.addEventListener('keydown', event => {
  if (event.key === 'Escape' && mobileMenu.open) {
    mobileMenu.open = false
    mobileMenu.querySelector('summary').focus()
  }
})

const search = document.querySelector('.catalog-search')
if (search) {
  const input = search.querySelector('input')
  const status = search.querySelector('[role=status]')
  const groups = [...document.querySelectorAll('.catalog-group')].map(group => ({
    group,
    products: [...group.querySelectorAll('[data-product]')]
  }))
  const topics = document.querySelector('.topic-index')
  search.hidden = false

  input.addEventListener('input', () => {
    const query = input.value.trim().toLowerCase()
    const terms = query.split(/\s+/).map(word => word === 'groceries' ? 'grocery' : word)
    let matches = 0
    for (const { group, products } of groups) {
      let groupMatches = 0
      for (const product of products) {
        const text = (product.textContent + ' ' + product.dataset.product).toLowerCase()
        product.hidden = !terms.every(term => text.includes(term))
        if (!product.hidden) groupMatches++
      }
      group.hidden = groupMatches === 0
      matches += groupMatches
    }
    topics.hidden = Boolean(query)
    status.textContent = query
      ? (matches ? `${matches} matching ${matches === 1 ? 'product' : 'products'}` : 'No matches. Try a broader term or clear the search.')
      : ''
  })
}

const spreadsheetDownload = document.getElementById('spreadsheet-download')
if (spreadsheetDownload && new URLSearchParams(location.search).get('spreadsheet') === '1') {
  spreadsheetDownload.hidden = false
}

for (const form of document.querySelectorAll('form[action="/api/starter-kit-checkout"]')) {
  const attempt = document.createElement('input')
  attempt.type = 'hidden'
  attempt.name = 'checkout_attempt'
  if (globalThis.crypto?.randomUUID) {
    attempt.value = globalThis.crypto.randomUUID()
    form.append(attempt)
  }
}

const kitTotal = document.getElementById('kit-total')
const orderBump = document.querySelector('#starter-kit-order [name="order_bump"]')
if (kitTotal && orderBump) {
  // The spreadsheet page links here with ?add=spreadsheet and shows the combined price on its button.
  if (new URLSearchParams(location.search).get('add') === 'spreadsheet') orderBump.checked = true
  function updateKitTotal() {
    const total = orderBump.checked ? kitTotal.dataset.withBump : kitTotal.dataset.base
    kitTotal.value = total + ' USD'
    for (const price of document.querySelectorAll('[data-order-total]')) price.textContent = total
  }
  orderBump.addEventListener('change', updateKitTotal)
  window.addEventListener('pageshow', updateKitTotal)
  updateKitTotal()
}

// On small screens, keep the price and a link to the order in view while the order form is off screen.
const buyBar = document.querySelector('[data-buy-bar]')
const buyTarget = buyBar && document.getElementById(buyBar.dataset.buyBar)
if (buyTarget && 'IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    buyBar.hidden = entry.isIntersecting || (entry.boundingClientRect.top > 0 && !('early' in buyBar.dataset))
  }).observe(buyTarget.querySelector('button[type=submit]') ?? buyTarget)
}
