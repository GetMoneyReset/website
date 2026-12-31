import { createHash } from 'node:crypto'
import catalog from '../content/catalog.json' with { type: 'json' }
import manifest from '../content/catalog-launch.json' with { type: 'json' }
const unassigned = catalog.filter(({ id }) => id >= 9 && id <= 36 && id !== 21 && id !== 24)
const extensions = new Set(['pdf', 'xlsx', 'zip', 'html'])
const pathIsValid = path => typeof path === 'string' && path.length <= 900 &&
  path.trim() === path && !/[?:#\\\u0000-\u001f\u007f]/.test(path) &&
  path.split('/').every(part => part && part !== '.' && part !== '..') &&
  extensions.has(path.split('.').at(-1)?.toLowerCase())

export const catalogProducts = unassigned.map(({ id, title, slug, family, format, summary }) => {
  const { cents, files } = manifest[id] ?? {}
  const approved = Number.isSafeInteger(cents) && cents >= 50 && cents <= 99999999 &&
    Array.isArray(files) && files.length > 0 && files.length <= 15 &&
    files.every(pathIsValid) && new Set(files).size === files.length
  return {
    id, name: title, slug, family, format, summary, sku: 'catalog-' + id, currency: 'usd', cents,
    files: approved ? files : [], approved,
    fileRevision: approved ? createHash('sha256').update(JSON.stringify(files)).digest('hex') : '',
    cookie: '__Host-gmr-catalog-' + id
  }
})

// A product goes on sale once its row in catalog-launch.json has both a price and its files. Rows left empty stay off sale.
// A half-finished row is a mistake, so the build stops and the last good version of the site stays up.
export const incompleteCatalogProducts = catalogProducts.filter(item => !item.approved &&
  (manifest[item.id]?.cents != null || manifest[item.id]?.files?.length > 0))
const catalogCheckoutOn = process.env.ENABLE_STARTER_KIT_CHECKOUT === 'true' && process.env.ENABLE_CATALOG_CHECKOUT !== 'false'
export const catalogOnSale = catalogCheckoutOn ? catalogProducts.filter(item => item.approved) : []

// Finds a product with files to deliver. It keeps working for past buyers when new orders are switched off.
export function catalogOffer(sku) {
  return catalogProducts.find(item => item.sku === sku && item.approved)
}
