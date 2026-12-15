import { chromium } from 'playwright'
import { preview } from 'vite'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const server = await preview({ preview: { host: '127.0.0.1', port: 5280 } })
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
const page = await browser.newPage({ viewport: { width: 960, height: 600 } })
const errors = []
page.on('pageerror', (e) => {
  errors.push(e.message)
  console.error(e.message)
})
const pic = (n) => page.screenshot({ path: 'test-' + n + '.jpg' })
page.setDefaultTimeout(18000)
try {
  await page.goto(new URL('legacy.html',server.resolvedUrls.local[0]).href)
  for (let i = 0; i < 5; i++) await page.click('.butterfly')
  await page.fill(
    '#friend-answer',
    fs.readFileSync('private/Sketchbook-password.txt', 'utf8').trim(),
  )
  await page.click('form .gold')
  await page.waitForSelector('.story-scene')
  await page.waitForTimeout(3250)
  await pic('arrival')
  await page.click('.story-scene button')
  await page.waitForTimeout(1300)
  await pic('trail')
  for (let i = 0; i < 5; i++) {
    await page.waitForSelector('.compass')
    await page.keyboard.down('w')
    await page.waitForSelector('.prompt')
    await page.keyboard.up('w')
    await page.keyboard.press('e')
    await page.waitForSelector('.station')
    console.log(await page.locator('.station h2').innerText())
    if (i < 2)
      for (let j = 0; j < 3; j++)
        await page.locator('.keepsakes button').nth(j).click()
    if (i < 2) {
      assert.equal(await page.locator('.album-text').innerText(), '')
      assert.equal(await page.locator('.keepsakes img').count(), 0)
    }
    if (i === 2) await page.locator('.song').nth(1).click()
    if (i === 4) {
      await page.evaluate(() => {
        const lights = []
        const observer = new MutationObserver(() => {
          const lit = document.querySelector('.candles .lit')
          if (lit) lights.push(lit.textContent)
        })
        observer.observe(document.querySelector('.candles'), {
          attributes: true,
          subtree: true,
        })
        window.getLit = () => lights
      })
      await page.click('.station .gold')
      await page.waitForSelector('.candles button:enabled')
      const sequence = await page.evaluate(() => window.getLit())
      assert.equal(sequence.length, 5)
      for (let k of sequence) await page.getByLabel('Candle ' + k).click()
    }
    if (i === 0) await pic('garden')
    await page.click('.station .gold')
  }
  await page.waitForSelector('.page0')
  await page.getByText('And there was one last page left to finish…').waitFor()
  await page.waitForSelector('.page1 button')
  await page.waitForTimeout(1800)
  await pic('birthday')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForTimeout(1200)
  await pic('birthday-phone')
  await page.setViewportSize({ width: 960, height: 600 })
  await page.click('.page1 button')
  assert.equal(await page.locator('.paper').count(), 0)
  await page.waitForTimeout(1800)
  await pic('quote')
  await page.click('.page3 button')
  await page.click('.relock')
  await page.waitForSelector('.butterfly')
  assert.deepEqual(errors, [])
  console.log('Secret chapter complete')
} catch (e) {
  await pic('problem')
  console.log(await page.locator('body').innerText())
  throw e
} finally {
  await browser.close()
  await server.close()
}
