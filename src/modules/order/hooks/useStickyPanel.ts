import { useLayoutEffect, useRef, useState } from 'react'

const verticalClearance = 32

export function useStickyPanel() {
  const panelRef = useRef<HTMLElement>(null)
  const [fits, setFits] = useState(false)

  useLayoutEffect(() => {
    const panel = panelRef.current
    if (!panel || typeof ResizeObserver === 'undefined') return

    const measure = () => {
      setFits(panel.getBoundingClientRect().height + verticalClearance <= window.innerHeight)
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(panel)
    window.addEventListener('resize', measure)

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  return { panelRef, fits }
}
