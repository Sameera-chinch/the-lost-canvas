import { initials, beats, rules, special } from './story.ts'
export async function solvePage(page, id, difficulty = 0) {
  const target = (special[id] ?? rules[id % 5]).targets[difficulty]
  const click = (name) =>
    page.getByRole('button', { name, exact: true }).first().click()
  const cells = page.locator('.tiles button')
  if (id === 0)
    for (let i = 0; i < target; i++) {
      await cells.first().waitFor()
      const marks = await cells.allTextContents()
      const ix = marks.findIndex(
        (v) => marks.filter((x) => v === x).length === 1,
      )
      if (ix < 0) throw Error('No odd mark')
      await cells.nth(ix).click()
    }
  if (id === 3) for (let i = 1; i <= target; i++) await click(String(i))
  if (id === 5)
    for (const word of initials.slice(0, target)) await click(word[0])
  if (id === 8) for (let i = 1; i <= target; i++) await click('Fragment ' + i)
  if (id === 10) for (let i = 0; i < target; i++) await click('Silent rest')
  if (id === 13)
    for (const bar of beats.slice(0, target))
      for (let j = bar; j > 0; j -= 3) await click(Math.min(j, 3) + ' beats')
  if (id === 15)
    for (let i = 0; i < target; i++) {
      const arrow = (await page.locator('.reflection').textContent())[0]
      await click('↗↖↙↘→←'['↖↗↘↙←→'.indexOf(arrow)])
    }
  if (id === 18)
    for (let i = 1; i <= target; i++) await click('Moon ' + i + ' of ' + target)
  if (id === 20) for (let i = 0; i < target; i++) await click('N')
  if (id === 23)
    for (let i = 0; i < target; i++)
      await click(String(i % 2 ? target - Math.floor(i / 2) : i / 2 + 1))
}
