import { chromium } from 'playwright'
import { preview } from 'vite'
import assert from 'node:assert/strict'
const server = await preview({ preview: { host: '127.0.0.1', port: 5320 } })
const b = await chromium.launch({
  ...(process.env.CHROMIUM
    ? { executablePath: process.env.CHROMIUM }
    : { channel: 'chrome' }),
})
try {
  const p = await b.newPage({
    hasTouch: true,
    viewport: { width: 375, height: 812 },
  })
  p.setDefaultTimeout(14000)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.route('**/api/sketchbook', (r) =>
    r.fulfill({
      json: { name: 'Test', memories: [{ letter: 'First memory' }] },
    }),
  )
  await p.goto(server.resolvedUrls.local[0])
  const click = (name) =>
    p.locator('dialog').getByRole('button', { name, exact: true }).tap()
  await p.getByText('Skip intro →').tap()
  await p.getByText('Open the sketchbook').tap()
  await p.locator('canvas.valley').waitFor()
  await p.getByRole('button', { name: 'Follow the clue' }).tap()
  await click('Investigate')
  for (let i = 0; i < 19; i++)
    await p
      .locator('.trace circle')
      .nth(i || 18)
      .tap()
  await p.locator('input[type=password]').fill('fixture')
  await click('Unlock sketchbook')
  await click('Break seal')
  await p.getByText('First memory').waitFor()
  await click('Keep the clue')
  await click('The Golden Glade · Games')
  await click('Got it')
  await click('Open world')
  await click('Atlas')
  await click('Moonwatch Tower')
  await p.getByText('Moonlit Mystery · Games').waitFor()
  assert.equal(await p.getByText('Investigate', { exact: true }).count(), 0)
  assert.deepEqual(errors, [])
  console.log(
    'Touch exploration, seal, legacy memory, game return and out-of-order lock passed',
  )
} finally {
  await b.close()
  await server.close()
}
