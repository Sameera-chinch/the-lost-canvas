import { rules, special, difficulties, rewards, whispers } from './story.ts'
import { solvePage } from './solve-page.mjs'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { preview } from 'vite'
const server = await preview({ preview: { host: '127.0.0.1', port: 5311 } })
const browser = await chromium.launch(
  process.env.CHROMIUM
    ? { executablePath: process.env.CHROMIUM }
    : { channel: 'chrome' },
)
try {
  for (const [difficulty, label] of difficulties.entries()) {
    const page = await browser.newPage({
      viewport: { width: 375, height: 812 },
      hasTouch: true,
      reducedMotion: 'reduce',
    })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.setDefaultTimeout(9000)
    const click = (name) =>
      page.getByRole('button', { name, exact: true }).first().click()
    const tiles = page.locator('.tiles button')
    await page.goto(server.resolvedUrls.local[0])
    await click('Open the sketchbook')
    await page.locator('.roam header button').nth(1).click()
    for (let id = 0; id < 25; id++) {
      const mode = id % 5
      if (mode !== 1)
        await page
          .locator('.map button')
          .nth(Math.floor(id / 5))
          .click()
      if (id === 0) await click('Got it')
      await page.locator('.list button').nth(mode).click()
      const target = (special[id] ?? rules[mode]).targets[difficulty]
      await click(label)
      assert.match(
        await page.locator('dialog').innerText(),
        new RegExp(target + ' [a-z]+ · [+]' + rewards[difficulty] + ' colour'),
      )
      await click('Play')
      if (mode === 0 || mode === 3) await solvePage(page, id, difficulty)
      else if (id === 1) {
        const seen = new Map()
        for (let turn = 0; turn < target * 3; turn++) {
          const available = await tiles.evaluateAll((all) =>
            all.flatMap((e, i) => (e.disabled ? [] : [i])),
          )
          if (!available.length) break
          const a = available.find((i) => !seen.has(i)) ?? available[0]
          await tiles.nth(a).click()
          const mark = await tiles.nth(a).textContent()
          seen.set(a, mark)
          const b =
            available.find((i) => i !== a && seen.get(i) === mark) ??
            available.find((i) => !seen.has(i)) ??
            available.find((i) => i !== a)
          await tiles.nth(b).click()
          if (await page.locator('.bloom').count()) break
          const other = await tiles.nth(b).textContent()
          seen.set(b, other)
          if (mark !== other) await page.waitForTimeout(850)
        }
      } else if (id === 2) {
        const pattern = await page.evaluate(
          (target) =>
            new Promise((resolve) => {
              const seen = []
              const watcher = new MutationObserver(() => {
                const el = document.querySelector('.shine')
                if (el) {
                  seen.push(el.textContent)
                  if (seen.length === target) {
                    watcher.disconnect()
                    resolve(seen)
                  }
                }
              })
              watcher.observe(document.querySelector('.tiles'), {
                subtree: true,
                attributeFilter: ['class'],
              })
              setTimeout(() => {
                watcher.disconnect()
                resolve(seen)
              }, 9000)
            }),
          target,
        )
        assert.equal(pattern.length, target)
        for (const s of pattern) await click(s)
      } else if (id === 4) {
        for (let j = 1; j < target; j++) await tiles.nth(j * target).click()
        for (let j = 1; j < target; j++)
          await tiles.nth(target * (target - 1) + j).click()
      } else if (id === 6) {
        const books = page.locator('.books button')
        await books.first().waitFor()
        for (let j = 0; j < target - 1; j++) {
          const a = await books.allTextContents()
          if (!a.length) break
          if (a[j] !== 'ABCDEFGH'[j]) {
            await click(a[j])
            await click('ABCDEFGH'[j])
          }
        }
      } else if (id === 7)
        for (const char of whispers[difficulty])
          await page
            .getByRole('button', { name: char, exact: true, disabled: false })
            .first()
            .click()
      else if (id === 9) {
        const broken = page.getByRole('button', { name: /vertical/ })
        await broken.first().waitFor()
        while (await broken.count()) await broken.first().click()
      } else if (id === 11) {
        for (let i = 0; i < target; i++) {
          const chord = Number(
            (await page.locator('.word').innerText()).split('= ')[1],
          )
          const x = Math.max(1, chord - 6)
          await click(String(x))
          await click(String(chord - x))
        }
      } else if (id === 12) {
        for (const m of await page.locator('.word').textContent())
          await click(m)
      } else if (id === 14)
        for (let n = 1; n <= target; n++) await click('Bell ' + n)
      else if (id === 16) {
        await page.locator('.lake').waitFor()
        const labels = await tiles.allTextContents()
        for (let i = 0; i < labels.length; i++)
          if (labels[i] === '✦')
            await tiles.nth(i + 2 * target - 1 - 2 * (i % (2 * target))).click()
      } else if (id === 17) for (let n = 0; n < target; n++) await click('Owl')
      else if (id === 19) {
        const q = [[0]],
          seen = new Set([0])
        while (q.length) {
          const route = q.shift(),
            i = route.at(-1)
          if (i === target * target - 1) {
            for (const k of route.slice(1)) await tiles.nth(k).click()
            break
          }
          for (let j = 0; j < target * target; j++) {
            const dx = (i % target) - (j % target),
              dy = Math.floor(i / target) - Math.floor(j / target)
            if (dx * dx + dy * dy === 5 && !seen.has(j)) {
              q.push([...route, j])
              seen.add(j)
            }
          }
        }
      } else if (id === 21)
        for (let s = 1; s <= target; s += 3) await click('Sun ' + s)
      else if (id === 22)
        for (let n = 0; n < target; n++)
          await click(
            String((await page.locator('.word').textContent()).length),
          )
      else if (id === 24)
        for (let n = 1; n <= target; n++) await click('Star ' + n)
      await page.locator('.bloom').waitFor()
      await page
        .getByText('+' + rewards[difficulty] + ' colour', { exact: true })
        .waitFor()
      await click(mode === 0 ? 'Next drawing' : 'Worlds')
      console.log(label, id + 1)
    }
    assert.equal(await page.locator('.sticker').count(), 5)
    assert.deepEqual(errors, [])
    await page.close()
  }
  console.log('All 75 challenge levels and stickers passed')
} finally {
  await browser.close()
  await server.close()
}
