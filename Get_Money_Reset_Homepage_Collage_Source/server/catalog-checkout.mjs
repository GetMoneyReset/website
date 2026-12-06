import { createHash } from 'node:crypto'
import catalog from '../content/catalog.json' with { type: 'json' }
import manifest from '../content/catalog-launch.json' with { type: 'json' }
const unassigned = catalog.filter(({ id }) => id >= 9 && id <= 36 && id !== 21 && id !== 24)
const extensions = new Set(['pdf', 'xlsx', 'zip', 'html'])
const pathIsValid = path => typeof path === 'string' && path.length <= 900 &&
  path.trim() === path && !/[?:#\\\u0000-\u001f\u007f]/.test(path) &&
  path.split('/').every(part => part && part !== '.' && part !== '..') &&
  extensions.has(path.split('.').at(-1)?.toLowerCase())

export const catalogProducts = unassigned.map(({ id, title, slug }) => {
  const { cents, files } = manifest[id] ?? {}
  const approved = Number.isSafeInteger(cents) && cents >= 50 && cents <= 99999999 &&
    Array.isArray(files) && files.length > 0 && files.length <= 15 &&
    files.every(pathIsValid) && new Set(files).size === files.length
  return {
    id, name: title, slug, sku: 'catalog-' + id, currency: 'usd', cents,
    files: approved ? files : [], approved,
    fileRevision: approved ? createHash('sha256').update(JSON.stringify(files)).digest('hex') : '',
    cookie: '__Host-gmr-catalog-' + id
  }
})

export const missingCatalogProducts = catalogProducts.filter(item => !item.approved)
export const catalogCheckoutEnabled = process.env.ENABLE_CATALOG_CHECKOUT === 'true' &&
  missingCatalogProducts.length === 0

export function catalogOffer(sku) {
  return catalogProducts.find(item => item.sku === sku && item.approved)
}
