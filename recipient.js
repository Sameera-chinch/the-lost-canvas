import fs from 'node:fs'
export const recipient = fs.existsSync('private/name.txt')
  ? fs.readFileSync('private/name.txt', 'utf8').trim()
  : ''
