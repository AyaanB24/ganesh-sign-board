import { MessageCircle, Phone } from 'lucide-react'
import { telHref, useWhatsApp } from '../hooks/useWhatsApp'
import { useLang } from '../i18n/LangContext'

export function StickyContactBar() {
  const { t } = useLang()
  const wa = useWhatsApp()
  return (
    <div
      className="sticky-bar fixed inset-x-0 bottom-0 z-50 border-t border-line bg-ivory md:hidden"
      style={{ height: 'var(--bar-h)', paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="grid h-full grid-cols-2 gap-3 px-4 py-2">
        <a href={telHref} className="btn btn-primary !min-h-0 h-full">
          <Phone size={18} aria-hidden="true" />
          {t.sticky.call}
        </a>
        <a
          href={wa.general}
          target="_blank"
          rel="noopener noreferrer"
          className="btn !min-h-0 h-full border border-accent bg-ivory text-accent hover:bg-beige"
        >
          <MessageCircle size={18} aria-hidden="true" />
          {t.sticky.whatsapp}
        </a>
      </div>
    </div>
  )
}
