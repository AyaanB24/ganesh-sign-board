import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { business } from '../config/business'
import { showWork } from '../data/sections'
import { useWhatsApp } from '../hooks/useWhatsApp'
import { useLang } from '../i18n/LangContext'
import { LangSwitch } from './LangSwitch'

const SECTION_IDS = showWork
  ? ['home', 'about', 'products', 'work', 'contact']
  : ['home', 'about', 'products', 'contact']

export function Navbar() {
  const { t, lang } = useLang()
  const wa = useWhatsApp()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState('home')

  const labels: Record<string, string> = {
    home: t.nav.home,
    about: t.nav.about,
    products: t.nav.products,
    work: t.nav.work,
    contact: t.nav.contact,
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-40% 0px -55% 0px' },
    )
    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header
      className={`sticky top-0 z-40 border-b bg-ivory/95 backdrop-blur transition-colors duration-300 ${
        scrolled || open ? 'border-line' : 'border-transparent'
      }`}
    >
      <div className="container-x flex h-16 items-center gap-3">
        <a href="#home" className="min-w-0 shrink flex items-center gap-2" aria-label={business.brand.full[lang]}>
          <img 
            src="/logo.svg" 
            alt={business.brand.short[lang]}
            className="h-14 w-auto"
          />
        </a>

        <nav className="ml-auto hidden items-center gap-7 lg:flex" aria-label="Main">
          {SECTION_IDS.map((id) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={active === id ? 'true' : undefined}
              className={`relative py-2 text-[0.92rem] font-semibold transition-colors duration-300 hover:text-accent ${
                active === id ? 'text-accent' : 'text-ink'
              }`}
            >
              {labels[id]}
              <span
                className={`absolute inset-x-0 -bottom-0.5 h-0.5 origin-left bg-accent transition-transform duration-300 ${
                  active === id ? 'scale-x-100' : 'scale-x-0'
                }`}
              />
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:ml-6">
          <LangSwitch />
          <a href={wa.general} target="_blank" rel="noopener noreferrer" className="btn btn-primary !min-h-[2.6rem] hidden !px-5 lg:inline-flex">
            {t.nav.quote}
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <button
            type="button"
            className="-mr-2 inline-flex h-11 w-11 items-center justify-center rounded-lg text-ink lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t.nav.menuClose : t.nav.menuOpen}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="absolute inset-x-0 top-full border-b border-line bg-ivory lg:hidden"
          >
            <nav className="container-x flex flex-col py-3" aria-label="Mobile">
              {SECTION_IDS.map((id) => (
                <a
                  key={id}
                  href={`#${id}`}
                  onClick={() => setOpen(false)}
                  className={`flex min-h-[3.25rem] items-center border-b border-line/70 text-lg font-semibold ${
                    active === id ? 'text-accent' : 'text-ink'
                  }`}
                >
                  {labels[id]}
                </a>
              ))}
              <a
                href={wa.general}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="btn btn-primary my-4"
              >
                {t.nav.quote}
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
