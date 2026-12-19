'use client'

import { useEffect } from 'react'

/**
 * Home motion layer (Issue #238; round 22 rebuild around the glass
 * ring). One driver, one rAF-throttled scroll handler, and every
 * effect has a trigger and an end state:
 *
 *  - The ring journey: the scroll distance from the top of the page
 *    to the moment the Works visual centres is normalised to --j-p
 *    (0→1), and every ring property — group rotation (--j-rx /
 *    --j-ry), plate spread (--j-zstep), fan (--j-fan), slice reveal
 *    (--j-slice), travel onto the Works visual (--j-tx / --j-ty /
 *    --j-sx / --j-sy), final fade (--j-fade) and the floor caustic
 *    (--j-floor) — is interpolated from it in this one place. The
 *    progress is a pure function of scrollY, so a mid-page reload or
 *    an anchor jump lands on the correct state immediately, and
 *    reverse scrolling retraces the same path. No pinning, no
 *    snapping, no scroll hijacking.
 *  - Entrance: on a fresh load at the top, --enter runs 0→1 over
 *    900ms; the plates start slightly spread and settle back to
 *    front, and the front plate's sweep arc makes its one half-turn.
 *    Input is never blocked.
 *  - Pointer: on fine pointers the ring's angle and reflection lean
 *    toward the pointer by at most ±5°, lerped, only while the
 *    journey is still in its hero phase.
 *  - Command flash: DeployTerminal dispatches `ivmz:terminal-exec`
 *    on every confirmed command; the ring answers with one short
 *    reflection (.is-exec for ~0.5s). Typing itself stays quiet.
 *  - Works journey arrival (kept from round 20): `works` dispatches
 *    `ivmz:works-journey`; when the featured work is actually on
 *    screen it gains .is-arrived and the blue underline grows. The
 *    journey progress reaching 0.9 marks arrival too — same state,
 *    never stacked.
 *  - EXP light: while the journey is in its fan phase the player
 *    strip is .is-lit, handing the light to the EXP bar.
 *  - Chat dock: on small screens, while the terminal is on screen
 *    the shared chat launcher would cover its chips, so the body
 *    gains .rd-term-active and home-scoped CSS parks the launcher
 *    under the header instead.
 *
 * Geometry is cached on mount / resize / load only — never read per
 * frame. All listeners, observers and rAF loops are released on
 * unmount, and loops stop when there is nothing to move.
 * prefers-reduced-motion stands everything down: the ring keeps its
 * static poster pose and the Works visual shows as usual.
 */

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))

const smooth = (value: number) => {
  const x = clamp01(value)
  return x * x * (3 - 2 * x)
}

const ramp = (p: number, from: number, to: number) => smooth((p - from) / (to - from))

/** Piecewise-linear interpolation through [p, value] stops. */
const stops = (p: number, pts: ReadonlyArray<readonly [number, number]>) => {
  if (p <= pts[0][0]) return pts[0][1]
  for (let i = 1; i < pts.length; i++) {
    if (p <= pts[i][0]) {
      const [p0, v0] = pts[i - 1]
      const [p1, v1] = pts[i]
      return v0 + ((v1 - v0) * (p - p0)) / (p1 - p0)
    }
  }
  return pts[pts.length - 1][1]
}

export function HomeMotion() {
  useEffect(() => {
    const page = document.querySelector<HTMLElement>('.rd-page')
    if (!page) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches

    // --- Works journey arrival (shared with the terminal) ----------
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
      // Never leave a journey dangling if the scroll was interrupted:
      // after a few seconds, settle the underline if the work is on
      // screen.
      journeyTimeout = window.setTimeout(() => {
        const r = workArticle.getBoundingClientRect()
        if (r.top < window.innerHeight && r.bottom > 0) markArrived()
        else clearJourney()
      }, 5000)
    }
    window.addEventListener('ivmz:works-journey', onJourney)

    // --- Chat dock: keep the launcher off the terminal -------------
    const terminal = page.querySelector<HTMLElement>('.deploy-terminal')
    let chatObserver: IntersectionObserver | null = null
    if (terminal && 'IntersectionObserver' in window) {
      chatObserver = new IntersectionObserver(
        (entries) => {
          const onScreen = entries.some((entry) => entry.isIntersecting)
          document.body.classList.toggle('rd-term-active', onScreen)
        },
        { threshold: 0.15 },
      )
      chatObserver.observe(terminal)
    }

    if (reduced) {
      // Static poster: every --j-* keeps its CSS default (the hero
      // pose), and arrival is immediate. Nothing else runs.
      return () => {
        window.removeEventListener('ivmz:works-journey', onJourney)
        clearJourney()
        chatObserver?.disconnect()
        document.body.classList.remove('rd-term-active')
      }
    }

    // --- Ring geometry (cached; never read per frame) --------------
    const ring = page.querySelector<HTMLElement>('.rd-ring')
    const visual = page.querySelector<HTMLElement>('#works .rd-work-visual')
    const player = page.querySelector<HTMLElement>('.rd-player')
    let ringCX = 0
    let ringCY = 0
    let ringW = 1
    let visCX = 0
    let visCY = 0
    let visW = 1
    let visH = 1
    let endScroll = 1
    const cacheGeometry = () => {
      if (!ring) return
      // Measure the ring in its untravelled pose: zero the travel
      // vars for one layout read, then let applyScroll restore them.
      page.style.setProperty('--j-tx', '0')
      page.style.setProperty('--j-ty', '0')
      page.style.setProperty('--j-sx', '1')
      page.style.setProperty('--j-sy', '1')
      const rr = ring.getBoundingClientRect()
      ringCX = rr.left + rr.width / 2
      ringCY = rr.top + window.scrollY + rr.height / 2
      ringW = Math.max(1, rr.width)
      if (visual) {
        const vr = visual.getBoundingClientRect()
        visCX = vr.left + vr.width / 2
        visCY = vr.top + window.scrollY + vr.height / 2
        visW = Math.max(1, vr.width)
        visH = Math.max(1, vr.height)
      }
      endScroll = Math.max(1, visCY - window.innerHeight * 0.52)
    }

    // --- Entrance ---------------------------------------------------
    let enterT = window.scrollY < 10 ? 0 : 1
    let enterRaf = 0
    let enterStart = 0
    const enterStep = (now: number) => {
      if (!enterStart) enterStart = now
      const t = Math.min(1, (now - enterStart) / 900)
      enterT = 1 - Math.pow(1 - t, 3)
      applyScroll()
      if (t < 1) enterRaf = window.requestAnimationFrame(enterStep)
      else enterRaf = 0
    }

    // --- Pointer lean (±5°, hero phase only) ------------------------
    let ptrRX = 0
    let ptrRY = 0
    let ptrTX = 0
    let ptrTY = 0
    let ptrRaf = 0
    let ptrScale = 1
    const ptrStep = () => {
      ptrRX += (ptrTX - ptrRX) * 0.12
      ptrRY += (ptrTY - ptrRY) * 0.12
      page.style.setProperty('--ptr-rx', (ptrRX * ptrScale).toFixed(2))
      page.style.setProperty('--ptr-ry', (ptrRY * ptrScale).toFixed(2))
      if (Math.abs(ptrTX - ptrRX) > 0.02 || Math.abs(ptrTY - ptrRY) > 0.02) {
        ptrRaf = window.requestAnimationFrame(ptrStep)
      } else {
        ptrRaf = 0
      }
    }
    const onPointerMove = (event: PointerEvent) => {
      if (!ring) return
      const rect = ring.getBoundingClientRect()
      if (rect.width === 0) return
      const nx = (event.clientX - (rect.left + rect.width / 2)) / rect.width
      const ny = (event.clientY - (rect.top + rect.height / 2)) / rect.height
      ptrTY = Math.max(-1, Math.min(1, nx * 2)) * 5
      ptrTX = Math.max(-1, Math.min(1, -ny * 2)) * 5
      if (!ptrRaf) ptrRaf = window.requestAnimationFrame(ptrStep)
    }
    const onPointerLeave = () => {
      ptrTX = 0
      ptrTY = 0
      if (!ptrRaf) ptrRaf = window.requestAnimationFrame(ptrStep)
    }

    // --- Command flash ----------------------------------------------
    let flashTimeout = 0
    const onExec = () => {
      if (!ring) return
      ring.classList.remove('is-exec')
      void ring.offsetWidth
      ring.classList.add('is-exec')
      if (flashTimeout) window.clearTimeout(flashTimeout)
      flashTimeout = window.setTimeout(() => ring.classList.remove('is-exec'), 540)
    }
    window.addEventListener('ivmz:terminal-exec', onExec)
    window.addEventListener('ivmz:terminal-beam', onExec)

    // --- The journey itself ------------------------------------------
    let arrivedByProgress = false
    function applyScroll() {
      if (!page) return
      const y = window.scrollY
      const p = clamp01(y / endScroll)
      const fan = ramp(p, 0.12, 0.55)
      const slice = ramp(p, 0.55, 0.88)
      const travel = ramp(p, 0.15, 0.95)
      const ry = stops(p, [
        [0, 19],
        [0.25, 29],
        [0.6, 64],
        [0.85, 86],
        [1, 87],
      ])
      const rx = stops(p, [
        [0, 11],
        [0.25, 9],
        [0.6, 3],
        [0.85, 0],
        [1, 0],
      ])
      const stripStep = ringW * 0.1543
      let zstep = 13 + 21 * fan
      zstep += (stripStep - zstep) * slice
      zstep += (1 - enterT) * 26
      const lag = y * 0.1
      const tx = (visCX - ringCX) * travel
      const ty = lag * (1 - travel) + (visCY - ringCY) * travel
      const sx = 1 + (visW / ringW - 1) * travel
      const sy = 1 + (visH / ringW - 1) * travel
      const fade = 1 - ramp(p, 0.88, 0.97)
      const floor = 0.55 * (1 - ramp(p, 0.25, 0.6))
      ptrScale = 1 - ramp(p, 0.2, 0.45)

      page.style.setProperty('--j-p', p.toFixed(3))
      page.style.setProperty('--j-rx', (rx + (1 - enterT) * -4).toFixed(2))
      page.style.setProperty('--j-ry', (ry + (1 - enterT) * -8).toFixed(2))
      page.style.setProperty('--j-zstep', zstep.toFixed(1))
      page.style.setProperty('--j-fan', fan.toFixed(3))
      page.style.setProperty('--j-slice', slice.toFixed(3))
      page.style.setProperty('--j-tx', tx.toFixed(1))
      page.style.setProperty('--j-ty', ty.toFixed(1))
      page.style.setProperty('--j-sx', sx.toFixed(3))
      page.style.setProperty('--j-sy', sy.toFixed(3))
      page.style.setProperty('--j-fade', fade.toFixed(3))
      page.style.setProperty('--j-floor', floor.toFixed(3))

      if (player) player.classList.toggle('is-lit', p > 0.3 && p < 0.7)
      if (!arrivedByProgress && p >= 0.9) {
        arrivedByProgress = true
        workArticle?.classList.add('is-arrived')
      }
    }

    let scrollRaf = 0
    const onScroll = () => {
      if (!scrollRaf) {
        scrollRaf = window.requestAnimationFrame(() => {
          scrollRaf = 0
          applyScroll()
        })
      }
    }
    const onResize = () => {
      cacheGeometry()
      applyScroll()
    }

    cacheGeometry()
    applyScroll()
    // Webfont swaps can shift the sections after load; re-measure
    // once the fonts settle so the journey's end point stays exact.
    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        cacheGeometry()
        applyScroll()
      })
    }
    if (enterT < 1) enterRaf = window.requestAnimationFrame(enterStep)

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    window.addEventListener('load', onResize)
    const journey = page.querySelector<HTMLElement>('.rd-journey')
    if (finePointer && journey) {
      journey.addEventListener('pointermove', onPointerMove)
      journey.addEventListener('pointerleave', onPointerLeave)
    }

    return () => {
      window.removeEventListener('ivmz:works-journey', onJourney)
      window.removeEventListener('ivmz:terminal-exec', onExec)
      window.removeEventListener('ivmz:terminal-beam', onExec)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('load', onResize)
      journey?.removeEventListener('pointermove', onPointerMove)
      journey?.removeEventListener('pointerleave', onPointerLeave)
      clearJourney()
      chatObserver?.disconnect()
      document.body.classList.remove('rd-term-active')
      if (scrollRaf) window.cancelAnimationFrame(scrollRaf)
      if (enterRaf) window.cancelAnimationFrame(enterRaf)
      if (ptrRaf) window.cancelAnimationFrame(ptrRaf)
      if (flashTimeout) window.clearTimeout(flashTimeout)
    }
  }, [])

  return null
}
