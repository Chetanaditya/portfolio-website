import { test, expect, type Page } from '@playwright/test'
import { createRequire } from 'node:module'
import { readdirSync } from 'node:fs'
import { projects } from '../src/content/projects'

const origin = 'https://portfolio-websiite.vercel.app'
const routes = ['/', ...projects.map(p => '/work/' + p.slug + '/')]
const axe = createRequire(import.meta.url).resolve('axe-core/axe.min.js')

test('crawler metadata, JSON-LD, sitemap, internal links and assets', async ({ browser, request }) => {
  test.setTimeout(120000)
  const page = await browser.newPage({ javaScriptEnabled: false })
  const targets = new Set<string>()
  const titles = new Set<string>()
  const descriptions = new Set<string>()
  for (const route of routes) {
    expect((await page.goto(route))?.status()).toBe(200)
    const url = origin + route
    const title = await page.title()
    titles.add(title)
    descriptions.add(await page.locator('meta[name=description]').getAttribute('content') || '')
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', url)
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', url)
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', title)
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', origin + '/social.png')
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image')
    await expect(page.locator('h1')).toHaveCount(1)
    const data = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent() ?? '')
    expect(data.url).toBe(url)
    expect(data['@type']).toBe(route === '/' ? 'ProfilePage' : 'CreativeWork')
    expect((data.author ?? data.mainEntity).sameAs).toEqual(['https://github.com/Chetanaditya'])
    await expect(page.locator('a[href*="linkedin.com"]')).toHaveCount(0)
    if (route === '/') {
      expect(title).toBe('Chetanaditya Neelam — AI Engineer & Frontend Developer')
      await expect(page.locator('#contact [download]')).toHaveCount(0)
      for (const path of routes.slice(1)) expect(await page.locator('a[href="' + path + '"]').count()).toBeGreaterThan(0)
    }
    const links = await page.evaluate(() => [...document.querySelectorAll('a, link, img, script[src]')]
      .map(el => el.getAttribute('href') || el.getAttribute('src') || '')
      .filter(value => value.startsWith('/') || value.startsWith('#'))
      .map(value => { const {pathname, hash} = new URL(value, location.href); return {pathname, hash} }))
    for (const link of links) targets.add(link.pathname + link.hash)
  }
  expect(titles.size).toBe(routes.length)
  expect(descriptions.size).toBe(routes.length)
  for (const file of readdirSync('public/projects')) targets.add('/projects/' + file)
  targets.add('/social.png')
  for (const target of targets) {
    const [path, id] = target.split('#')
    const response = await request.get(path)
    expect(response.status(), target).toBe(200)
    if (id) expect(await response.text()).toContain('id="' + id + '"')
    if (/\.(png|svg|webp)$/.test(path)) expect(response.headers()['content-type']).toMatch(/^image\//)
  }
  expect(await (await request.get('/robots.txt')).text()).toContain('Sitemap: ' + origin + '/sitemap.xml')
  const xml = await (await request.get('/sitemap.xml')).text()
  expect(await page.evaluate(source => [...new DOMParser().parseFromString(source, 'application/xml').querySelectorAll('loc')].map(el => el.textContent), xml)).toEqual(routes.map(path => origin + path))
  await page.close()
})

test('404 status and missing media', async ({page, request}) => {
  for (const path of ['/unknown', '/work/missing/', '/work/stockpilot/extra', '/bad.html']) {
    expect((await page.goto(path))?.status(), path).toBe(404)
    await expect(page.locator('h1')).toHaveText('Page not found')
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content','noindex')
  }
  expect((await request.get('/projects/missing.webp')).status()).toBe(404)
  await page.getByText('Return home').click()
  await expect(page.locator('#identity')).toBeVisible()
})

async function checkAxe(page: Page) {
  await page.evaluate(() => document.fonts.ready)
  await page.addScriptTag({ path: axe })
  const issues = await page.evaluate(async () => {
    const engine = (window as Window & {axe: typeof import('axe-core')}).axe
    const result = await engine.run(document, {
      runOnly: {type:'tag', values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']},
    })
    return result.violations.map(issue => [issue.id, issue.nodes.map(n => [n.target, n.failureSummary])])
  })
  expect.soft(issues, page.url()).toEqual([])
}

test('axe and runtime errors across all pages and menu', async ({ page }) => {
  test.setTimeout(180000)
  const errors: string[] = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('response', r => { if (r.status() >= 400) errors.push(r.url()) })
  for (const path of routes) {
    await page.goto(path)
    await page.waitForTimeout(950)
    await checkAxe(page)
    if (path === '/') {
      await page.getByRole('button',{name:'Menu'}).click()
      await page.waitForTimeout(450)
      await checkAxe(page)
      await page.keyboard.press('Escape')
    }
  }
  expect(errors).toEqual([])
  await page.goto('/missing')
  await checkAxe(page)
})

test('keyboard, history, reduced motion and responsive images', async ({page}) => {
  await page.setViewportSize({width:390,height:844})
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('/')
  await page.keyboard.press('Tab')
  await expect(page.locator('.skip')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('main')).toBeFocused()
  await expect(page.locator('canvas')).toBeHidden()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#work$/)
  await page.keyboard.press('Tab')
  await expect(page.locator('[data-filter=all]')).toBeFocused()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Space')
  await expect(page.locator('article')).toHaveCount(3)
  await page.goBack()
  await expect(page.locator('article')).toHaveCount(6)
  await page.goForward()
  await expect(page.locator('article')).toHaveCount(3)
  const first = page.locator('h3 a').first()
  await first.focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('h1')).toHaveText('StockPilot')
  await page.reload()
  await expect(page.locator('[data-back]')).toHaveAttribute('href','/?discipline=ai#work')
  expect(await page.locator('main img').first().evaluate(i => (i as HTMLImageElement).currentSrc)).toContain('-720.webp')
  await page.locator('[data-back]').focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('[data-filter=ai]')).toHaveAttribute('aria-pressed','true')
  await page.locator('a[href^="mailto:"]').focus()
  await page.keyboard.press('Tab')
  await expect(page.locator('[data-copy-email]')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.locator('#contact a[href*="github"]')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.locator('footer a')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('#top')).toBeFocused()
})

test('ribbon releases its buffer when the document becomes hidden', async ({ page }) => {
  await page.goto('/')
  const canvas = page.locator('canvas')
  await expect(canvas).toBeVisible()
  await page.mouse.move(130, 190)
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', {configurable: true, value: true})
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect(canvas).toBeHidden()
  await expect(canvas).toHaveAttribute('width','0')
  await page.evaluate(() => {
    Reflect.deleteProperty(document, 'hidden')
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect(canvas).toBeVisible()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(canvas).toBeHidden()
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(page.locator('canvas:visible')).toHaveCount(1)
})

test('mobile filter, expanded details, copy fallback and missing project image', async ({page}) => {
  test.setTimeout(90000)
  await page.setViewportSize({width:320,height:660})
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', {value:undefined}))
  await page.route('**/projects/workspace-*.webp', route => route.abort())
  await page.goto('/?discipline=ai#work')
  const image = page.locator('#work img').first()
  await image.scrollIntoViewIfNeeded()
  await expect(image).toHaveAttribute('alt', /WorkSpace/)
  expect(await image.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBe(0)
  await page.locator('summary').first().press('Enter')
  await expect(page.locator('details').first()).toHaveAttribute('open','')
  await page.locator('[data-copy-email]').press('Enter')
  await expect(page.locator('#copy-feedback')).toContainText('manually')
  await checkAxe(page)
  await page.getByRole('button',{name:'Menu'}).click()
  await checkAxe(page)
})

test('case study history restores the project position', async ({page}) => {
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  // Measure a settled list. The chapter entrance translates its links by 6px.
  await page.evaluate(() => Promise.all(document.getAnimations().map(animation => animation.finished)))
  const link = page.getByLabel('View case study for Forge Studio')
  await link.scrollIntoViewIfNeeded()
  const before = await page.evaluate(() => scrollY)
  await link.click()
  await expect(page.locator('h1')).toHaveText('Forge Studio')
  await page.goBack()
  await page.evaluate(() => document.fonts.ready)
  await expect.poll(async () => Math.abs((await page.evaluate(() => scrollY)) - before)).toBeLessThan(3)
})
