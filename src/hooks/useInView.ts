import { useEffect, useState, type RefObject } from 'react'

export function useInView<T extends Element>(
  ref: RefObject<T>,
  opts: { rootMargin?: string; threshold?: number } = {},
): boolean {
  const [inView, setInView] = useState(false)
  const { rootMargin, threshold } = opts
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!('IntersectionObserver' in window)) {
      setInView(true)
      return
    }
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin, threshold })
    io.observe(el)
    return () => io.disconnect()
  }, [ref, rootMargin, threshold])
  return inView
}
