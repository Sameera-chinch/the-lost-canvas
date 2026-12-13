import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { files, available, empty, points, saveKey } from './cases.js'
const sample = empty()
for (let i = 0; i < 7; i++) {
  assert(available(sample, i))
  if (i < 6) assert.equal(points(sample), files[i].threshold)
  if (i > 0) {
    sample[i - 1].solved = false
    sample[i - 1].secret = true
    assert(!available(sample, i))
    sample[i - 1].solved = true
    sample[i - 1].secret = false
  }
  sample[i] = {
    field: true,
    relic: true,
    voice: true,
    puzzle: true,
    solved: true,
  }
}
assert.equal(points(sample), 1750)
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
const page = await browser.newPage({ viewport: { width: 850, height: 540 } })
const errors = []
page.on('pageerror', (e) => {
  console.log('error', e.message)
  errors.push(e.message)
})
page.setDefaultTimeout(22000)
const pic = (n) => page.screenshot({ path: 'test-case-' + n + '.jpg' })
const click = (s) => page.locator(s).click()
const key = (k) => page.keyboard.press(k)
const wait = (s) => page.waitForSelector(s)
const saved = () =>
  page.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey)
const action = async (label) => {
  await page.evaluate(async (text) => {
    const pressed = new Set(),
      start = Date.now()
    function steer(keys) {
      for (const k of pressed)
        if (!keys.includes(k)) {
          window.dispatchEvent(new KeyboardEvent('keyup', { key: k }))
          pressed.delete(k)
        }
      for (const k of keys)
        if (!pressed.has(k)) {
          window.dispatchEvent(new KeyboardEvent('keydown', { key: k }))
          pressed.add(k)
        }
    }
    while (Date.now() - start < 26000) {
      const prompt = document.querySelector('.prompt')?.textContent
      if (prompt?.includes(text) || document.querySelector('.closing')) {
        steer('')
        return
      }
      const arrow = document.querySelector('.compass strong')
      if (arrow) {
        const a = parseFloat(arrow.style.transform.slice(7)),
          x = Math.sin(a),
          z = Math.cos(a)
        steer(
          (x > 0.45 ? 'd' : x < -0.45 ? 'a' : '') +
            (z > 0.45 ? 'w' : z < -0.45 ? 's' : ''),
        )
      } else steer('')
      await new Promise((r) => requestAnimationFrame(r))
    }
    steer('')
    throw Error('Move timed out ' + text)
  }, label)
  if (label !== 'exit') await key('e')
}
try {
  await page.goto(new URL('./dist/Play.html', import.meta.url).href)
  await wait('.begin')
  await pic('start')
  await click('.begin')
  for (let i = 0; i < 7; i++) {
    const f = files[i]
    await wait('.cutscene.intro')
    console.log(f.title, points((await saved()).records))
    await key('e')
    await wait('.quest')
    await page.waitForTimeout(620)
    if (i === 0 || i === 2 || i === 6) await pic('field' + i)
    await action('Examine')
    await click('.field .gold')
    if (i === 0) {
      await page.reload()
      await click('.begin')
      await wait('.cutscene.intro')
      await key('e')
      await wait('.quest')
      assert.equal(points((await saved()).records), 15)
    }
    await action('Question')
    await page
      .locator('.voice .row')
      .nth((f.ask + 1) % 3)
      .click()
    await page.locator('.voice .row').nth(f.ask).click()
    await click('.voiceFound .gold')
    await key('q')
    await page.getByText('Pip · Together').waitFor()
    await action('Retrieve')
    await click('.relic .gold')
    await key('q')
    await page.getByText('Mira · Together').waitFor()
    await action('Decode')
    await wait('.puzzle')
    const tile = (n) => page.locator('.tiles button').nth(n).click()
    if (i === 0) {
      await tile(1)
      await tile(2)
    }
    if (i === 1) for (const n of [3, 2, 1, 0]) await tile(n)
    if (i === 2) {
      await page.evaluate(() => {
        const notes = []
        const row = document.querySelector('.tiles')
        new MutationObserver(() => {
          const idx = [...row.children].findIndex((e) =>
            e.classList.contains('ringing'),
          )
          if (idx >= 0) notes.push(idx)
        }).observe(row, {
          attributes: true,
          subtree: true,
          attributeFilter: ['class'],
        })
        window.notes = notes
      })
      await click('.puzzle .gold')
      await page.waitForFunction(() => window.notes.length >= 4)
      for (const k of await page.evaluate(() => window.notes)) await tile(k)
    }
    if (i === 3) {
      for (let j = 0; j < 9; j++) await tile(0)
      await tile(1)
      await tile(1)
      await click('.puzzle .gold')
    }
    if (i === 4)
      for (let n of [2, 2, 1, 3, 3, 1, 3, 3, 2, 2, 2, 2]) await tile(n)
    if (i === 5) for (let n of [2, 3, 0, 1]) await tile(n)
    if (i === 6) for (let n of [1, 4, 0, 3, 2, 5]) await tile(n)
    await wait('.board')
    for (const k of f.pair) await click('[data-pin=' + k + ']')
    if (!i) {
      await pic('board')
      await page.locator('.board .row').nth(1).click()
      assert.equal((await saved()).records[i].solved, undefined)
    }
    await page.locator('.board .row').nth(f.answer).click()
    await click('.resolution .gold')
    await action('exit')
    await wait('.closing')
    if (!i) {
      await page.waitForTimeout(1500)
      await pic('bridge')
    }
    if (i === 6) {
      await page.waitForTimeout(4200)
      await pic('end')
      for (let n = 0; n < 5; n++) await click('.cutscene button')
      await wait('.done')
    } else await key('e')
  }
  assert.equal(points((await saved()).records), 1750)
  assert.deepEqual(errors, [])
  console.log('Seven case campaign passed')
} catch (e) {
  console.log(
    await page.locator('body').innerText(),
    JSON.stringify(await saved()),
  )
  await pic('problem')
  throw e
} finally {
  await browser.close()
}
