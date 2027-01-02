import { optOutKey, pixelBlocked } from './meta-pixel.js'

const status = document.querySelector('#ad-choice-status')
const button = document.querySelector('#ad-choice')

function show() {
  const reason = pixelBlocked()
  status.textContent = {
    '': 'Ad tracking is on in this browser.',
    choice: 'Ad tracking is off in this browser.',
    signal: 'Ad tracking is off. Your browser sends a Global Privacy Control signal, and we follow it.',
    region: 'Ad tracking is off where you are.'
  }[reason]
  button.hidden = reason === 'signal' || reason === 'region'
  button.textContent = reason ? 'Turn ad tracking on' : 'Turn ad tracking off'
}

button.addEventListener('click', () => {
  try {
    if (pixelBlocked()) localStorage.removeItem(optOutKey)
    else {
      localStorage.setItem(optOutKey, '1')
      for (const name of ['_fbp', '_fbc']) {
        for (const domain of ['', '; domain=.' + location.hostname.split('.').slice(-2).join('.')]) document.cookie = `${name}=; path=/; max-age=0${domain}`
      }
    }
    show()
  } catch {
    status.textContent = 'Your browser won’t let us save this choice, so ad tracking stays off.'
    button.hidden = true
  }
})
show()
