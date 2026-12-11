import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'

function swPrecache() {
  return {
    name: 'sw-precache',
    apply: 'build',
    closeBundle() {
      const dist = path.resolve('dist')
      const swp = path.join(dist, 'sw.js')
      if (!fs.existsSync(swp)) return
      const walk = (d) =>
        fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
          e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]
        )
      const files = [
        '/',
        ...walk(dist)
          .map((f) => '/' + path.relative(dist, f).split(path.sep).join('/'))
          .filter((f) => f !== '/sw.js'),
      ]
      let s = fs.readFileSync(swp, 'utf8')
      s = s
        .replace('/*__PRECACHE__*/', files.map((f) => JSON.stringify(f)).join(','))
        .replace('__VERSION__', Date.now().toString(36))
      fs.writeFileSync(swp, s)
    },
  }
}

export default defineConfig({
  plugins: [react(), swPrecache()],
  build: { target: 'es2020', chunkSizeWarningLimit: 900 },
})
