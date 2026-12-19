'use client'

import { useEffect } from 'react'

/**
 * Home motion layer (Issue #238; rewritten in round 20 around the
 * poster hero). Everything here has a trigger and an end state —
 * nothing loops idly:
 *
 *  - Works journey: when the terminal executes `works` it dispatches
 *    `ivmz:works-journey`. This layer watches the Works section and,
 *    the moment the featured work is actually on screen, adds
 *    `.is-arrived` to it — the blue line that ran along the terminal's
 *    bottom edge grows, at the same weight, under ivRooom's title.
 *    A pending flag swallows repeat events, so mashing the command
 *    cannot stack journeys, and the observer disconnects on arrival.
 *    Under reduced motion the class lands immediately (the scroll
 *    itself is instant there too).
 *  - Ribbon recession + ghost drift: on scroll the hero ribbon pulls
 *    slightly back (--ribbon-rec 0→1 over the first ~80% of a
 *    viewport) and the huge DEPLOY behind the hero slides sideways,
 *    slowly (--ghost-x, in px). Both are plain CSS custom properties;
 *    no layout is read per frame (section centres are cached on
 *    mount / resize / load only).
 *  - World tint: --tint-works / --tint-about / --tint-faq are smooth
 *    bell curves (±1.5 viewports) around their sections' centres, so
 *    the fixed tint layer cross-fades its hue as the reader travels.
 *  - Ribbon highlight: on fine pointers the glass ribbon carries a
 *    soft highlight that trails the pointer by at most ~12px and
 *    stops when the pointer stops. It is written straight onto the
 *    SVG circle's cx/cy — no React state, no layout reads per frame.
 *
 * The round 13–19 machinery that the poster design retired (terminal
 * tilt and push-in zoom, hero dissolve, parallax depth field, cursor
 * glow) is gone rather than layered over: one driver, one set of
 * properties. All listeners and rAF loops are released on unmount,
 * and the loops only run while there is something to move.
 * prefers-reduced-motion disables the scroll/pointer effects and
 * shows every end state immediately.
 */
export function HomeMotion() {
  useEffect(() => {
    const page = document.querySelector<HTMLElement>('.rd-page')
    if (!page) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches

    // --- Works journey arrival -------------------------------------
    const workArticle = page.querySelector<HTMLElement>('#works .rd-work')
    let journeyPending = false
    let journeyObserver: IntersectionObserver | null = null
    let journeyTimeout = 0
    const clearJourney = () => {
      journeyPending = false
      journeyObserver?.disconnect()
      journeyObserver = null
      if (journeyTimeout) window.clearTimeout(journeyTimeout)
      journeyTimeout = 0
    }
    const markArrived = () => {
      workArticle?.classList.add('is-arrived')
      clearJourney()
    }
    const onJourney = () => {
      if (!workArticle) return
      if (reduced) {
        markArrived()
        return
      }
      if (journeyPending) return
      journeyPending = true
      const rect = workArticle.getBoundingClientRect()
      if (rect.top < window.innerHeight * 0.85 && rect.bottom > window.innerHeight * 0.15) {
        markArrived()
        return
      }
      journeyObserver = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) markArrived()
        },
        { threshold: 0.35 },
      )
      journeyObserver.observe(workArticle)
      // Never leave a journey dangling if the scroll was interrupted
      // (user grabbed the wheel, keyboard jump, …): after a few
      // seconds, settle the underline if the work is on screen.
      journeyTimeout = window.setTimeout(() => {
        const r = workArticle.getBoundingClientRect()
        if (r.top < window.innerHeight && r.bottom > 0) markArrived()
        else clearJourney()
      }, 5000)
    }
    window.addEventListener('ivmz:works-journey', onJourney)

    if (reduced) {
      return () => {
        window.removeEventListener('ivmz:works-journey', onJourney)
        clearJourney()
      }
    }

    // --- Cached geometry (never read per frame) ---------------------
    const worksSection = page.querySelector<HTMLElement>('#works')
    const aboutSection = page.querySelector<HTMLElement>('#about')
    const faqSection = page.querySelector<HTMLElement>('#faq')
    const centreOf = (el: HTMLElement | null) => {
      if (!el) return -1
      const rect = el.getBoundingClientRect()
      return rect.top + window.scrollY + rect.height / 2
    }
    let worksCentre = -1
    let aboutCentre = -1
    let faqCentre = -1
    const cacheGeometry = () => {
      worksCentre = centreOf(worksSection)
      aboutCentre = centreOf(aboutSection)
      faqCentre = centreOf(faqSection)
    }
    cacheGeometry()

    // --- Scroll: tint worlds, ribbon recession, ghost drift ---------
    let scrollRaf = 0
    const applyScroll = () => {
      scrollRaf = 0
      const y = window.scrollY
      const vh = window.innerHeight
      const centre = y + vh * 0.5
      const bell = (target: number, halfWidth: number) => {
        if (target < 0) return 0
        const x = Math.min(1, Math.max(0, 1 - Math.abs(centre - target) / halfWidth))
        return x * x * (3 - 2 * x)
      }
      page.style.setProperty('--tint-works', bell(worksCentre, vh * 1.5).toFixed(3))
      page.style.setProperty('--tint-about', bell(aboutCentre, vh * 1.5).toFixed(3))
      page.style.setProperty('--tint-faq', bell(faqCentre, vh * 1.5).toFixed(3))
      const rec = Math.min(1, Math.max(0, y / Math.max(1, vh * 0.8)))
      page.style.setProperty('--ribbon-rec', rec.toFixed(3))
      page.style.setProperty('--ghost-x', (y * 0.05).toFixed(1))
    }
    const onScroll = () => {
      if (!scrollRaf) scrollRaf = window.requestAnimationFrame(applyScroll)
    }

    const onResize = () => {
      cacheGeometry()
      onScroll()
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    window.addEventListener('load', onResize)
    applyScroll()

    // --- Ribbon highlight: trails the pointer by at most ~12px ------
    const hero = page.querySelector<HTMLElement>('.rd-hero')
    const ribbonSvg = page.querySelector<SVGSVGElement>('.rd-ribbon-svg')
    const highlight = page.querySelector<SVGCircleElement>('.rd-ribbon-hl')
    let hlRaf = 0
    let hlActive = false
    let targetX = -400
    let targetY = -400
    let currentX = -400
    let currentY = -400
    const hlStep = () => {
      const dx = targetX - currentX
      const dy = targetY - currentY
      const dist = Math.hypot(dx, dy)
      if (dist > 12) {
        // Keep the highlight exactly ~12px behind the pointer while
        // it moves; it catches up the moment the pointer rests.
        currentX = targetX - (dx / dist) * 12
        currentY = targetY - (dy / dist) * 12
      } else {
        currentX = targetX
        currentY = targetY
      }
      highlight?.setAttribute('cx', currentX.toFixed(1))
      highlight?.setAttribute('cy', currentY.toFixed(1))
      if (hlActive || dist > 0.5) {
        hlRaf = window.requestAnimationFrame(hlStep)
      } else {
        hlRaf = 0
      }
    }
    const startHlLoop = () => {
      if (!hlRaf) hlRaf = window.requestAnimationFrame(hlStep)
    }
    const toSvgPoint = (event: PointerEvent) => {
      if (!ribbonSvg) return null
      const rect = ribbonSvg.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return null
      return {
        x: ((event.clientX - rect.left) / rect.width) * 1440,
        y: ((event.clientY - rect.top) / rect.height) * 900,
      }
    }
    const onHeroPointer = (event: PointerEvent) => {
      const point = toSvgPoint(event)
      if (!point || !highlight) return
      if (!hlActive) {
        // First entry: start where the pointer is, no flying in
        // from off-canvas.
        currentX = point.x
        currentY = point.y
        highlight.setAttribute('opacity', '0.55')
      }
      targetX = point.x
      targetY = point.y
      hlActive = true
      startHlLoop()
    }
    const onHeroLeave = () => {
      hlActive = false
      highlight?.setAttribute('opacity', '0')
      startHlLoop()
    }
    if (finePointer && hero && highlight) {
      hero.addEventListener('pointermove', onHeroPointer)
      hero.addEventListener('pointerleave', onHeroLeave)
    }

    return () => {
      window.removeEventListener('ivmz:works-journey', onJourney)
      clearJourney()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('load', onResize)
      hero?.removeEventListener('pointermove', onHeroPointer)
      hero?.removeEventListener('pointerleave', onHeroLeave)
      if (scrollRaf) window.cancelAnimationFrame(scrollRaf)
      if (hlRaf) window.cancelAnimationFrame(hlRaf)
    }
  }, [])

  return null
}
