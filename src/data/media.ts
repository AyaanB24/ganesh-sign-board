import raw from './media-manifest.json'

export interface MediaImage {
  name: string
  src: string
  width?: number
  height?: number
}
export interface MediaReel {
  name: string
  src: string
  poster: string | null
}
interface Manifest {
  hero: MediaImage[]
  heroDesktop?: MediaImage[]
  heroMobile?: MediaImage[]
  about: MediaImage[]
  products: Record<string, MediaImage[]>
  reels: MediaReel[]
}

/** Auto-generated from the contents of /public by scripts/generate-manifest.mjs */
export const media = raw as unknown as Manifest
