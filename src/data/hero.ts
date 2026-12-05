export const HERO_INTERVAL_MS = 5000

export interface HeroImageOptions {
  /** CSS object-position for desktop, e.g. '50% 30%'. Default: 'center'. */
  focalDesktop?: string
  /** CSS object-position for mobile, e.g. '50% 35%'. Default: 'center'. */
  focalMobile?: string
  /** 'contain' shows the whole photo with a soft blurred backdrop. Default: 'cover'. */
  fit?: 'cover' | 'contain'
}

/**
 * Optional per-image settings, keyed by file name in public/images/hero/.
 * The first file (sorted by name) is the first slide — name the shop photo "hero-1.jpg".
 * 
 * Example for a wide storefront:
 * 'hero-1.jpg': { 
 *   focalDesktop: 'center',      // Show full storefront on desktop
 *   focalMobile: '50% 40%'       // Focus on the shop sign on mobile
 * }
 */
export const heroOptions: Record<string, HeroImageOptions> = {
  // 'hero-1.jpg': { focalDesktop: 'center', focalMobile: '50% 40%' },
}
