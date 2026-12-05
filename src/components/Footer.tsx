import { Facebook, Instagram, Youtube } from 'lucide-react'
import { business } from '../config/business'
import { showWork } from '../data/sections'
import { telHref } from '../hooks/useWhatsApp'
import { useLang } from '../i18n/LangContext'

export function Footer() {
  const { t, lang, pick } = useLang()
  const links = [
    { id: 'home', label: t.nav.home },
    { id: 'about', label: t.nav.about },
    { id: 'products', label: t.nav.products },
    ...(showWork ? [{ id: 'work', label: t.nav.work }] : []),
    { id: 'contact', label: t.nav.contact },
  ]
  const socials = [
    { href: business.social.instagram, label: 'Instagram', Icon: Instagram },
    { href: business.social.facebook, label: 'Facebook', Icon: Facebook },
    { href: business.social.youtube, label: 'YouTube', Icon: Youtube },
  ].filter((s) => s.href)

  return (
    <footer className="border-t border-line bg-ivory">
      <div className="container-x grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.4fr]">
        <div>
          <p className="text-2xl font-extrabold text-ink">
            {business.brand.full[lang]}
            <span className="text-accent">.</span>
          </p>
          <p className="mt-1 text-sm font-semibold text-accent">{t.footer.est}</p>
          <p className="mt-3 max-w-xs text-sm text-muted">{t.footer.desc}</p>
        </div>

        <nav aria-label={t.footer.links}>
          <p className="mb-3 text-sm font-bold text-ink">{t.footer.links}</p>
          <ul className="space-y-1">
            {links.map((l) => (
              <li key={l.id}>
                <a href={`#${l.id}`} className="inline-flex min-h-[2.25rem] items-center text-sm text-muted hover:text-accent">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="mb-3 text-sm font-bold text-ink">{t.footer.contact}</p>
          <p className="text-sm text-muted">{pick(business.address)}</p>
          <a href={telHref} className="mt-2 inline-flex min-h-[2.25rem] items-center text-sm font-semibold text-ink hover:text-accent">
            {business.phoneDisplay}
          </a>
          <p className="text-sm text-muted">{pick(business.hours)}</p>
          {socials.length > 0 && (
            <div className="mt-4">
              <p className="mb-2 text-sm font-bold text-ink">{t.footer.follow}</p>
              <div className="flex gap-2">
                {socials.map(({ href, label, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-white text-ink hover:border-accent hover:text-accent"
                  >
                    <Icon size={18} aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="border-t border-line">
        <p className="container-x py-4 text-xs text-muted">
          © {new Date().getFullYear()} {business.brand.full[lang]}. {t.footer.rights}
        </p>
      </div>
    </footer>
  )
}
