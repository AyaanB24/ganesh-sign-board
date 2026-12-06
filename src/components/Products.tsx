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

const ASPECT = 'aspect-[4/3]'

/* ---------- Category buttons (animated) ---------- */
function CategoryButtons({ value, onChange }: { value: Category; onChange: (c: Category) => void }) {
  const { t } = useLang()
  const options: { id: Category; label: string }[] = [
    { id: 'led', label: t.products.led },
    { id: 'nonled', label: t.products.nonled },
  ]

  return (
    <div className="flex gap-3 w-full sm:w-auto">
      {options.map((o) => (
        <motion.button
          key={o.id}
          type="button"
          onClick={() => onChange(o.id)}
          animate={{
            y: o.id === value ? [0, -4, 0] : 0,
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className={`flex-1 sm:flex-none min-h-[3.25rem] px-6 rounded-lg border-2 font-semibold transition-all duration-300 ${
            o.id === value
              ? 'border-accent bg-accent text-white shadow-lg shadow-accent/40'
              : 'border-line bg-ivory text-ink hover:border-accent'
          }`}
        >
          {o.label}
        </motion.button>
      ))}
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
function ProductCard({ product, index, isSelected, onOpen }: { product: Product; index: number; isSelected: boolean; onOpen: (i: number) => void }) {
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
      onClick={() => onOpen(0)}
      className={`group flex min-w-0 flex-col cursor-pointer transition-all duration-300 ${
        isSelected ? 'ring-2 ring-accent scale-95' : ''
      }`}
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
/* ---------- Full-screen category modal with slide carousel ---------- */
function CategoryModal({
  slug,
  startIndex,
  onClose,
}: {
  slug: string
  startIndex: number
  onClose: () => void
}) {
  const { t } = useLang()
  const wa = useWhatsApp()
  const text = t.productItems[slug]
  const images = media.products[slug] ?? []
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true })
  const [selected, setSelected] = useState(startIndex)

  useEffect(() => {
    if (!emblaApi) return
    emblaApi.scrollTo(startIndex)
    const onSelect = () => setSelected(emblaApi.selectedScrollSnap())
    emblaApi.on('select', onSelect)
    onSelect()
    return () => emblaApi.off('select', onSelect)
  }, [emblaApi, startIndex])

  if (!text || images.length === 0) return null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-4xl max-h-[90vh] bg-white rounded-lg overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-line p-4 sm:p-6">
          <h2 className="text-lg sm:text-2xl font-bold text-ink">{text.name}</h2>
          <button
            type="button"
            onClick={onClose}
            className="ml-auto p-2 text-muted hover:text-ink transition-colors"
            aria-label="Close"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Carousel */}
        <div className="flex-1 overflow-hidden" ref={emblaRef}>
          <div className="flex h-full">
            {images.map((img) => (
              <div key={img.src} className="flex-[0_0_100%] min-w-0 flex items-center justify-center bg-beige">
                <img
                  src={img.src}
                  alt={text.name}
                  width={img.width}
                  height={img.height}
                  loading="lazy"
                  decoding="async"
                  className="max-h-[60vh] max-w-full object-contain"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Footer with pagination and buttons */}
        <div className="border-t border-line p-4 sm:p-6 space-y-4">
          {/* Pagination dots */}
          {images.length > 1 && (
            <div className="flex justify-center gap-2">
              {images.map((img, i) => (
                <button
                  key={img.src}
                  type="button"
                  onClick={() => emblaApi?.scrollTo(i)}
                  className={`h-2 rounded-full transition-all ${
                    i === selected ? 'w-8 bg-accent' : 'w-2 bg-line hover:bg-muted'
                  }`}
                  aria-label={`Go to image ${i + 1}`}
                />
              ))}
            </div>
          )}

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <motion.a
              href={wa.forProduct(text.name)}
              target="_blank"
              rel="noopener noreferrer"
              animate={{ y: [0, -3, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="flex items-center justify-center gap-2 min-h-[2.75rem] px-6 bg-accent text-white font-semibold rounded-lg hover:bg-accent-dark transition-colors"
            >
              <MessageCircle size={18} />
              {t.products.enquire}
            </motion.a>
            <motion.button
              type="button"
              onClick={onClose}
              animate={{ y: [0, -3, 0] }}
              transition={{ duration: 2, repeat: Infinity, delay: 0.1 }}
              className="flex items-center justify-center gap-2 min-h-[2.75rem] px-6 border-2 border-ink text-ink font-semibold rounded-lg hover:bg-beige transition-colors"
            >
              Close
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

export function Products() {
  const { t } = useLang()
  const wa = useWhatsApp()
  const [category, setCategory] = useState<Category>('led')
  const [selectedCard, setSelectedCard] = useState<{ slug: string; index: number } | null>(null)
  const [box, setBox] = useState<{ slug: string; index: number } | null>(null)
  const items = products.filter((p) => p.category === category)
  const boxText = box ? t.productItems[box.slug] : null
  const boxImages = box ? media.products[box.slug] ?? [] : []

  return (
    <section id="products" className="scroll-mt-16 bg-white py-16 sm:py-24">
      <div className={`container-x transition-all duration-300 ${selectedCard ? 'blur-sm' : ''}`}>
        <Reveal className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading label={t.products.label} heading={t.products.heading} sub={t.products.desc} />
          <CategoryButtons value={category} onChange={setCategory} />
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
              <ProductCard
                key={p.slug}
                product={p}
                index={i}
                isSelected={selectedCard?.slug === p.slug}
                onOpen={(idx) => setSelectedCard({ slug: p.slug, index: idx })}
              />
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {selectedCard && (
          <CategoryModal
            slug={selectedCard.slug}
            startIndex={selectedCard.index}
            onClose={() => setSelectedCard(null)}
          />
        )}
      </AnimatePresence>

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
