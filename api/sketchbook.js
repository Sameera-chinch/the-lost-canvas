import { createHash, timingSafeEqual } from 'node:crypto'

export default function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store')
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).end()
  }
  if (req.headers['content-type']?.split(';')[0] !== 'application/json')
    return res.status(415).end()
  if (!process.env.SKETCHBOOK_LOCK) return res.status(503).end()
  const { digest, name } = JSON.parse(process.env.SKETCHBOOK_LOCK)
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
  return res.status(200).json({ name, memories: [] })
}
