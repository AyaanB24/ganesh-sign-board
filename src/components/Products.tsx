import { useEffect, useRef, useState } from 'react'
import useEmblaCarousel from 'embla-carousel-react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Check, ChevronDown, Image as ImageIcon, MessageCircle } from 'lucide-react'
import { media, type MediaImage } from '../data/media'
import { products, type Category, type Product } from '../data/products'
import { isDev } from '../data/sections'
import { useInView } from '../hooks/useInView'
import { useWhatsApp } from '../hooks/useWhatsApp'
import { useLang } from '../i18n/LangContext'
import { Lightbox } from './Lightbox'
import { Reveal } from './Reveal'
import { SectionHeading } from './SectionHeading'

const ASPECT = 'aspect-square sm:aspect-[4/3]'

/* ---------- Category dropdown ---------- */
function CategoryDropdown({ value, onChange }: { value: Category; onChange: (c: Category) => void }) {
  const { t } = useLang()
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const options: { id: Category; label: string }[] = [
    { id: 'led', label: t.products.led },
    { id: 'nonled', label: t.products.nonled },
  ]
  const current = options.find((o) => o.id === value) ?? options[0]

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('touchstart', onDown)
    document.addEventListener('keydown', onKey)
    const selected = listRef.current?.querySelector<HTMLElement>('[aria-selected="true"]')
    selected?.focus()
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('touchstart', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const onListKey = (e: React.KeyboardEvent) => {
    const el = document.activeElement as HTMLElement | null
    if (!el) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      ;(el.nextElementSibling as HTMLElement | null)?.focus()
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      ;(el.previousElementSibling as HTMLElement | null)?.focus()
    }
  }

  return (
    <div ref={rootRef} className="relative w-full sm:w-72">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t.products.categoryLabel}: ${current.label}`}
        onClick={() => setOpen((o) => !o)}
        className="flex min-h-[3.25rem] w-full items-center justify-between gap-3 rounded-lg border border-line bg-ivory px-4 text-left text-base font-semibold text-ink transition-colors duration-300 hover:border-accent"
      >
        <span>{current.label}</span>
        <ChevronDown
          size={20}
          aria-hidden="true"
          className={`shrink-0 text-accent transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
        />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            ref={listRef}
            role="listbox"
            aria-label={t.products.categoryLabel}
            onKeyDown={onListKey}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-lg border border-line bg-white shadow-lg shadow-ink/5"
          >
            {options.map((o) => (
              <button
                key={o.id}
                type="button"
                role="option"
                aria-selected={o.id === value}
                onClick={() => {
                  onChange(o.id)
                  setOpen(false)
                }}
                className={`flex min-h-[3.25rem] w-full items-center justify-between px-4 text-left text-base font-semibold transition-colors hover:bg-beige ${
                  o.id === value ? 'bg-beige text-accent' : 'text-ink'
                }`}
              >
                {o.label}
                {o.id === value && <Check size={18} aria-hidden="true" />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ---------- Product media (placeholder / single image / auto carousel) ---------- */
function Placeholder({ folder }: { folder: string }) {
  const { t } = useLang()
  return (
    <div
      className={`${ASPECT} flex w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-line bg-beige p-3 text-center`}
    >
      <ImageIcon size={26} className="text-muted" aria-hidden="true" />
      <span className="text-sm font-semibold text-muted">{t.products.photoSoon}</span>
      {isDev && <span className="break-all text-[0.65rem] text-muted">public/images/products/{folder}/</span>}
    </div>
  )
}

function Slide({ img, alt, label, onClick }: { img: MediaImage; alt: string; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`${ASPECT} relative block min-w-0 flex-[0_0_100%] cursor-zoom-in overflow-hidden`}
    >
      <img
        src={img.src}
        alt={alt}
        width={img.width}
        height={img.height}
        loading="lazy"
        decoding="async"
        draggable={false}
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
    </button>
  )
}

function ProductMedia({
  images,
  folder,
  alt,
  index,
  onOpen,
}: {
  images: MediaImage[]
  folder: string
  alt: string
  index: number
  onOpen: (i: number) => void
}) {
  const { t } = useLang()
  const reduced = useReducedMotion()
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true })
  const wrapRef = useRef<HTMLDivElement>(null)
  const visible = useInView(wrapRef, { threshold: 0.4 })
  const [selected, setSelected] = useState(0)
  const holdUntil = useRef(0)
  const hovering = useRef(false)
  const multi = images.length > 1
  const label = `${alt} – ${t.products.viewPhotos}`

  useEffect(() => {
    if (!emblaApi) return
    const onSelect = () => setSelected(emblaApi.selectedScrollSnap())
    const onDown = () => {
      holdUntil.current = Date.now() + 8000
    }
    emblaApi.on('select', onSelect)
    emblaApi.on('pointerDown', onDown)
    onSelect()
    return () => {
      emblaApi.off('select', onSelect)
      emblaApi.off('pointerDown', onDown)
    }
  }, [emblaApi])

  // Staggered 4–6 s autoplay, only while visible, paused after interaction
  useEffect(() => {
    if (!emblaApi || !multi || !visible || reduced) return
    const delay = 4000 + ((index * 700) % 2001)
    const id = window.setInterval(() => {
      if (hovering.current || Date.now() < holdUntil.current) return
      emblaApi.scrollNext()
    }, delay)
    return () => window.clearInterval(id)
  }, [emblaApi, multi, visible, reduced, index])

  if (images.length === 0) return <Placeholder folder={folder} />

  if (!multi) {
    return (
      <div className="overflow-hidden rounded-lg bg-beige">
        <Slide img={images[0]} alt={alt} label={label} onClick={() => onOpen(0)} />
      </div>
    )
  }

  return (
    <div
      ref={wrapRef}
      className="relative overflow-hidden rounded-lg bg-beige"
      onMouseEnter={() => (hovering.current = true)}
      onMouseLeave={() => (hovering.current = false)}
    >
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex">
          {images.map((img, i) => (
            <Slide
              key={img.src}
              img={img}
              alt={i === 0 ? alt : ''}
              label={label}
              onClick={() => {
                if (emblaApi && !emblaApi.clickAllowed()) return
                onOpen(i)
              }}
            />
          ))}
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-2 flex justify-center">
        <div className="flex gap-1 rounded-full bg-ivory/85 px-2 py-1" aria-hidden="true">
          {images.map((img, i) => (
            <span
              key={img.src}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === selected ? 'w-4 bg-accent' : 'w-1.5 bg-ink/30'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

/* ---------- Card ---------- */
function ProductCard({ product, index, onOpen }: { product: Product; index: number; onOpen: (i: number) => void }) {
  const { t } = useLang()
  const wa = useWhatsApp()
  const text = t.productItems[product.slug]
  const images = media.products[product.slug] ?? []

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, delay: Math.min(index % 3, 2) * 0.08, ease: 'easeOut' }}
      className="group flex min-w-0 flex-col"
    >
      <ProductMedia images={images} folder={product.slug} alt={text.name} index={index} onOpen={onOpen} />
      <h3 className="mt-3 text-[0.98rem] font-bold leading-snug text-ink sm:text-lg">{text.name}</h3>
      <p className="mt-1 line-clamp-3 text-[0.85rem] leading-relaxed text-muted sm:text-sm">{text.desc}</p>
      <a
        href={wa.forProduct(text.name)}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2 inline-flex min-h-[2.75rem] items-center gap-1.5 self-start text-sm font-semibold text-accent transition-colors hover:text-accent-dark"
      >
        <MessageCircle size={16} aria-hidden="true" />
        {t.products.enquire}
      </a>
    </motion.article>
  )
}

/* ---------- Section ---------- */
export function Products() {
  const { t } = useLang()
  const wa = useWhatsApp()
  const [category, setCategory] = useState<Category>('led')
  const [box, setBox] = useState<{ slug: string; index: number } | null>(null)
  const items = products.filter((p) => p.category === category)
  const boxText = box ? t.productItems[box.slug] : null
  const boxImages = box ? media.products[box.slug] ?? [] : []

  return (
    <section id="products" className="scroll-mt-16 bg-white py-16 sm:py-24">
      <div className="container-x">
        <Reveal className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading label={t.products.label} heading={t.products.heading} sub={t.products.desc} />
          <CategoryDropdown value={category} onChange={setCategory} />
        </Reveal>

        <AnimatePresence mode="wait">
          <motion.div
            key={category}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 max-[359px]:grid-cols-1 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-3 lg:gap-x-8"
          >
            {items.map((p, i) => (
              <ProductCard key={p.slug} product={p} index={i} onOpen={(idx) => setBox({ slug: p.slug, index: idx })} />
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {box && boxText && boxImages.length > 0 && (
          <Lightbox
            key={box.slug}
            title={boxText.name}
            images={boxImages}
            startIndex={box.index}
            whatsappHref={wa.forProduct(boxText.name)}
            onClose={() => setBox(null)}
          />
        )}
      </AnimatePresence>
    </section>
  )
}
