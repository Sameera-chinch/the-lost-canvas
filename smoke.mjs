import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
const page = await browser.newPage({ viewport: { width: 960, height: 600 } })
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
await page.goto(new URL('./dist/Play.html', import.meta.url).href)
await page.getByText('Wardrobe').click()
await page.locator('.colors').nth(2).locator('button').last().click()
await page.waitForTimeout(800)
await page.screenshot({ path: 'test-wardrobe.jpg' })
await page.getByText('Done').click()
await page.click('.begin')
await page.waitForTimeout(1200)
await page.keyboard.press('e')
await page.waitForSelector('.quest')
await page.keyboard.press('q')
await page.waitForFunction(() =>
  document.querySelector('.quest').textContent.includes('Pip'),
)
await page.keyboard.press('v')
await page.getByText('Pip · Companion waiting').waitFor()
await page.keyboard.press('g')
await page.keyboard.press('f')
await page.getByLabel('Controls').click()
await page.getByText('Show touch controls').click()
await page.getByLabel('Close').click()
await page.getByText('dance', { exact: true }).click()
await page.getByLabel('Pause').click()
await page.getByText('Return to title').click()
await page.setViewportSize({ width: 390, height: 844 })
await page.waitForTimeout(400)
await page.screenshot({ path: 'test-mobile.jpg' })
assert.deepEqual(errors, [])
await browser.close()
console.log('Offline portfolio controls passed')
