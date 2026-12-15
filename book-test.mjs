import { solvePage } from './solve-page.mjs'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { preview } from 'vite'
const server = await preview({ preview: { host: '127.0.0.1', port: 5301 } })
const browser = await chromium.launch(
  process.env.CHROMIUM
    ? { executablePath: process.env.CHROMIUM }
    : { channel: 'chrome' },
)
try {
  for (const width of [375, 1440]) {
    const page = await browser.newPage({
      viewport: { width, height: width === 375 ? 812 : 900 },
      hasTouch: width === 375,
      reducedMotion: 'reduce',
    })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.setDefaultTimeout(8000)
    const click = (name) =>
      page.getByRole('button', { name, exact: true }).first().click()
    await page.route('**/api/sketchbook', (route) =>
      route.fulfill({
        json: {
          name: 'Reader',
          letters: [{ from: 'Friend', text: 'Test message' }],
        },
      }),
    )
    await page.goto(server.resolvedUrls.local[0])
    await click('Open the sketchbook')
    for (let i = 0; i < 5; i++) {
      await page.locator('.map button').nth(i).click()
      if (i === 0) await click('Got it')
      await page.locator('.list button').first().click()
      await click('Play')
      await solvePage(page, i * 5)
      await click('Next drawing')
      await page.locator('.list button').nth(3).click()
      await click('Play')
      await solvePage(page, i * 5 + 3)
      await click('Worlds')
    }
    await click('The last page')
    await page.locator('input[type=password]').fill('fixture')
    await click('Unlock sketchbook')
    for (let i = 1; i <= 3; i++) await click('Paw print ' + i)
    await click('Read letters · 8/8')
    await page.locator('.shelf button').first().click()
    await click('Break seal')
    await page.getByText('Test message').waitFor()
    await click('Follow Pip')
    await click('Turn the last page')
    await click('Light the candles')
    await click('Show me the pattern')
    const pattern = await page.evaluate(
      () =>
        new Promise((resolve) => {
          const observed = []
          const observer = new MutationObserver(() => {
            const lit = document.querySelector('.candles .lit')
            if (lit) {
              observed.push(lit.textContent)
              if (observed.length === 5) {
                observer.disconnect()
                resolve(observed)
              }
            }
          })
          observer.observe(document.querySelector('.candles'), {
            subtree: true,
            attributes: true,
            attributeFilter: ['class'],
          })
        }),
    )
    for (const n of pattern) await click('Candle ' + n)
    await click('Open the clearing')
    await page.getByText('Hold to wish').focus()
    await page.keyboard.down('Space')
    await page.getByText('Happy birthday, Reader').waitFor()
    await page.keyboard.up('Space')
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      click('Download your canvas'),
    ])
    assert.equal(await download.failure(), null)
    await click('Return to the title')
    const raw = await page.evaluate(() =>
      localStorage.getItem('lost-canvas-arcade-v1'),
    )
    assert(!raw.includes('Reader') && !raw.includes('Test message'))
    assert.equal(JSON.parse(raw).won.length, 10)
    assert.deepEqual(errors, [])
    console.log(width, 'five worlds, letters, candles and poster passed')
    await page.close()
  }
} finally {
  await browser.close()
  await server.close()
}
