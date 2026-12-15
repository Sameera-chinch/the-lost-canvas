import { chromium } from 'playwright'
import { preview } from 'vite'
import assert from 'node:assert/strict'
const server = await preview({ preview: { host: '127.0.0.1', port: 5318 } })
const browser = await chromium.launch(
  process.env.CHROMIUM
    ? { executablePath: process.env.CHROMIUM, args: ['--disable-webgl'] }
    : { channel: 'chrome', args: ['--disable-webgl'] },
)
try {
  const p = await browser.newPage({
    viewport: { width: 375, height: 812 },
    reducedMotion: 'reduce',
  })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw Error('Blocked')
      },
    }),
  )
  p.setDefaultTimeout(9000)
  await p.goto(server.resolvedUrls.local[0])
  await p.locator('aside').waitFor()
  const press = async (name) => {
    const b = p.getByRole('button', { name, exact: true }).first()
    await b.focus()
    await p.keyboard.press('Enter')
  }
  await press('Wardrobe')
  await press('dress teal')
  await p.keyboard.press('Escape')
  await p.locator('.painting-title path[fill="#149a91"]').waitFor()
  await press('Worlds')
  await press('Visit The Golden Glade')
  await press('Got it')
  await press('Explore')
  await p.locator('.flat').waitFor()
  await p.keyboard.press('e')
  await p.locator('.list').waitFor()
  await p.keyboard.press('Escape')
  await p.keyboard.press('j')
  await press('Title')
  await p.route('**/api/sketchbook', (r) =>
    r.fulfill({
      json: {
        name: 'Reader',
        letters: [
          {
            from: 'Friend',
            question: 'A test question',
            answer: 'yes',
            text: 'Readable without WebGL.',
          },
        ],
      },
    }),
  )
  for (let i = 0; i < 5; i++) await press('Golden butterfly')
  await p.locator('input[type=password]').fill('fixture')
  await press('Unlock sketchbook')
  await p
    .locator('dialog')
    .getByText('Open world', { exact: true })
    .press('Enter')
  await press('Atlas')
  await press('Butterfly Mill')
  await press('Investigate')
  await p.locator('.trace').focus()
  for (let i = 0; i < 19; i++) await p.keyboard.press('Enter')
  await p.locator('input[name=guess]').fill('yes')
  await press('Check answer')
  await press('Break seal')
  await p.getByText('Readable without WebGL.').waitFor()
  assert.deepEqual(errors, [])
  console.log(
    'Keyboard navigation, storage denial, WebGL fallback, wardrobe and protected letter passed',
  )
} finally {
  await browser.close()
  await server.close()
}
