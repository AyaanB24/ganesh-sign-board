import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Pause, Play, Volume2, VolumeX } from 'lucide-react'
import { MAX_REELS } from '../data/reels'
import { media, type MediaReel } from '../data/media'
import { isDev } from '../data/sections'
import { useLang } from '../i18n/LangContext'
import { fill, pad2 } from '../lib/format'
import { SectionHeading } from './SectionHeading'

/* ---------- One reel ---------- */
interface PlayerProps {
  reel: MediaReel | null // null = development placeholder slot
  index: number
  total: number
  isPlaying: boolean
  muted: boolean
  onTogglePlay: (i: number) => void
  onToggleMute: () => void
  onBlocked: (i: number) => void
  onForceMute: () => void
}

function ReelPlayer({ reel, index, total, isPlaying, muted, onTogglePlay, onToggleMute, onBlocked, onForceMute }: PlayerProps) {
  const { t, lang } = useLang()
  const videoRef = useRef<HTMLVideoElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const [activated, setActivated] = useState(false)

  useEffect(() => {
    if (isPlaying) setActivated(true)
  }, [isPlaying])

  useEffect(() => {
    if (videoRef.current) videoRef.current.muted = muted
  }, [muted, activated])

  useEffect(() => {
    const v = videoRef.current
    if (!v || !activated) return
    if (isPlaying) {
      const p = v.play()
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          if (!v.muted) {
            // Sound-on autoplay was refused: retry muted
            v.muted = true
            onForceMute()
            v.play().catch(() => onBlocked(index))
          } else {
            onBlocked(index)
          }
        })
      }
    } else {
      v.pause()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, activated])

  const counter = `${pad2(index + 1, lang)} / ${pad2(total, lang)}`

  if (!reel) {
    return (
      <div className="reel-frame relative flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-line bg-beige p-5 text-center text-sm text-muted">
        <span className="absolute left-3 top-3 rounded-md bg-ivory/90 px-2 py-0.5 text-xs font-semibold text-ink">{counter}</span>
        <span className="font-semibold text-ink">DEV placeholder</span>
        Reel slot {index + 1}
        <span className="break-all text-xs">public/reels/reel-{index + 1}.mp4</span>
        <span className="break-all text-xs">public/thumbnails/reel-{index + 1}.jpg</span>
      </div>
    )
  }

  return (
    <div className="reel-frame relative overflow-hidden rounded-xl border border-line bg-beige">
      <video
        ref={videoRef}
        src={activated ? reel.src : undefined}
        poster={reel.poster ?? undefined}
        preload={activated ? 'metadata' : 'none'}
        muted
        loop
        playsInline
        aria-label={fill(t.work.reelN, { n: index + 1 })}
        className="absolute inset-0 h-full w-full object-cover"
        onTimeUpdate={(e) => {
          const v = e.currentTarget
          if (barRef.current && v.duration) barRef.current.style.width = `${(v.currentTime / v.duration) * 100}%`
        }}
      />

      {/* tap anywhere to play / pause */}
      <button
        type="button"
        onClick={() => onTogglePlay(index)}
        aria-label={isPlaying ? t.work.pause : t.work.play}
        className="absolute inset-0 flex items-center justify-center"
      >
        {!isPlaying && (
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-accent text-white shadow-md">
            <Play size={28} className="ml-1" aria-hidden="true" />
          </span>
        )}
      </button>

      <span className="pointer-events-none absolute left-3 top-3 rounded-md bg-ivory/90 px-2 py-0.5 text-xs font-semibold text-ink">
        {counter}
      </span>

      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-3">
        <button
          type="button"
          onClick={() => onTogglePlay(index)}
          aria-label={isPlaying ? t.work.pause : t.work.play}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-ivory/90 text-ink hover:text-accent"
        >
          {isPlaying ? <Pause size={20} aria-hidden="true" /> : <Play size={20} aria-hidden="true" />}
        </button>
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? t.work.unmute : t.work.mute}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-ivory/90 text-ink hover:text-accent"
        >
          {muted ? <VolumeX size={20} aria-hidden="true" /> : <Volume2 size={20} aria-hidden="true" />}
        </button>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-1 bg-ivory/60">
        <div ref={barRef} className="h-full w-0 bg-accent" />
      </div>
    </div>
  )
}

/* ---------- Section ---------- */
function ReelsSection({ slots }: { slots: (MediaReel | null)[] }) {
  const { t, lang } = useLang()
  const reduced = useReducedMotion()
  const total = slots.length
  const itemRefs = useRef<(HTMLDivElement | null)[]>([])
  const [active, setActive] = useState<number | null>(null)
  const [current, setCurrent] = useState(0)
  const [playing, setPlaying] = useState<number | null>(null)
  const [muted, setMuted] = useState(true)

  // Which reel is crossing the vertical middle of the screen
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    const state = new Map<number, boolean>()
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => state.set(Number((e.target as HTMLElement).dataset.index), e.isIntersecting))
        const on = [...state.entries()].filter(([, v]) => v).map(([k]) => k)
        if (on.length) {
          setActive(on[0])
          setCurrent(on[0])
        } else {
          setActive(null)
        }
      },
      { rootMargin: '-45% 0px -45% 0px' },
    )
    itemRefs.current.forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [total])

  // Only the active reel plays; none play when the section is off-screen (or reduced motion is on)
  useEffect(() => {
    if (reduced) {
      setPlaying((p) => (p === active ? p : null))
      return
    }
    setPlaying(active)
  }, [active, reduced])

  const toggle = (i: number) => setPlaying((p) => (p === i ? null : i))
  const scrollToReel = (i: number) =>
    itemRefs.current[i]?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' })

  return (
    <section id="work" className="scroll-mt-16 bg-ivory py-16 sm:py-24">
      <div className="container-x lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
        {/* Sticky intro (desktop) */}
        <div className="lg:sticky lg:top-28 lg:h-fit lg:self-start">
          <SectionHeading label={t.work.label} heading={t.work.heading} sub={t.work.sub} />
          <div className="mt-10 hidden items-stretch gap-5 lg:flex">
            <div className="relative w-0.5 bg-line" aria-hidden="true">
              <div
                className="absolute left-0 top-0 w-full bg-accent transition-[height] duration-500"
                style={{ height: `${((current + 1) / total) * 100}%` }}
              />
            </div>
            <div>
              <p className="text-5xl font-extrabold text-ink">
                {pad2(current + 1, lang)}
                <span className="text-2xl font-semibold text-muted"> / {pad2(total, lang)}</span>
              </p>
              <div className="mt-4 flex gap-2">
                {slots.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => scrollToReel(i)}
                    aria-label={fill(t.work.goTo, { n: i + 1 })}
                    aria-current={i === current ? 'true' : undefined}
                    className="flex h-8 items-center px-0.5"
                  >
                    <span
                      className={`block h-1.5 rounded-full transition-all duration-300 ${
                        i === current ? 'w-8 bg-accent' : 'w-4 bg-line'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Vertical sequence of reels */}
        <div className="mt-10 flex flex-col items-center gap-6 lg:mt-0 lg:gap-0">
          {slots.map((reel, i) => (
            <div
              key={reel ? reel.src : `slot-${i}`}
              data-index={i}
              ref={(el) => {
                itemRefs.current[i] = el
              }}
              className="flex w-full items-center justify-center lg:min-h-[92svh]"
            >
              <motion.div
                initial={reduced ? false : { opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
              >
                <div
                  className="transition-all duration-500 lg:data-[active=false]:scale-95 lg:data-[active=false]:opacity-50"
                  data-active={active === i || active === null ? 'true' : 'false'}
                >
                  <ReelPlayer
                    reel={reel}
                    index={i}
                    total={total}
                    isPlaying={playing === i}
                    muted={muted}
                    onTogglePlay={toggle}
                    onToggleMute={() => setMuted((m) => !m)}
                    onBlocked={(n) => setPlaying((p) => (p === n ? null : p))}
                    onForceMute={() => setMuted(true)}
                  />
                </div>
              </motion.div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function OurWork() {
  const reels = media.reels.slice(0, MAX_REELS)
  // Production: only real reels. Development: show empty slots so the layout can be previewed.
  const slots: (MediaReel | null)[] = reels.length
    ? reels
    : isDev
      ? Array.from({ length: MAX_REELS }, () => null)
      : []
  if (slots.length === 0) return null
  return <ReelsSection slots={slots} />
}
