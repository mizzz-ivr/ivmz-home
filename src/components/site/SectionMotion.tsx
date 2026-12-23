'use client'

import { useEffect } from 'react'

/**
 * Section motion layer (round 35, the grand renewal). One driver
 * for every gimmick below the ring journey, so the page's second
 * half moves to a single rhythm:
 *
 *  - Line drawing (--sp): every [data-sprog] element — section
 *    heads, the two curved veils, the About frame, the Latest
 *    columns, the closing period — carries a progress value that
 *    is a pure function of its position: 0 while the element is
 *    still below the fold's edge, 1 once it has travelled up to
 *    reading height. CSS turns that one number into hairlines
 *    that draw themselves, a curved surface that rises while its
 *    ridge is drawn, a frame whose border is inked in, and the
 *    last period's ring closing around it. Reverse scrolling
 *    retraces the same states; nothing is pinned, snapped or
 *    hijacked, and the values are written only when they change.
 *  - The curtain (WHAT I DO): the stage is rendered open. When
 *    this driver mounts it arms the stage (curtains drawn) and an
 *    IntersectionObserver opens them once, as the section arrives.
 *    Without JS the curtains never arm, so the rows simply stand
 *    open — the same final picture.
 *  - The player's tap wave: pressing the player card runs one
 *    sheen of light along the EXP bar and the level (.is-tapped,
 *    ~0.95s). It is a press answer, not an idle loop: nothing
 *    moves until a visitor touches the card, and it never
 *    repeats on its own.
 *
 * prefers-reduced-motion stands the whole layer down: every --sp
 * is set to its finished value (1) once, the curtain is never
 * armed, and no listeners are attached — the page is the final
 * still picture, with all content and controls intact.
 */
export function SectionMotion() {
  useEffect(() => {
    const page = document.querySelector<HTMLElement>('.rd-page')
    if (!page) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const sprogEls = Array.from(page.querySelectorAll<HTMLElement>('[data-sprog]'))

    if (reduced) {
      for (const el of sprogEls) el.style.setProperty('--sp', '1')
      return
    }

    // --- Line-drawing progress -----------------------------------
    let raf = 0
    const apply = () => {
      raf = 0
      const vh = window.innerHeight
      for (const el of sprogEls) {
        const rect = el.getBoundingClientRect()
        // 0 when the element's top sits at the fold's lower edge,
        // 1 once it has risen to about a third of the viewport.
        const raw = (vh * 0.96 - rect.top) / (vh * 0.62)
        const next = Math.min(1, Math.max(0, raw))
        const prev = Number.parseFloat(el.style.getPropertyValue('--sp') || '0')
        if (Math.abs(next - prev) > 0.002 || (next === 1 && prev !== 1)) {
          el.style.setProperty('--sp', next.toFixed(3))
        }
      }
    }
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(apply)
    }
    apply()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    window.addEventListener('load', onScroll)
    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => onScroll())
    }

    // --- The curtain (WHAT I DO) ----------------------------------
    const stage = page.querySelector<HTMLElement>('[data-curtain]')
    let curtainObserver: IntersectionObserver | null = null
    if (stage && 'IntersectionObserver' in window) {
      stage.classList.add('is-armed')
      curtainObserver = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            stage.classList.add('is-open')
            curtainObserver?.disconnect()
            curtainObserver = null
          }
        },
        { threshold: 0.22 },
      )
      curtainObserver.observe(stage)
    }

    // --- The player's tap wave -------------------------------------
    const player = page.querySelector<HTMLElement>('.rd-player')
    let tapTimeout = 0
    const onTap = () => {
      if (!player) return
      player.classList.remove('is-tapped')
      void player.offsetWidth
      player.classList.add('is-tapped')
      if (tapTimeout) window.clearTimeout(tapTimeout)
      tapTimeout = window.setTimeout(() => player.classList.remove('is-tapped'), 980)
    }
    player?.addEventListener('pointerdown', onTap)

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      window.removeEventListener('load', onScroll)
      if (raf) window.cancelAnimationFrame(raf)
      curtainObserver?.disconnect()
      player?.removeEventListener('pointerdown', onTap)
      if (tapTimeout) window.clearTimeout(tapTimeout)
    }
  }, [])

  return null
}
