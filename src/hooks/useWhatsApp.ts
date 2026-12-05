import { business } from '../config/business'
import { fill } from '../lib/format'
import { useLang } from '../i18n/LangContext'

const link = (text: string) => `https://wa.me/${business.whatsappNumber}?text=${encodeURIComponent(text)}`

export function useWhatsApp() {
  const { t, lang } = useLang()
  const brand = business.brand.full[lang]
  return {
    general: link(fill(t.wa.general, { brand })),
    forProduct: (name: string) => link(fill(t.wa.product, { brand, name })),
  }
}

export const telHref = `tel:${business.phoneTel}`
