import type { Lang } from '../i18n/types'

export const fill = (s: string, vars: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''))

export const pad2 = (n: number, lang: Lang) =>
  new Intl.NumberFormat(lang === 'mr' ? 'mr-IN-u-nu-deva' : 'en-US', {
    minimumIntegerDigits: 2,
    useGrouping: false,
  }).format(n)
