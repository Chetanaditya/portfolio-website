import { expect, test } from '@playwright/test'
import { profile } from '../src/content/profile'

test('copy stays legible on hover and respects reduced motion on press', async ({ page }) => {
  await page.goto('/#contact')
  const button = page.getByRole('button', { name: 'Copy email' })
  const foreground = await button.evaluate(el => getComputedStyle(el).color)
  await button.hover()
  await button.evaluate(el => Promise.all(el.getAnimations().map(animation => animation.finished)))
  await expect(button).toHaveCSS('color', foreground)
  await page.mouse.down()
  await expect(button).toHaveCSS('scale', '0.97')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(button).toHaveCSS('scale', 'none')
  await page.mouse.up()
})

test('keyboard copy reports success and handles a denied retry', async ({ page }) => {
  await page.addInitScript(() => {
    let denied = false
    Object.defineProperty(navigator, 'clipboard', {
      value: { async writeText(value: string) {
        if (denied) throw new DOMException('Denied', 'NotAllowedError')
        sessionStorage.setItem('clipboard-test', value)
        denied = true
      } },
    })
  })
  await page.goto('/#contact')
  const button = page.getByRole('button', { name: 'Copy email' })
  const feedback = page.locator('#contact').getByRole('status')
  await button.focus()
  await page.keyboard.press('Enter')
  await expect(feedback).toHaveText('Email copied')
  expect(await page.evaluate(() => sessionStorage.getItem('clipboard-test'))).toBe(profile.email)
  await page.keyboard.press('Space')
  await expect(feedback).toContainText('copy it manually')
  await expect(button).toBeFocused()
  await expect(page.getByText(profile.email)).toHaveAttribute('href', 'mailto:' + profile.email)
  await page.getByRole('link', { name: 'Back to top' }).click()
  await expect(page.locator('h1')).toBeInViewport()
})

test('background and contact are accessible without scripts', async ({ browser }) => {
  const page = await browser.newPage({javaScriptEnabled: false, deviceScaleFactor: .55})
  await page.goto('http://127.0.0.1:4173/')
  await page.evaluate(() => document.fonts.ready)
  await expect(page.getByText('Copy email')).toBeHidden()
  await expect(page.getByText(profile.email)).toBeVisible()
  await expect(page.locator('#contact a[download]')).toHaveCount(0)
  await expect(page.locator('#expertise a')).toHaveCount(3)
  for (const link of await page.locator('#expertise a').all()) {
    const url = new URL((await link.getAttribute('href'))!, page.url())
    expect((await page.request.get(url.href)).status()).toBe(200)
  }
  for (const width of [320,375,390,430,768,1024,1280,1440,1920]) {
    await page.setViewportSize({width, height:900})
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    if (width === 390 || width === 1440) {
      for (const id of ['expertise', 'about']) {
        await page.locator('#' + id).screenshot({ path: 'test-results/' + id + '-' + width + '.png' })
      }
    }
  }
  await page.close()
})

test('contact and footer layouts', async ({page}) => {
  await page.goto('/#contact')
  await page.evaluate(() => document.fonts.ready)
  for (const width of [320,390,768,1440]) {
    await page.setViewportSize({ width, height: 850 })
    await page.evaluate(() => window.scrollTo(0,document.documentElement.scrollHeight))
    const title = await page.locator('#contact h2').boundingBox()
    const header = await page.locator('header').boundingBox()
    expect(title!.y).toBeGreaterThanOrEqual(header!.height)
    await expect(page.locator('footer a')).toBeInViewport()
    await expect(page.getByRole('button', { name: 'Copy email' })).toBeInViewport()
    await page.screenshot({ path: 'test-results/contact-' + width + '.png' })
  }
})
