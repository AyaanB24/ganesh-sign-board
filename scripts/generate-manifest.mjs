// Scans public/images, public/reels and public/thumbnails and writes src/data/media-manifest.json.
// Runs automatically before `npm run dev` and `npm run build`.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const defaultRoot = path.resolve(here, '..')

const IMG = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif'])
const VID = new Set(['.mp4', '.webm', '.m4v'])
const natural = (a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })

function listFiles(dir, exts) {
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isFile() && !e.name.startsWith('.') && exts.has(path.extname(e.name).toLowerCase()))
    .map((e) => e.name)
    .sort(natural)
}

function listDirs(dir) {
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.name.startsWith('.'))
    .map((e) => e.name)
    .sort(natural)
}

const url = (...parts) => '/' + parts.map(encodeURIComponent).join('/')

function readSize(file) {
  try {
    const ext = path.extname(file).toLowerCase()
    const buf = fs.readFileSync(file)
    if (ext === '.png') return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) }
    if (ext === '.jpg' || ext === '.jpeg') {
      let i = 2
      while (i + 9 < buf.length) {
        if (buf[i] !== 0xff) { i++; continue }
        const marker = buf[i + 1]
        if (marker === 0xff) { i++; continue }
        if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) { i += 2; continue }
        const len = buf.readUInt16BE(i + 2)
        if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
          return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) }
        }
        i += 2 + len
      }
    }
    if (ext === '.webp') {
      const fmt = buf.toString('ascii', 12, 16)
      if (fmt === 'VP8X') return { width: 1 + buf.readUIntLE(24, 3), height: 1 + buf.readUIntLE(27, 3) }
      if (fmt === 'VP8 ') return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff }
      if (fmt === 'VP8L') {
        const b = buf.readUInt32LE(21)
        return { width: (b & 0x3fff) + 1, height: ((b >> 14) & 0x3fff) + 1 }
      }
    }
  } catch {
    /* dimensions are optional */
  }
  return {}
}

export function generateManifest(root = defaultRoot) {
  const pub = path.join(root, 'public')
  const images = (...segs) =>
    listFiles(path.join(pub, 'images', ...segs), IMG).map((name) => ({
      name,
      src: url('images', ...segs, name),
      ...readSize(path.join(pub, 'images', ...segs, name)),
    }))

  const products = {}
  for (const folder of listDirs(path.join(pub, 'images', 'products'))) {
    products[folder] = images('products', folder)
  }

  const thumbs = listFiles(path.join(pub, 'thumbnails'), IMG)
  const reels = listFiles(path.join(pub, 'reels'), VID).map((name) => {
    const base = path.basename(name, path.extname(name)).toLowerCase()
    const poster = thumbs.find((t) => path.basename(t, path.extname(t)).toLowerCase() === base)
    return { name, src: url('reels', name), poster: poster ? url('thumbnails', poster) : null }
  })

  // Support separate desktop and mobile hero images
  const heroDesktop = images('hero', 'desktop')
  const heroMobile = images('hero', 'mobile')
  const heroDefault = heroDesktop.length > 0 || heroMobile.length > 0 ? [] : images('hero')

  const manifest = {
    hero: heroDefault,
    heroDesktop: heroDesktop,
    heroMobile: heroMobile,
    about: images('about'),
    products,
    reels
  }
  const out = path.join(root, 'src', 'data', 'media-manifest.json')
  fs.mkdirSync(path.dirname(out), { recursive: true })
  const json = JSON.stringify(manifest, null, 2) + '\n'
  if (!fs.existsSync(out) || fs.readFileSync(out, 'utf8') !== json) fs.writeFileSync(out, json)
  return manifest
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const m = generateManifest()
  const productCount = Object.values(m.products).reduce((n, a) => n + a.length, 0)
  const heroCount = m.hero.length || (m.heroDesktop.length + m.heroMobile.length)
  console.log(
    `[media] hero: ${heroCount}, about: ${m.about.length}, product photos: ${productCount}, reels: ${m.reels.length}`,
  )
}
