import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, ChevronDown } from 'lucide-react'
import { HERO_INTERVAL_MS, heroOptions } from '../data/hero'
import { media } from '../data/media'
import { showWork } from '../data/sections'
import { useInView } from '../hooks/useInView'
import { useWhatsApp } from '../hooks/useWhatsApp'
import { useLang } from '../i18n/LangContext'

interface Slide {
  key: string
  src?: string
  width?: number
  height?: number
  focalDesktop: string
  focalMobile: string
  fit: 'cover' | 'contain'
}

const slides: Slide[] = media.hero.length
  ? media.hero.map((img) => ({
      key: img.name,
      src: img.src,
      width: img.width,
      height: img.height,
      focalDesktop: heroOptions[img.name]?.focalDesktop ?? 'center',
      focalMobile: heroOptions[img.name]?.focalMobile ?? 'center',
      fit: heroOptions[img.name]?.fit ?? 'cover',
    }))
  : [{ key: 'placeholder', focalDesktop: 'center', focalMobile: 'center', fit: 'cover' }]

export function Hero() {
  const { t, lang } = useLang()
  const wa = useWhatsApp()
  const reduced = useReducedMotion()
  const sectionRef = useRef<HTMLElement>(null)
  const inView = useInView(sectionRef, { threshold: 0.25 })
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768)

  // Build slides based on screen size
  const heroSlides: Slide[] = (() => {
    // Use separate desktop/mobile images if available
    if (isMobile && media.heroMobile?.length) {
      return media.heroMobile.map((img) => ({
        key: `mobile-${img.name}`,
        src: img.src,
        width: img.width,
        height: img.height,
        focalDesktop: 'center',
        focalMobile: 'center',
        fit: 'cover' as const,
      }))
    }
    
    if (!isMobile && media.heroDesktop?.length) {
      return media.heroDesktop.map((img) => ({
        key: `desktop-${img.name}`,
        src: img.src,
        width: img.width,
        height: img.height,
        focalDesktop: 'center',
        focalMobile: 'center',
        fit: 'cover' as const,
      }))
    }
    
    // Fall back to default hero images
    return slides
  })()

  const count = heroSlides.length

  const [pos, setPos] = useState({ index: 0, prev: -1 })
  const [userPaused, setUserPaused] = useState(false)
  const [touching, setTouching] = useState(false)
  const startX = useRef<number | null>(null)

  useEffect(() => {
    if (reduced) setUserPaused(true)
  }, [reduced])

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768)
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const go = (delta: number) =>
    setPos((p) => ({ index: (p.index + delta + count) % count, prev: p.index }))
  const goTo = (i: number) => setPos((p) => (p.index === i ? p : { index: i, prev: p.index }))

  useEffect(() => {
    if (count < 2 || userPaused || !inView) return
    const id = window.setTimeout(() => {
      setPos((p) => ({ index: (p.index + 1) % count, prev: p.index }))
    }, HERO_INTERVAL_MS)
    return () => window.clearTimeout(id)
  }, [pos.index, userPaused, inView, count])

  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button,a')) return
    startX.current = e.clientX
    setTouching(true)
  }
  const endPointer = (e: React.PointerEvent) => {
    if (startX.current === null) return
    const dx = e.clientX - startX.current
    startX.current = null
    setTouching(false)
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
  }

  const isMarathi = lang === 'mr'

  return (
    <section
      id="home"
      ref={sectionRef}
      className="hero relative overflow-hidden bg-black"
      aria-roledescription="carousel"
      onPointerDown={onPointerDown}
      onPointerUp={endPointer}
      onPointerCancel={endPointer}
      style={{ 
        opacity: 1,
        minHeight: isMobile ? '100vh' : '100vh',
        height: isMobile ? 'auto' : '100vh'
      }}
    >
      {/* Background slideshow */}
      <div className="absolute inset-0" style={{ opacity: 1 }}>
        {heroSlides.map((s, i) => {
          const isActive = i === pos.index
          const alt = i === 0 ? t.hero.altShop : t.hero.altWork
          const focal = isMobile ? s.focalMobile : s.focalDesktop

          return (
            <div
              key={s.key}
              className="absolute inset-0 transition-opacity duration-1000 ease-in-out"
              style={{ opacity: isActive ? 1 : 0 }}
              aria-hidden={!isActive}
            >
              {s.src ? (
                <img
                  src={s.src}
                  alt={isActive ? alt : ''}
                  width={s.width}
                  height={s.height}
                  loading={i === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                  draggable={false}
                  {...(i === 0 ? ({ fetchpriority: 'high' } as Record<string, string>) : {})}
                  className="absolute inset-0 h-full w-full object-cover"
                  style={{ objectPosition: focal }}
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-black" />
              )}
            </div>
          )
        })}

        {/* Adaptive overlay - vignette effect focusing on center */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `
              radial-gradient(
                ellipse 600px 500px at center,
                rgba(0, 0, 0, 0.45) 0%,
                rgba(0, 0, 0, 0.55) 50%,
                rgba(0, 0, 0, 0.75) 100%
              )
            `,
            opacity: 1,
          }}
        />
      </div>

      {/* Hero content - perfectly centered in middle */}
      <div
        className="absolute inset-0"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          position: 'relative',
          zIndex: 10,
          opacity: 1,
          padding: isMobile ? '60px 12px 80px 12px' : '40px',
          WebkitFontSmoothing: 'antialiased',
          MozOsxFontSmoothing: 'grayscale',
          minHeight: '100%',
          maxHeight: '100vh',
          overflowY: isMobile ? 'visible' : 'hidden',
        }}
      >
        {/* Eyebrow - optional on mobile */}
        {!isMobile && (
          <motion.p
            initial={reduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut', delay: 0 }}
            style={{
              fontSize: '12px',
              fontWeight: 600,
              color: '#FFD89B',
              opacity: 1,
              fontFamily: isMarathi ? 'Mukta, sans-serif' : 'Manrope, sans-serif',
              marginBottom: '16px',
              letterSpacing: '1.2px',
              textTransform: 'uppercase',
              WebkitFontSmoothing: 'antialiased',
              textShadow: '0 2px 8px rgba(0, 0, 0, 0.5)',
            }}
          >
            {t.hero.eyebrow}
          </motion.p>
        )}

        {/* Main Heading - Premium typography */}
        <motion.h1
          initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut', delay: 0.1 }}
          style={{
            fontSize: isMobile ? 'clamp(28px, 7vw, 42px)' : 'clamp(48px, 6vw, 76px)',
            fontWeight: 800,
            lineHeight: isMobile ? 1.25 : 1.1,
            color: '#FFFFFF',
            opacity: 1,
            fontFamily: isMarathi ? 'Mukta, sans-serif' : 'Manrope, sans-serif',
            maxWidth: isMobile ? 'calc(100vw - 16px)' : '920px',
            margin: isMobile ? '0 auto 12px' : '0 auto 20px',
            textAlign: 'center',
            wordSpacing: '0.1em',
            WebkitFontSmoothing: 'antialiased',
            MozOsxFontSmoothing: 'grayscale',
            textRendering: 'optimizeLegibility',
            letterSpacing: isMarathi ? '0' : '-0.02em',
            textShadow: '0 2px 12px rgba(0, 0, 0, 0.6)',
            padding: '0 12px',
          }}
        >
          {isMarathi ? (
            <>
              {t.hero.line1}
              <br />
              <span style={{ color: '#FFD89B' }}>{t.hero.line2}</span>
            </>
          ) : (
            <>
              {t.hero.line1}
              <br />
              <span style={{ color: '#FFD89B' }}>{t.hero.line2}</span>
            </>
          )}
        </motion.h1>

        {/* Description - Elegant and highly readable */}
        <motion.p
          initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
          style={{
            fontSize: isMobile ? '14px' : '19px',
            fontWeight: 500,
            lineHeight: 1.6,
            color: '#FFFFFF',
            opacity: 0.95,
            fontFamily: isMarathi ? 'Mukta, sans-serif' : 'Manrope, sans-serif',
            maxWidth: isMobile ? 'calc(100vw - 16px)' : '720px',
            margin: isMobile ? '0 auto 16px' : '0 auto 28px',
            textAlign: 'center',
            WebkitFontSmoothing: 'antialiased',
            textShadow: '0 1px 6px rgba(0, 0, 0, 0.5)',
            letterSpacing: isMarathi ? '0.4px' : '0',
            padding: '0 12px',
          }}
        >
          {t.hero.sub}
        </motion.p>

        {/* CTA Buttons - Premium styling with high contrast */}
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut', delay: 0.3 }}
          style={{
            display: 'flex',
            flexDirection: isMobile ? 'column' : 'row',
            gap: isMobile ? '12px' : '18px',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: isMobile ? '20px' : '28px',
            marginTop: '0',
            width: isMobile ? '100%' : 'auto',
            paddingLeft: isMobile ? '12px' : '0',
            paddingRight: isMobile ? '12px' : '0',
          }}
        >
          {/* Primary CTA Button */}
          <motion.a
            href={wa.general}
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.96 }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              height: isMobile ? '48px' : '52px',
              paddingLeft: isMobile ? '24px' : '32px',
              paddingRight: isMobile ? '24px' : '32px',
              backgroundColor: '#FFD89B',
              color: '#1A1A1A',
              borderRadius: '10px',
              fontWeight: 700,
              fontSize: isMobile ? '14px' : '16px',
              textDecoration: 'none',
              border: 'none',
              cursor: 'pointer',
              fontFamily: isMarathi ? 'Mukta, sans-serif' : 'Manrope, sans-serif',
              transition: 'all 350ms cubic-bezier(0.34, 1.56, 0.64, 1)',
              opacity: 1,
              whiteSpace: 'nowrap',
              boxShadow: '0 12px 32px rgba(255, 216, 155, 0.35)',
              WebkitFontSmoothing: 'antialiased',
              minWidth: isMobile ? '100%' : 'auto',
              letterSpacing: isMarathi ? '0.3px' : '0',
              textShadow: '0 1px 4px rgba(26, 26, 26, 0.3)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#FFEB99'
              e.currentTarget.style.boxShadow = '0 16px 40px rgba(255, 216, 155, 0.45)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#FFD89B'
              e.currentTarget.style.boxShadow = '0 12px 32px rgba(255, 216, 155, 0.35)'
            }}
          >
            {t.hero.primary}
            <ArrowUpRight size={isMobile ? 16 : 18} strokeWidth={2.5} aria-hidden="true" />
          </motion.a>

          {/* Secondary CTA Button */}
          <motion.a
            href={showWork ? '#work' : '#products'}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.96 }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              height: isMobile ? '48px' : '52px',
              paddingLeft: isMobile ? '24px' : '32px',
              paddingRight: isMobile ? '24px' : '32px',
              backgroundColor: 'rgba(255, 255, 255, 0.15)',
              color: '#FFFFFF',
              border: '2.5px solid #FFFFFF',
              borderRadius: '10px',
              fontWeight: 700,
              fontSize: isMobile ? '14px' : '16px',
              textDecoration: 'none',
              cursor: 'pointer',
              fontFamily: isMarathi ? 'Mukta, sans-serif' : 'Manrope, sans-serif',
              transition: 'all 350ms cubic-bezier(0.34, 1.56, 0.64, 1)',
              opacity: 1,
              whiteSpace: 'nowrap',
              backdropFilter: 'blur(8px)',
              WebkitFontSmoothing: 'antialiased',
              minWidth: isMobile ? '100%' : 'auto',
              letterSpacing: isMarathi ? '0.3px' : '0',
              textShadow: '0 1px 4px rgba(0, 0, 0, 0.4)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.25)'
              e.currentTarget.style.borderColor = '#FFEB99'
              e.currentTarget.style.color = '#FFEB99'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.15)'
              e.currentTarget.style.borderColor = '#FFFFFF'
              e.currentTarget.style.color = '#FFFFFF'
            }}
          >
            {t.hero.secondary}
          </motion.a>
        </motion.div>
      </div>

      {/* Bottom indicators - Minimal and elegant */}
      <div
        className="absolute inset-x-0 flex items-center justify-center gap-6"
        style={{ 
          zIndex: 20,
          bottom: isMobile ? '12px' : '32px'
        }}
      >
        {/* Pagination dots */}
        {count > 1 && (
          <motion.div
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, ease: 'easeOut', delay: 0.5 }}
            className="flex items-center gap-2"
          >
            {heroSlides.map((s, i) => (
              <button
                key={s.key}
                type="button"
                aria-label={`Slide ${i + 1}`}
                aria-current={i === pos.index ? 'true' : undefined}
                onClick={() => goTo(i)}
                style={{
                  width: i === pos.index ? '32px' : '8px',
                  height: '8px',
                  borderRadius: '999px',
                  backgroundColor: i === pos.index ? '#FFD89B' : 'rgba(255, 255, 255, 0.5)',
                  cursor: 'pointer',
                  border: 'none',
                  transition: 'all 350ms cubic-bezier(0.34, 1.56, 0.64, 1)',
                  opacity: 1,
                  padding: '0',
                  boxShadow: i === pos.index ? '0 4px 12px rgba(255, 216, 155, 0.4)' : 'none',
                }}
              />
            ))}
          </motion.div>
        )}

        {/* Scroll indicator */}
        <motion.a
          href="#about"
          aria-label={t.hero.scrollDown}
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, ease: 'easeOut', delay: 0.6 }}
          whileHover={{ scale: 1.15 }}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '48px',
            width: '48px',
            borderRadius: '50%',
            border: '2.5px solid #FFD89B',
            color: '#FFD89B',
            cursor: 'pointer',
            transition: 'all 300ms ease',
            opacity: 1,
            textDecoration: 'none',
            backgroundColor: 'rgba(255, 216, 155, 0.1)',
            backdropFilter: 'blur(8px)',
            boxShadow: '0 4px 16px rgba(255, 216, 155, 0.2)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(255, 216, 155, 0.15)'
            e.currentTarget.style.borderColor = '#FFEB99'
            e.currentTarget.style.boxShadow = '0 6px 20px rgba(255, 216, 155, 0.35)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(255, 216, 155, 0.1)'
            e.currentTarget.style.borderColor = '#FFD89B'
            e.currentTarget.style.boxShadow = '0 4px 16px rgba(255, 216, 155, 0.2)'
          }}
        >
          <motion.div
            animate={{ y: [0, 5, 0] }}
            transition={{ duration: 1.8, repeat: Infinity }}
          >
            <ChevronDown size={22} strokeWidth={2.5} aria-hidden="true" />
          </motion.div>
        </motion.a>
      </div>
    </section>
  )
}
