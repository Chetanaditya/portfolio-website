import { test, expect } from '@playwright/test'
import { projects } from '../src/content/projects'

test('filter navigation, history and case studies', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()) })
  await page.goto('/#work')
  const ai = page.getByRole('button', { name: 'AI Engineering' })
  await ai.focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('article')).toHaveCount(3)
  await expect(ai).toBeFocused()
  await page.reload()
  await expect(ai).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Frontend Development' }).click()
  await expect(page.locator('article')).toHaveCount(4)
  await page.goBack()
  await expect(ai).toHaveAttribute('aria-pressed', 'true')
  await page.getByText('Retrieve', { exact: false }).first().scrollIntoViewIfNeeded()
  await page.locator('summary').nth(1).click()
  await expect(page.getByText(/Rewrite the question/)).toBeVisible()
  await page.getByLabel('View case study for StockPilot').click()
  await expect(page.locator('h1')).toHaveText('StockPilot')
  await page.getByText('Next project').click()
  await expect(page.locator('h1')).toHaveText('Agentic Document Assistant')
  await page.getByText('← Selected Work').click()
  await expect(ai).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'All Work' }).click()
  await expect(page.locator('article')).toHaveCount(6)
  expect(errors).toEqual([])
})

test('all static pages have metadata, working images and responsive layouts', async ({ browser }) => {
  test.setTimeout(120000)
  const page = await browser.newPage({ javaScriptEnabled: false, deviceScaleFactor: .32 })
  for (const project of projects) {
    const url = 'http://127.0.0.1:4173/work/' + project.slug + '/'
    expect((await page.goto(url))?.status()).toBe(200)
    await expect(page.locator('h1')).toHaveText(project.name)
    await expect(page).toHaveTitle(new RegExp(project.name))
    await expect(page.locator('meta[name=description]')).toHaveAttribute('content', project.summary)
    for (const width of [320,375,390,430,768,1024,1280,1440,1920]) {
      await page.setViewportSize({width,height:880})
      expect.soft(await page.evaluate(() => document.documentElement.scrollWidth), project.slug).toBeLessThanOrEqual(width)
      if (width === 390 || width === 1440) await page.screenshot({ path: 'test-results/' + project.slug + width + '.png', fullPage:true })
    }
    expect(await page.locator('main img').evaluateAll(images => images.every(img => (img as HTMLImageElement).naturalWidth > 0))).toBe(true)
  }
  await page.close()
})
