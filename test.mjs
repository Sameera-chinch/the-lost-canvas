import { recipient } from './recipient.js'
import { chromium } from 'playwright'
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
const page = await browser.newPage({ viewport: { width: 800, height: 540 } })
page.on('pageerror', (e) => console.log(e.message))
page.on('console', (m) => {
  if (m.type() === 'error') console.log(m.text())
})
await page.goto(new URL('./private-build/Play.html', import.meta.url).href)
const pic = async (n) => page.screenshot({ path: 'test-' + n + '.jpg' })
await page.waitForSelector('h1')
await pic(0)
await page.click('.begin')
await page.waitForTimeout(1800)
await pic(1)
await page.keyboard.press('e')
await page.waitForTimeout(1300)
await pic(2)
page.setDefaultTimeout(45000)
await page.keyboard.down('w')
await page.keyboard.down('Shift')
await page.getByText('Open sketchbook', { exact: false }).waitFor()
await page.keyboard.up('w')
await page.keyboard.up('r')
await page.keyboard.up('Shift')
await page.keyboard.press('e')
const b = await page.locator('.trace').boundingBox()
for (const [x, y] of [
  [160, 99],
  [115, 48],
  [53, 31],
  [27, 63],
  [44, 108],
  [95, 128],
  [58, 151],
  [69, 190],
  [119, 181],
  [160, 135],
  [201, 181],
  [251, 190],
  [262, 151],
  [225, 128],
  [276, 108],
  [293, 63],
  [267, 31],
  [205, 48],
  [160, 99],
]) {
  await page.mouse.move(b.x + (b.width * x) / 320, b.y + (b.height * y) / 220, {
    steps: 4,
  })
  if (x === 160 && y === 99) await page.mouse.down()
}
await page.mouse.up()
await page.click('.reward .gold')
console.log('Won challenge')
await page.keyboard.down('r')
await page.keyboard.down('w')
await page.getByText('Enter the light', { exact: false }).waitFor()
await page.keyboard.up('w')
await page.keyboard.up('r')
await page.keyboard.up('Shift')
await page.keyboard.press('e')
await page.waitForSelector('.clear')
console.log('Chapter one complete')
for (let i = 1; i <= 6; i++) {
  await page.click('.clear .gold')
  if (i === 6) break
  await page.waitForSelector('.intro')
  await page.waitForTimeout(1150)
  await page.keyboard.press('e')
  await page.waitForSelector('.quest')
  await page.keyboard.down('Shift')
  await page.keyboard.down('w')
  await page.getByText('Open sketchbook', { exact: false }).waitFor()
  await page.keyboard.up('w')
  await page.keyboard.up('r')
  await page.keyboard.up('Shift')
  await page.keyboard.press('e')
  await page.waitForSelector('.puzzle')
  console.log('Reached puzzle', i + 1)
  if (i === 1)
    for (let k of ['Seed', 'Rain', 'Sun', 'Leaf', 'Bloom'])
      await page.getByRole('button', { name: k, exact: true }).click()
  if (i === 2) {
    await page.click('.puzzle .gold')
    await page.evaluate(async () => {
      const start = performance.now()
      for (const [i, k] of Array.from('asdsaddsasda').entries()) {
        await new Promise((r) =>
          setTimeout(r, 2000 + i * 660 - performance.now() + start),
        )
        window.dispatchEvent(new KeyboardEvent('keydown', { key: k }))
      }
    })
  }
  if (i === 3)
    for (let k of ['Window', 'Desk', 'Lantern', 'Jay'])
      await page.getByText(k, { exact: false }).first().click()
  if (i >= 4)
    for (let k of i === 4 ? 'DDRDURURURRDDLDDRD' : 'RDDRDLDDRRD')
      await page.keyboard.press(
        'Arrow' + { U: 'Up', D: 'Down', R: 'Right', L: 'Left' }[k],
      )
  await page.click('.reward .gold')
  console.log('Won challenge')
  await page.keyboard.down('Shift')
  await page.keyboard.down('r')
  await page.keyboard.down('w')
  await page.getByText('Enter the light', { exact: false }).waitFor()
  await page.keyboard.up('w')
  await page.keyboard.up('r')
  await page.keyboard.up('Shift')
  await page.keyboard.press('e')
  await page.waitForSelector('.clear')
  console.log('Chapter ' + (i + 1) + ' complete')
}
await page.getByText('Happy Birthday, ' + (recipient || 'Friend') + '!').waitFor()
await page.waitForTimeout(4000)
await pic(6)
await browser.close()

