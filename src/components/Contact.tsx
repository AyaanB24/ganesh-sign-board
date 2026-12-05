import type { ReactNode } from 'react'
import { ArrowUpRight, Clock, Instagram, MapPin, MessageCircle, Phone } from 'lucide-react'
import { business } from '../config/business'
import { telHref, useWhatsApp } from '../hooks/useWhatsApp'
import { useLang } from '../i18n/LangContext'
import { Reveal } from './Reveal'
import { SectionHeading } from './SectionHeading'

function Row({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="flex gap-4 border-b border-line py-4 last:border-b-0">
      <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-beige text-accent">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-sm text-muted">{label}</p>
        <div className="text-base font-semibold text-ink">{children}</div>
      </div>
    </div>
  )
}

export function Contact() {
  const { t, lang, pick } = useLang()
  const wa = useWhatsApp()

  return (
    <section id="contact" className="scroll-mt-16 bg-beige py-16 sm:py-24">
      <div className="container-x grid gap-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-center lg:gap-16">
        <Reveal>
          <SectionHeading label={t.contact.label} heading={t.contact.heading} sub={t.contact.sub} />
          <div className="mt-8 flex flex-col gap-3 min-[420px]:flex-row">
            <a href={wa.general} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
              {t.contact.quote}
              <ArrowUpRight size={18} aria-hidden="true" />
            </a>
            <a href={telHref} className="btn btn-secondary">
              <Phone size={18} aria-hidden="true" />
              {t.contact.call}
            </a>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="rounded-xl border border-line bg-white px-5 py-2 sm:px-7">
            <p className="border-b border-line py-4 text-xl font-extrabold text-ink">
              {business.brand.full[lang]}
              <span className="text-accent">.</span>
              <span className="ml-2 text-sm font-medium text-muted">{business.brand.tagline[lang]}</span>
            </p>
            <Row icon={<Phone size={18} aria-hidden="true" />} label={t.contact.phone}>
              <a href={telHref} className="hover:text-accent">{business.phoneDisplay}</a>
            </Row>
            <Row icon={<MessageCircle size={18} aria-hidden="true" />} label={t.contact.whatsapp}>
              <a href={wa.general} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
                {business.phoneDisplay}
              </a>
            </Row>
            <Row icon={<MapPin size={18} aria-hidden="true" />} label={t.contact.address}>
              <p className="font-medium">{pick(business.address)}</p>
              <a
                href={business.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex min-h-[2.5rem] items-center gap-1 text-sm font-semibold text-accent hover:text-accent-dark"
              >
                {t.contact.directions}
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </Row>
            <Row icon={<Clock size={18} aria-hidden="true" />} label={t.contact.hours}>
              {pick(business.hours)}
            </Row>
            {business.social.instagram && (
              <Row icon={<Instagram size={18} aria-hidden="true" />} label={t.contact.instagram}>
                <a href={business.social.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
                  Instagram
                </a>
              </Row>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
