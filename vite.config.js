import { recipient } from './recipient.js'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
export default defineConfig(({ mode }) => {
  const birthday = mode === 'birthday'
  const memories =
    birthday && fs.existsSync('private/memories.json')
      ? JSON.parse(fs.readFileSync('private/memories.json', 'utf8')).map(
          (m) => ({
            ...m,
            photo: m.photo
              ? 'data:image/' +
                m.photo.split('.').pop() +
                ';base64,' +
                fs.readFileSync('private/' + m.photo, 'base64')
              : null,
          }),
        )
      : []
  return {
    plugins: [react()],
    base: './',
    server: {
      host: '127.0.0.1',
      fs: {
        deny: [
          '**/private/**',
          '**/private-build/**',
          '.env',
          '.env.*',
          '*.pem',
          '**/.git/**',
        ],
      },
    },
    define: {
      GIFT: JSON.stringify(birthday ? recipient || 'Friend' : ''),
      MEMORIES: JSON.stringify(memories),
    },
  }
})

