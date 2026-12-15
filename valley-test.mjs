import { chromium } from 'playwright'
import { preview } from 'vite'
import assert from 'node:assert/strict'
const server = await preview({ preview: { host: '127.0.0.1', port: 5321 } })
const b = await chromium.launch(
  process.env.CHROMIUM
    ? { executablePath: process.env.CHROMIUM }
    : { channel: 'chrome' },
)
try {
  const p = await b.newPage({
    viewport: { width: 940, height: 640 },
    reducedMotion: 'reduce',
  })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error' && m.text().includes('Shader Error'))
      errors.push(m.text())
  })
  await p.goto(server.resolvedUrls.local[0])
  const button = (name) => p.getByRole('button', { name, exact: true }).last()
  await button('Open the sketchbook').click()
  await p.locator('canvas.valley').waitFor()
  await button('Follow the clue').waitFor()
  await p.keyboard.down('ArrowUp')
  // Check every frame so a held arrow is released at the lantern.
  await p.waitForFunction(() =>
    document
      .querySelector('.roam footer')
      ?.textContent?.includes('Play Firefly Echo'),
  )
  await p.keyboard.up('ArrowUp')
  await p.keyboard.press('e')
  await p.locator('dialog[aria-label=Game]').waitFor()
  await button('Play').waitFor()
  await p.keyboard.press('Escape')
  await button('Play Firefly Echo').waitFor()
  await p.locator('canvas.valley').waitFor()
  assert.deepEqual(errors, [])
  console.log(
    '3D camp, on-foot lantern, keyboard game launch and return passed',
  )
} finally {
  await b.close()
  await server.close()
}
