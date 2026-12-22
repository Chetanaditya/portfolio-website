import { test, expect } from '@playwright/test'

test('ribbon responds, settles, suspends offscreen and honours reduced motion', async ({ page }) => {
  await page.goto('/')
  const canvas = page.locator('canvas')
  await expect(canvas).toBeVisible()
  await page.evaluate(() => Promise.all(document.getAnimations().map(a => a.finished)))
  const state = () => canvas.evaluate(el => (el as HTMLCanvasElement).toDataURL())
  const initial = await state()
  await page.mouse.move(140, 155)
  await expect.poll(async () => (await state()) !== initial).toBe(true)
  await page.waitForTimeout(1250)
  const settled = await state()
  await page.waitForTimeout(150)
  expect(await state() === settled).toBe(true)
  await page.getByRole('link', {name: 'Explore Work'}).click()
  await expect(page.locator('#work')).toBeInViewport()
  // Anchor scrolling reserves header space, which can leave the art partially visible.
  await page.mouse.wheel(0, 400)
  await expect(canvas.locator('..')).not.toBeInViewport()
  await expect(canvas).toBeHidden()
  await page.getByRole('link', {name: /Back to top/}).click()
  await expect(canvas).toBeVisible()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(canvas).toBeHidden()
  await expect(page.locator('img[src="/ribbon.svg"]')).toBeVisible()
  expect(await page.locator('section').first().evaluate(el => el.getAnimations({subtree:true}).length)).toBe(0)
  await page.getByRole('link', {name: 'Get in Touch'}).click()
  await expect(page.locator('#contact')).toBeInViewport()
})

test('static art works without scripts and on touch devices', async ({ browser }) => {
  for (const javaScriptEnabled of [false, true]) {
    const page = await browser.newPage({ hasTouch: true, javaScriptEnabled, viewport: {width: 390, height: 844} })
    await page.goto('http://127.0.0.1:4173/')
    await expect(page.locator('canvas')).toBeHidden()
    const art = page.locator('img[src="/ribbon.svg"]')
    await expect(art).toBeVisible()
    expect(await art.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
    await page.close()
  }
})

test('headline and artwork stay separate across breakpoints', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  for (const width of [320, 375, 390, 430, 767, 768, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({width, height: 900})
    const layout = await page.locator('h1').evaluate(el => {
      const heading = el.getBoundingClientRect()
      const art = document.querySelector('canvas')!.parentElement!.getBoundingClientRect()
      return {
        separate: heading.right <= art.left || heading.bottom <= art.top,
        lines: Math.round(heading.height / parseFloat(getComputedStyle(el).lineHeight)),
      }
    })
    expect.soft(layout, String(width)).toEqual({separate:true, lines:3})
    if ([320,390,768,1440].includes(width)) {
      await page.screenshot({path: 'test-results/hero-' + width + '.png'})
    }
  }
})
