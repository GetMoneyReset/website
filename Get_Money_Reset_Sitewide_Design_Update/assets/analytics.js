import { inject } from './vercel-analytics.mjs'

inject({
  mode: 'production',
  scriptSrc: document.querySelector('script[data-analytics-script]')?.dataset.analyticsScript
})
