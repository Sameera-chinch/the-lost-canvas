import assert from 'node:assert/strict'
import { createHash, randomUUID } from 'node:crypto'
import handler from './api/sketchbook.js'
import { load, reward, key, rules, worlds } from './story.ts'
const memory = new Map([[key, JSON.stringify({ coins: 36, custom: 'kept' })]])
global.localStorage = {
  getItem: (k) => memory.get(k),
  setItem: (k, v) => memory.set(k, v),
}
const save = load()
assert.equal(save.colour, 36)
assert.equal(save.custom, 'kept')
assert(memory.has(key + '.backup'))
for (const [i, world] of worlds.entries()) {
  assert.equal(world.games.length, rules.length)
  for (const n of [0, 0, 1]) {
    Object.assign(save, reward(save, i * 5 + n, 30))
    assert.equal(save.open, Math.min(i + n, 4))
  }
}
global.localStorage.getItem = () => {
  throw Error('blocked')
}
assert(load().blocked)
const password = randomUUID()
process.env.SKETCHBOOK_LOCK = JSON.stringify({
  name: 'Test reader',
  letters: [{ text: 'Hello' }],
  digest: createHash('sha256').update(password).digest('hex'),
})
function request(password) {
  const res = {
    setHeader() {},
    end() {
      return this.code
    },
    json(data) {
      return data
    },
    status(n) {
      this.code = n
      return this
    },
  }
  return handler(
    {
      method: 'POST',
      body: { password },
      headers: { 'content-type': 'application/json' },
    },
    res,
  )
}
assert.equal(request('wrong'), 401)
assert.equal(request(password).letters[0].text, 'Hello')
for (let i = 0; i < 6; i++) assert.equal(request('wrong'), 401)
assert.equal(request('wrong'), 429)
console.log(
  'Save migration, progress, storage fallback, authentication and throttle passed',
)
