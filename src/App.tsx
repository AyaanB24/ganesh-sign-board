import { useEffect } from 'react'
import { About } from './components/About'
import { Contact } from './components/Contact'
import { Footer } from './components/Footer'
import { Hero } from './components/Hero'
import { Navbar } from './components/Navbar'
import { OurWork } from './components/OurWork'
import { Products } from './components/Products'
import { StickyContactBar } from './components/StickyContactBar'
import { business } from './config/business'
import { LangProvider, useLang } from './i18n/LangContext'

function useStructuredData() {
  useEffect(() => {
    const b = business
    const sameAs = Object.values(b.social).filter(Boolean)
    const data: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      name: b.brand.full.en,
      description: 'Signboards, LED lettering, acrylic nameplates and decorative carving.',
      telephone: b.phoneTel,
      foundingDate: String(b.established),
      address: {
        '@type': 'PostalAddress',
        streetAddress: b.addressParts.street,
        addressLocality: b.addressParts.locality,
        addressRegion: b.addressParts.region,
        postalCode: b.addressParts.postalCode,
        addressCountry: b.addressParts.country,
      },
      openingHoursSpecification: [
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: b.openingHours.days,
          opens: b.openingHours.opens,
          closes: b.openingHours.closes,
        },
      ],
    }
    if (b.siteUrl) data.url = b.siteUrl
    if (sameAs.length) data.sameAs = sameAs
    const el = document.createElement('script')
    el.type = 'application/ld+json'
    el.id = 'ld-json'
    el.text = JSON.stringify(data)
    document.head.appendChild(el)
    return () => el.remove()
  }, [])
}

function Page() {
  const { t } = useLang()
  useStructuredData()
  return (
    <>
      <a
        href="#main"
        className="sr-only z-[70] rounded-lg bg-accent px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        {t.nav.skip}
      </a>
      <Navbar />
      <main id="main">
        <Hero />
        <About />
        <Products />
        <OurWork />
        <Contact />
      </main>
      <Footer />
      <StickyContactBar />
    </>
  )
}

export default function App() {
  return (
    <LangProvider>
      <Page />
    </LangProvider>
  )
}
