import { test, expect } from '@playwright/test'

test('responsive layout, hydration and navigation', async ({ page }) => {
  test.setTimeout(90000)
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  const toggle = page.getByRole('button', { name: 'Menu' })
  const dialog = page.getByRole('dialog')
  for (const width of [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 860 })
    const overflow = await page.evaluate(() =>
      [...document.querySelectorAll('main *, header *')].filter(el =>
        el.getBoundingClientRect().right > innerWidth + 1 || el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0
      ).map(el => el.tagName))
    expect.soft(overflow, String(width)).toEqual([])
    if ([390, 1440].includes(width)) {
      await page.screenshot({ path: 'test-results/home-' + width + '.png', fullPage: true })
    }
    await toggle.focus()
    await page.keyboard.press('Enter')
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('link', { name: 'Contact' })).toBeInViewport()
    await page.keyboard.press('Escape')
    await expect(toggle).toBeFocused()
  }
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const name of ['Work', 'Expertise', 'About', 'Contact']) {
    await toggle.click()
    expect(await dialog.evaluate(el => el.getAnimations().length)).toBe(0)
    await dialog.getByRole('link', { name }).click()
    await expect(dialog).toBeHidden()
    await expect(page.locator('#' + name.toLowerCase())).toBeInViewport()
  }
  expect(errors).toEqual([])
})

test('production content survives disabled scripts', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false })
  await page.goto('http://127.0.0.1:4173/')
  await expect(page.locator('article')).toHaveCount(6)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Menu' })).toBeHidden()
  await page.close()
})
