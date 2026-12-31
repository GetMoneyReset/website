// Run with: npm test. Stripe and Blob storage are stand-ins, so no checkout is created.
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { after, beforeEach, test } from 'node:test'

const origin = 'https://www.getmoneyreset.com'
Object.assign(process.env, {
  CHECKOUT_ORIGIN: origin, STRIPE_SECRET_KEY: 'sk', ENABLE_STARTER_KIT_CHECKOUT: 'true', STARTER_KIT_BLOB_PATH: 'kit.pdf',
  BLOB_READ_WRITE_TOKEN: 'vercel_blob_rw_store_secret', VERCEL_BLOB_RETRIES: '0'
})
const { default: checkout } = await import('../api/starter-kit-checkout.js')
const { catalogOnSale } = await import('../server/catalog-checkout.mjs')

let created, missing
const sizes = JSON.parse(process.env.SIZES ?? '{}')
globalThis.fetch = async (url, options = {}) => {
  created = new URLSearchParams(options.body)
  return Response.json({ url: 'https://checkout.stripe.com/c/pay/cs_test_new' })
}
// The Blob library doesn't use the global fetch, so it talks to a small local server instead.
const storage = createServer((req, res) => {
  const path = new URL(req.url, 'http://localhost').searchParams.get('url')
  res.writeHead(path === missing ? 404 : 200, { 'content-type': 'application/json' })
  res.end(JSON.stringify(path === missing ? { error: { code: 'not_found', message: 'missing' } } :
    { url: 'https://store.example/' + path, pathname: path, size: sizes[path] ?? 1000, uploadedAt: new Date().toISOString() }))
})
await new Promise(resolve => storage.listen(0, '127.0.0.1', resolve))
process.env.VERCEL_BLOB_API_URL = `http://127.0.0.1:${storage.address().port}`
after(() => { storage.close(); storage.closeAllConnections() })
beforeEach(() => { created = undefined; missing = undefined })

async function order(offer) {
  const result = {}
  const res = { setHeader() {}, status(code) { result.code = code; return res }, end() {}, redirect(code, to) { Object.assign(result, { code, to }) } }
  await checkout({ method: 'POST', headers: { origin }, body: { offer } }, res)
  return result
}

test('every product on sale opens a checkout at its listed price', async () => {
  assert.ok(catalogOnSale.length > 0)
  for (const item of catalogOnSale) {
    assert.equal((await order(item.sku)).to, 'https://checkout.stripe.com/c/pay/cs_test_new')
    assert.equal(created.get('line_items[0][price_data][unit_amount]'), String(item.cents))
  }
})

test('a product with a missing file cannot be bought', async () => {
  for (const item of catalogOnSale) {
    created = undefined
    missing = item.files.at(-1)
    assert.notEqual((await order(item.sku)).to, 'https://checkout.stripe.com/c/pay/cs_test_new')
    assert.equal(created, undefined)
  }
})
