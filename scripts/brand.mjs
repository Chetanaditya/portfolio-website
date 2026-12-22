import { readFileSync } from 'node:fs'
import { chromium } from 'playwright'

const data = (mime, path) => 'data:' + mime + ';base64,' + readFileSync(path).toString('base64')
const logo = data('image/svg+xml', 'public/favicon.svg')
const ribbon = data('image/svg+xml', 'public/ribbon.svg')
const sans = data('font/woff2', 'node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2')
const serif = data('font/woff2', 'node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2')
const browser = await chromium.launch({channel:'chrome'})
try {
  const page = await browser.newPage({viewport:{width:1200,height:630}})
  await page.setContent(`<!doctype html><style>
    @font-face{font-family:Manrope;src:url("${sans}");font-weight:200 800}
    @font-face{font-family:Serif;src:url("${serif}");font-style:italic}
    body{margin:0;background:#f7f7f2;color:#171717;padding:60px;font:600 32px Manrope;letter-spacing:-.04em}
    header{display:flex;align-items:center;gap:20px} main{margin-top:78px;font:700 84px/1 Manrope;letter-spacing:-.054em}
    em{font:italic 94px/.75 Serif;color:#2454ff;margin-left:.55em}
    aside{position:absolute;top:35px;right:14px}
    </style><header><img width="76" src="${logo}">Chetanaditya Neelam</header>
    <main>AI ENGINEER<br><em>&amp;</em> FRONTEND<br>DEVELOPER.</main>
    <aside><img width="560" src="${ribbon}"></aside>`)
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({path:'public/social.png'})
  for (const size of [16,32,180]) {
    await page.setViewportSize({width:size,height:size})
    await page.setContent(`<body style="margin:0;background:#f7f7f2;display:grid;place-items:center"><img src="${logo}" width="${size===180?148:size}">`)
    await page.screenshot({path:'public/icon-'+size+'.png'})
  }
} finally {
  await browser.close()
}
