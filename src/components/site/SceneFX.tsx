'use client'

import { useEffect } from 'react'

/**
 * Scroll driver for the cinematic scene design (Issue #214).
 * Publishes page/hero/specimen scroll progress as CSS variables on <html>
 * so scene layers (hero parallax, EXP bar, SPECIMEN exploded view) can
 * react without re-rendering React. The Works scene (Issue #216) keeps
 * its progress on the section element itself (--works-p / --works-f) and
 * gets per-panel visibility toggles so stacked panels never intercept
 * clicks or tab focus while faded out. The Process scene (Issue #217)
 * does the same with --process-p / --process-f so its five steps can
 * light up one after another under the pin.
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
    const works = document.getElementById('works')
    const worksPct = document.querySelector<HTMLElement>('[data-works-pct]')
    const worksPanels = Array.from(document.querySelectorAll<HTMLElement>('[data-works-panel]'))
    const process = document.getElementById('process')
    const processPct = document.querySelector<HTMLElement>('[data-process-pct]')
    const processSteps = Array.from(document.querySelectorAll<HTMLElement>('[data-process-step]'))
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
      if (works && worksPanels.length > 0) {
        const rect = works.getBoundingClientRect()
        const range = rect.height - window.innerHeight
        const worksP = range > 0 ? Math.min(1, Math.max(0, -rect.top / range)) : 0
        const count = worksPanels.length
        const focus = worksP * (count - 1)
        works.style.setProperty('--works-p', worksP.toFixed(4))
        works.style.setProperty('--works-f', focus.toFixed(4))
        // The pin only exists on wide screens; below that the panels are a
        // static list and must all stay visible.
        const pinned = window.innerWidth > 900
        worksPanels.forEach((panel, index) => {
          if (!pinned) {
            panel.style.visibility = ''
            return
          }
          // Mirrors the sequential fade ramps in scene.css (Issue #228):
          // the outgoing panel is fully gone before the next one enters.
          const enter = Math.min(1, Math.max(0, (focus - index + 0.45) / 0.45))
          const exit = index === count - 1 ? 0 : Math.min(1, Math.max(0, (focus - index) / 0.45))
          panel.style.visibility = enter * (1 - exit) > 0.02 ? 'visible' : 'hidden'
        })
        if (worksPct) {
          const active = Math.min(count - 1, Math.max(0, Math.round(focus)))
          worksPct.textContent = `${String(active + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}`
        }
      }
      if (process && processSteps.length > 0) {
        const rect = process.getBoundingClientRect()
        const range = rect.height - window.innerHeight
        const processP = range > 0 ? Math.min(1, Math.max(0, -rect.top / range)) : 0
        const count = processSteps.length
        // Focus runs 0..count and reaches the end at 90% of the pin, so
        // the last step is fully lit before the scene ends and all five
        // steps rest lit for the final stretch (Issue #232).
        const focus = Math.min(count, (processP / 0.9) * count)
        process.style.setProperty('--process-p', processP.toFixed(4))
        process.style.setProperty('--process-f', focus.toFixed(4))
        if (processPct) {
          const active = Math.min(count, Math.max(1, Math.ceil(focus)))
          processPct.textContent = `${String(active).padStart(2, '0')} / ${String(count).padStart(2, '0')}`
        }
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
