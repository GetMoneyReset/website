const message = document.querySelector('#order-message')
const list = document.querySelector('#order-files')
const retry = document.querySelector('#order-retry')

async function checkOrder() {
  retry.disabled = true
  message.textContent = 'Checking this browser for purchases…'
  try {
    const response = await fetch('/api/order-status', { cache: 'no-store' })
    if (!response.ok) throw new Error('Order verification unavailable')
    const { files, lookupIncomplete } = await response.json()
    list.replaceChildren(...files.map(file => {
      const item = document.createElement('li')
      const link = document.createElement('a')
      link.href = file.href
      link.textContent = 'Download ' + file.name
      item.append(link)
      return item
    }))
    list.hidden = files.length === 0
    retry.hidden = !lookupIncomplete && files.length > 0
    message.textContent = lookupIncomplete
      ? 'Some purchases could not be checked. Try again or open Download help.'
      : files.length
        ? 'Your verified purchases are ready to download.'
        : 'We couldn’t find a purchase in this browser. If you’ve paid, use Download help before trying checkout again.'
  } catch {
    message.textContent = 'We couldn’t check for purchases right now. Try again or open Download help.'
    retry.hidden = false
  } finally {
    retry.disabled = false
  }
}

retry.addEventListener('click', checkOrder)
checkOrder()
