import path from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
// @ts-ignore - plain JS helper shared with the npm pre-scripts
import { generateManifest } from './scripts/generate-manifest.mjs'

// While `npm run dev` is running, re-scan public/ whenever media files are added or removed.
function mediaManifest(): Plugin {
  return {
    name: 'media-manifest',
    configureServer(server) {
      const root = server.config.root
      const dirs = ['images', 'reels', 'thumbnails'].map((d) => path.join(root, 'public', d))
      server.watcher.add(dirs)
      let timer: ReturnType<typeof setTimeout> | undefined
      const regen = (file: string) => {
        if (!dirs.some((d) => file.startsWith(d))) return
        if (timer) clearTimeout(timer)
        timer = setTimeout(() => {
          try {
            generateManifest(root)
          } catch (e) {
            console.warn('[media-manifest]', e)
          }
        }, 250)
      }
      server.watcher.on('add', regen).on('unlink', regen)
    },
  }
}

export default defineConfig({
  plugins: [react(), mediaManifest()],
  build: { outDir: 'dist', chunkSizeWarningLimit: 700 },
})
