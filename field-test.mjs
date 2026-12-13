import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { saveKey, points } from './cases.js'
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  })
  page.setDefaultTimeout(24000)
  const saved = () =>
    page.evaluate((key) => JSON.parse(localStorage.getItem(key)), saveKey)
  const tap = (s) => page.locator(s).tap()
  await page.goto(new URL('./dist/Play.html', import.meta.url).href)
  await page.getByText('Detective Journal', { exact: true }).tap()
  assert.equal(await page.locator('.case-list button:disabled').count(), 6)
  await tap('.case-list button:enabled')
  await tap('.cutscene button')
  await page.waitForSelector('.stick')
  await page.screenshot({ path: 'test-case-phone.jpg' })
  const stick = await page.locator('.stick').boundingBox()
  await page.mouse.move(
    stick.x + stick.width * 0.11,
    stick.y + stick.height * 0.3,
  )
  await page.mouse.down()
  await page.getByText('Discover secret', { exact: false }).waitFor()
  await page.waitForTimeout(200)
  await page.mouse.up()
  await tap('.prompt')
  await tap('.secret .gold')
  assert.equal(points((await saved()).records), 20)
  await tap('.journal-key')
  await page.getByText('Hidden margin', { exact: true }).waitFor()
  assert.equal(await page.locator('.tabs button:disabled').count(), 6)
  await tap('.close')
  await page.getByText('switch', { exact: true }).tap()
  await page.getByText('Pip · Together').waitFor()
  await tap('[aria-label="Pause"]')
  await page.getByText('Return to title').tap()
  await page.reload()
  await page.getByText('Continue investigation').waitFor()
  assert.equal(points((await saved()).records), 20)
  console.log(
    'Mobile case menu, secret, locked cases, journal, switch and resume passed',
  )
} finally {
  await browser.close()
}
