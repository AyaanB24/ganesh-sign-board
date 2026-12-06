import { Check } from 'lucide-react'
import { business } from '../config/business'
import { media } from '../data/media'
import { isDev } from '../data/sections'
import { useLang } from '../i18n/LangContext'
import { Reveal } from './Reveal'
import { SectionHeading } from './SectionHeading'

export function About() {
  const { t, lang, pick } = useLang()
  const photo = media.about[0]
  const ownerName = pick(business.owner.name)
  const hasPortrait = Boolean(photo) || isDev
  const showCaption = Boolean(photo) || Boolean(ownerName) || isDev

  return (
    <section id="about" className="scroll-mt-16 bg-beige py-16 sm:py-24">
      <div
        className={`container-x grid items-center gap-10 lg:gap-16 ${
          hasPortrait ? 'lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]' : 'max-w-3xl'
        }`}
      >
        {hasPortrait && (
          <Reveal className="mx-auto w-full max-w-[15rem] sm:max-w-[17rem] lg:max-w-[22rem]">
            <div className="relative">
              <div
                className="absolute inset-0 translate-x-3 translate-y-3 rounded-xl border border-accent/40"
                aria-hidden="true"
              />
              <div className="relative aspect-[3/4] overflow-hidden rounded-xl border border-line bg-white">
                {photo ? (
                  <img
                    src={photo.src}
                    alt={t.about.ownerAlt}
                    width={photo.width}
                    height={photo.height}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-2 border-2 border-dashed border-line p-4 text-center text-xs text-muted">
                    <span className="font-semibold text-ink">DEV placeholder</span>
                    Owner photograph (3:4). Add public/images/about/owner.jpg
                  </div>
                )}
              </div>
            </div>
            {showCaption && (
              <div className="mt-6 text-center">
                <p className="text-lg font-bold text-ink">कै.श्री.गणेश अनंत खडके</p>
                <p className="text-sm text-muted mt-1">संस्थापक, गणेश आर्ट (१९९२)</p>
              </div>
            )}
          </Reveal>
        )}

        <Reveal delay={0.1}>
          <SectionHeading label={t.about.label} heading={t.about.heading} />
          <p className="mt-5 inline-flex items-center rounded-md border border-accent/40 bg-white px-3 py-1 text-sm font-semibold text-accent">
            {t.about.since}
          </p>
          <div className="mt-6 max-w-3xl space-y-5 text-base text-ink/85 sm:text-lg leading-relaxed">
            <p>{t.about.p1}</p>
            <p>{t.about.p2}</p>
            <p>{t.about.p3}</p>
            <p>{t.about.p4}</p>
            <p>{t.about.p5}</p>
          </div>
          <ul className="mt-8 space-y-3">
            {t.about.points.map((p) => (
              <li key={p} className="flex items-start gap-3 text-[0.98rem] font-medium text-ink">
                <Check size={18} className="mt-1.5 shrink-0 text-accent" aria-hidden="true" />
                {p}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}
