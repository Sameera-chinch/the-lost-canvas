import { createHash, timingSafeEqual } from 'node:crypto'

// Per-instance throttle. Use the platform firewall for a global limit.
const attempts = new Map()
export default function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store')
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).end()
  }
  if (req.headers['content-type']?.split(';')[0] !== 'application/json')
    return res.status(415).end()
  if (!process.env.SKETCHBOOK_LOCK) return res.status(503).end()
  const key = req.headers['x-vercel-forwarded-for'] || req.socket?.remoteAddress
  const now = Date.now()
  for (const [ip, record] of attempts)
    if (record.until <= now) attempts.delete(ip)
  const record = attempts.get(key) || { count: 0, until: now + 60000 }
  if (record.count >= 6) {
    res.setHeader('Retry-After', String(Math.ceil((record.until - now) / 1000)))
    return res.status(429).end()
  }
  record.count++
  attempts.set(key, record)
  let book
  try {
    book = JSON.parse(process.env.SKETCHBOOK_LOCK)
    if (
      !book?.name ||
      typeof book.name !== 'string' ||
      !/^[a-f0-9]{64}$/i.test(book.digest)
    )
      throw Error()
  } catch {
    return res.status(503).end()
  }
  const {
    digest,
    name,
    nickname,
    date,
    memories = [],
    letters = [],
    portrait,
  } = book
  const password = req.body?.password
  if (typeof password !== 'string' || !password || password.length > 128)
    return res.status(401).end()
  const supplied = createHash('sha256').update(password).digest()
  const expected = Buffer.from(digest, 'hex')
  if (
    expected.length !== supplied.length ||
    !timingSafeEqual(expected, supplied)
  )
    return res.status(401).end()
  attempts.delete(key)
  return res
    .status(200)
    .json({ name, nickname, date, memories, letters, portrait })
}
