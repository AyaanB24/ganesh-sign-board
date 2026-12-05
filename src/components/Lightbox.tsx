import { useCallback, useEffect, useRef, useState } from 'react'
import useEmblaCarousel from 'embla-carousel-react'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, MessageCircle, X } from 'lucide-react'
import type { MediaImage } from '../data/media'
import { useLang } from '../i18n/LangContext'
import { fill } from '../lib/format'

interface Props {
  title: string
  images: MediaImage[]
  startIndex: number
  whatsappHref: string
  onClose: () => void
}

export function Lightbox({ title, images, startIndex, whatsappHref, onClose }: Props) {
  const { t } = useLang()
  const [emblaRef, emblaApi] = useEmblaCarousel({ startIndex, loop: false })
  const [selected, setSelected] = useState(startIndex)
  const closeRef = useRef<HTMLButtonElement>(null)

  // Lock page scroll, flag overlay (hides the mobile contact bar), restore focus on close
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.body.dataset.overlay = 'open'
    closeRef.current?.focus()
    return () => {
      document.body.style.overflow = prevOverflow
      delete document.body.dataset.overlay
      previouslyFocused?.focus?.()
    }
  }, [])

  useEffect(() => {
    if (!emblaApi) return
    const onSelect = () => setSelected(emblaApi.selectedScrollSnap())
    emblaApi.on('select', onSelect)
    onSelect()
    return () => {
      emblaApi.off('select', onSelect)
    }
  }, [emblaApi])

  const prev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi])
  const next = useCallback(() => emblaApi?.scrollNext(), [emblaApi])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') prev()
      if (e.key === 'ArrowRight') next()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose, prev, next])

  const multi = images.length > 1

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 z-[60] flex flex-col bg-ivory"
    >
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2 pt-[max(0.5rem,env(safe-area-inset-top))]">
        <div className="min-w-0">
          <p className="truncate text-base font-bold text-ink">{title}</p>
          {multi && (
            <p className="text-xs text-muted">{fill(t.products.photoN, { n: selected + 1, total: images.length })}</p>
          )}
        </div>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label={t.products.close}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-ink hover:text-accent"
        >
          <X size={26} />
        </button>
      </div>

      <div className="relative min-h-0 flex-1">
        <div className="h-full overflow-hidden" ref={emblaRef}>
          <div className="flex h-full">
            {images.map((img, i) => (
              <div key={img.src} className="flex h-full min-w-0 flex-[0_0_100%] items-center justify-center p-3 sm:p-6">
                <img
                  src={img.src}
                  alt={`${title} (${i + 1})`}
                  width={img.width}
                  height={img.height}
                  decoding="async"
                  draggable={false}
                  className="max-h-full max-w-full object-contain"
                />
              </div>
            ))}
          </div>
        </div>
        {multi && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label={t.products.prevPhoto}
              className="absolute left-2 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg border border-line bg-white/90 text-ink hover:text-accent sm:flex"
            >
              <ChevronLeft size={22} />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label={t.products.nextPhoto}
              className="absolute right-2 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg border border-line bg-white/90 text-ink hover:text-accent sm:flex"
            >
              <ChevronRight size={22} />
            </button>
          </>
        )}
      </div>

      <div className="flex items-center gap-3 border-t border-line px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto">
          {multi &&
            images.map((img, i) => (
              <button
                key={img.src}
                type="button"
                onClick={() => emblaApi?.scrollTo(i)}
                aria-label={fill(t.products.photoN, { n: i + 1, total: images.length })}
                aria-current={i === selected ? 'true' : undefined}
                className={`h-12 w-12 shrink-0 overflow-hidden rounded-md border-2 transition-colors ${
                  i === selected ? 'border-accent' : 'border-transparent opacity-70'
                }`}
              >
                <img src={img.src} alt="" loading="lazy" className="h-full w-full object-cover" />
              </button>
            ))}
        </div>
        <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="btn btn-primary !min-h-[2.75rem] shrink-0 !px-4">
          <MessageCircle size={18} aria-hidden="true" />
          {t.products.enquire}
        </a>
      </div>
    </motion.div>
  )
}
