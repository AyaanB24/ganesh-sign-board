import { useLang } from '../i18n/LangContext'
import type { Lang } from '../i18n/types'

const options: { id: Lang; label: string }[] = [
  { id: 'mr', label: 'मराठी' },
  { id: 'en', label: 'EN' },
]

export function LangSwitch() {
  const { lang, setLang, t } = useLang()
  return (
    <div
      role="group"
      aria-label={t.nav.langLabel}
      className="inline-flex shrink-0 items-center rounded-md border border-line bg-white p-0.5 text-[0.82rem] font-semibold"
    >
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          lang={o.id}
          aria-pressed={lang === o.id}
          onClick={() => setLang(o.id)}
          className={`min-h-[2.25rem] rounded px-2.5 transition-colors duration-300 ${
            lang === o.id ? 'bg-accent text-white' : 'text-ink hover:text-accent'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
