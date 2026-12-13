import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { preview } from 'vite'
import handler from './api/sketchbook.js'

const server = await preview({ preview: { host: '127.0.0.1', port: 5279 } })
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
const password = 'only-for-local-testing'
process.env.SKETCHBOOK_LOCK = JSON.stringify({
  name: 'Test reader',
  digest: createHash('sha256').update(password).digest('hex'),
})
try {
  for (const [width, height] of [
    [1280, 720],
    [390, 844],
    [844, 390],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: width < 1000,
    })
    page.setDefaultTimeout(6000)
    await page.route('**/api/sketchbook', async (route) => {
      const req = route.request()
      const res = {
        setHeader() {},
        status(n) {
          this.code = n
          return this
        },
        end() {
          return route.fulfill({ status: this.code })
        },
        json(data) {
          return route.fulfill({ status: this.code, json: data })
        },
      }
      await handler(
        {
          method: req.method(),
          body: req.postDataJSON(),
          headers: req.headers(),
        },
        res,
      )
    })
    await page.goto(server.resolvedUrls.local[0])
    const hint = page.locator('.gateway-hint')
    assert.equal(
      await hint.innerText(),
      (width < 1000 ? 'Tap' : 'Click') +
        ' the glowing butterfly 5 times to open the birthday gateway.',
    )
    const box = await hint.boundingBox()
    assert.ok(box.y > 0 && box.y + box.height <= height)
    for (let i = 0; i < 4; i++) await page.locator('.butterfly').click()
    assert.equal(await page.locator('form').count(), 0)
    await page.locator('.butterfly').click()
    const field = page.getByLabel("Who's your bestfriend?", { exact: true })
    for (const clue of ['Butterfly', 'Paw print', 'Sketchbook'])
      await page.getByLabel(clue + ' clue', { exact: true }).click()
    await field.fill('incorrect')
    await field.press('Enter')
    await page.getByText(/Try again/).waitFor()
    await field.fill(password)
    await field.press('Enter')
    await page.getByText(/Password cracked/).waitFor()
    await page.getByText('Follow the butterflies').click()
    await page.waitForSelector('.quest')
    {
      await page.keyboard.press('Escape')
      await page.getByText('Return to title').click()
    }
    await page.click('.relock')
    await page.getByText('Beyond the Sketchbook').waitFor()
    console.log(width, 'passed')
    await page.close()
  }
} finally {
  await browser.close()
  await server.close()
}
