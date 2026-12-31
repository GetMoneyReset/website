// Draws a cover for every product that has no approved artwork, in the layout and colors of the brand kit v1.0 templates.
// Run from the project root: node operations/make-covers.mjs. It needs Playwright and Python with Pillow,
// which are not project dependencies. The finished images are committed, so the site build never runs this.
import { createRequire } from 'node:module'
import { execFileSync } from 'node:child_process'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
const { chromium } = createRequire(import.meta.url)('playwright')

const approved = new Set([6, 12, 24, 28])
const png = new Set([7, 8]) // Stripe Checkout and link previews use a PNG.
const font = (await readFile('assets/inter.woff2')).toString('base64')
const products = JSON.parse(await readFile('content/catalog.json', 'utf8')).filter(({ id }) => id > 6 && id !== 21 && !approved.has(id))

// The three approved cover schemes from brand kit v1.0. Tan is reserved for one family, housing.
const blue = { paper: '#F3F8FD', ink: '#142B53', soft: '#405069', waves: [['#BFDFF8', 1, 0], ['#5E8FD8', 1, 1], ['#2C5FB3', 1, 2]] }
const tan = { paper: '#FFF8EE', ink: '#142B53', soft: '#405069', waves: [['#F3D7AE', 1, 0], ['#E6B787', 1, 1]] }
const deep = { paper: 'url(#deep)', ink: '#FFFFFF', soft: '#E5F2FF', waves: [['#4C91D9', .67, 0], ['#143E86', .85, 1]], dark: true }
const scheme = family => family === 5 ? tan : family >= 6 ? deep : blue
const curves = [
  'M0 1335C249 1239 454 1360 689 1276S1035 1290 1200 1240V1500H0Z',
  'M0 1405C253 1310 536 1419 738 1338S1040 1352 1200 1318V1500H0Z',
  'M0 1465C265 1370 560 1475 800 1380S1050 1440 1200 1350V1500H0Z'
]
const text = value => value.replaceAll('&', '&amp;')

const html = ({ family, title, summary }) => {
  const { paper, ink, soft, waves, dark } = scheme(family)
  const size = title.length > 46 ? 84 : title.length > 32 ? 92 : 105
  return `<style>@font-face{font-family:Inter;src:url(data:font/woff2;base64,${font});font-weight:400 700}*{margin:0}svg{display:block}
    div{font-family:Inter;color:${ink}}h1{font-size:${size}px;line-height:1.076;letter-spacing:-4px;font-weight:700;text-wrap:balance}
    p{margin:88px 5px 0;width:780px;color:${soft};font-size:34px;line-height:50px;text-wrap:balance}</style>
    <svg xmlns="http://www.w3.org/2000/svg" width="960" height="1200" viewBox="0 0 1200 1500"><defs>
      <linearGradient id="tile" x2=".8" y2="1"><stop stop-color="#2874C5"/><stop offset="1" stop-color="#194A95"/></linearGradient>
      <linearGradient id="deep" x2="1" y2="1"><stop stop-color="#317DC4"/><stop offset="1" stop-color="#164783"/></linearGradient></defs>
    <rect width="1200" height="1500" fill="${paper}"/><g transform="translate(88,80)"><rect width="72" height="72" rx="15" fill="${dark ? '#FFFFFF' : 'url(#tile)'}"/>
    <text x="34.56" y="53.856" font-family="Inter" font-weight="600" font-size="53.28" fill="${dark ? '#2C5FB3' : '#FFFFFF'}" text-anchor="middle" letter-spacing="-4">r.</text></g>
    <text x="179" y="127" font-family="Inter" font-weight="700" font-size="31" fill="${ink}" letter-spacing="-.8">Get Money Reset</text>
    <foreignObject x="88" y="330" width="1040" height="900"><div xmlns="http://www.w3.org/1999/xhtml"><h1>${text(title)}</h1><p>${text(summary)}</p></div></foreignObject>
    ${waves.map(([fill, opacity, curve]) => `<path fill="${fill}" opacity="${opacity}" d="${curves[curve]}"/>`).join('')}</svg>`
}

const folder = await mkdtemp(join(tmpdir(), 'covers-'))
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 960, height: 1200 } })
for (const product of products) {
  await page.setContent(html(product))
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: join(folder, product.slug + '.png') })
}
await browser.close()
execFileSync('python3', ['-c', `
import sys
from PIL import Image
folder, png, *slugs = sys.argv[1:]
for slug in slugs:
    image = Image.open(f'{folder}/{slug}.png').convert('RGB')
    if slug in png.split(','): image.save(f'assets/covers/{slug}.png', optimize=True)
    for width in (320, 640): image.resize((width, width * 5 // 4), Image.LANCZOS).save(f'assets/covers/{slug}-{width}.webp', quality=82, method=6)
`, folder, products.filter(({ id }) => png.has(id)).map(({ slug }) => slug).join(), ...products.map(({ slug }) => slug)], { stdio: 'inherit' })
await rm(folder, { recursive: true })
console.log(`Drew ${products.length} covers.`)
