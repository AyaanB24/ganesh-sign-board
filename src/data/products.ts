export type Category = 'led' | 'nonled'

export interface Product {
  /** Key for text in the translation files AND the folder name in public/images/products/ */
  slug: string
  category: Category
}

export const products: Product[] = [
  { slug: 'led-sign-board', category: 'led' },
  { slug: 'led-letter-cutting', category: 'led' },
  { slug: 'led-letter-60-80mm', category: 'led' },
  { slug: 'led-house-board', category: 'led' },
  { slug: 'led-liquid-letter', category: 'led' },
  { slug: 'acrylic-board', category: 'nonled' },
  { slug: 'acrylic-nameplate', category: 'nonled' },
  { slug: 'wpc-carving', category: 'nonled' },
]
