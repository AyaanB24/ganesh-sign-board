import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { en } from './en'
import { mr, type Dict } from './mr'
import type { Bilingual, Lang } from './types'

const dicts: Record<Lang, Dict> = { mr, en }
const STORAGE_KEY = 'ganesh-art-lang'

interface LangCtx {
  lang: Lang
  setLang: (l: Lang) => void
  t: Dict
  pick: (b: Bilingual) => string
}

const Ctx = createContext<LangCtx | null>(null)

function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'mr' || saved === 'en') return saved
  } catch {
    /* storage unavailable */
  }
  return 'mr'
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang)

  const setLang = useCallback((l: Lang) => {
    setLangState(l)
    try {
      localStorage.setItem(STORAGE_KEY, l)
    } catch {
      /* ignore */
    }
  }, [])

  useEffect(() => {
    const d = dicts[lang]
    document.documentElement.lang = lang
    document.title = d.meta.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', d.meta.description)
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', d.meta.title)
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', d.meta.description)
  }, [lang])

  const value = useMemo<LangCtx>(
    () => ({ lang, setLang, t: dicts[lang], pick: (b) => b[lang] }),
    [lang, setLang],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useLang(): LangCtx {
  const v = useContext(Ctx)
  if (!v) throw new Error('useLang must be used inside LangProvider')
  return v
}
