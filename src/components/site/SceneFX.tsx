'use client'

import { useEffect } from 'react'

/**
 * Scroll driver for the cinematic scene design (Issue #214).
 * Publishes page/hero/specimen scroll progress as CSS variables on <html>
 * so scene layers (hero parallax, EXP bar, SPECIMEN exploded view) can
 * react without re-rendering React.
 * Does nothing when the visitor prefers reduced motion: the static layout
 * in scene.css / reduced-motion.css is the fallback.
 */
export function SceneFX() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const root = document.documentElement
    const hero = document.getElementById('top')
    const expPct = document.querySelector<HTMLElement>('[data-exp-pct]')
    const specimen = document.getElementById('specimen')
    const specimenPct = document.querySelector<HTMLElement>('[data-specimen-pct]')
    let frame = 0

    const apply = () => {
      frame = 0
      const max = root.scrollHeight - window.innerHeight
      const page = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      root.style.setProperty('--scroll-p', page.toFixed(4))
      if (expPct) expPct.textContent = `${Math.round(page * 100)}%`
      if (hero) {
        const rect = hero.getBoundingClientRect()
        const heroP = rect.height > 0 ? Math.min(1, Math.max(0, -rect.top / rect.height)) : 0
        root.style.setProperty('--hero-p', heroP.toFixed(4))
      }
      if (specimen) {
        const rect = specimen.getBoundingClientRect()
        const range = rect.height - window.innerHeight
        const specimenP = range > 0 ? Math.min(1, Math.max(0, -rect.top / range)) : 0
        root.style.setProperty('--specimen-p', specimenP.toFixed(4))
        if (specimenPct) specimenPct.textContent = `${Math.round(specimenP * 100)}%`
      }
    }
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(apply)
    }
    apply()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  return null
}
