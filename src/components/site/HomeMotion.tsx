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
 *    --j-ry), plate spread (--j-zstep), fan (--j-fan, refined per
 *    plate into --pl-fan / --pl-hl / --pl-zf / --pl-af), travel
 *    (--j-tx / --j-ty / --j-sx / --j-sy), final fade (--j-fade),
 *    the last cobalt rim (--j-rim) and the floor caustic
 *    (--j-floor) — is interpolated from it in this one place. The
 *    Works frame's reveal (--j-reveal) runs on its own yardstick:
 *    the scroll position where an anchor jump to #works actually
 *    comes to rest (see cacheGeometry), so the picture is fully
 *    uncovered at every arrival instead of finishing ~200px
 *    after the anchor stop and leaving the last frosted strip
 *    standing as a thin vertical line (round 26). The travel runs through
 *    measured waypoints: the poster pose, a swing into the hero's
 *    open lower-left (so the ring rounds the terminal instead of
 *    sliding behind it), the player stage (where the fan opens at
 *    full size), and a dissolving drift toward the Works frame. The
 *    ring carries no picture and never lands on the frame: as it
 *    fades, the frame's own frosted strips narrow into light
 *    streaks over the single fixed ivRooom visual. The progress is
 *    a pure function of scrollY, so a mid-page reload or an anchor
 *    jump lands on the correct state immediately, and reverse
 *    scrolling retraces the same path. No pinning, no snapping, no
 *    scroll hijacking.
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
 *    journey progress reaching 0.85 marks arrival too — same state,
 *    never stacked.
 *  - EXP light: while the journey is in its fan phase the player
 *    strip is .is-lit, handing the light to the EXP bar.
 *  - The wave (round 35): behind the reflection's walk, a slower
 *    swell crosses the fanning plates and each face's picture
 *    shifts a few pixels as it passes (--pl-wave), so the ring
 *    refracts face by face while it opens.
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
    const stage = page.querySelector<HTMLElement>('.rd-player-stage')
    const hero = page.querySelector<HTMLElement>('.rd-hero')
    const plates = ring ? Array.from(ring.querySelectorAll<HTMLElement>('.rd-plate')) : []
    // Fixed per-plate variance for the fan (round 26): irregular
    // spacing (--pl-zf) and angle (--pl-af) factors around the
    // centre plate, so the seven plates open as one optical
    // object rather than seven copies in lockstep. Set once;
    // applyScroll drives only the shared phases. Round 29: the
    // spacing factor now runs as a gradient — the front plates
    // stand thick and wide apart, and the intervals tighten
    // toward the back, so the fan has a near end and a far end
    // instead of one repeated rhythm.
    const ZF = [0.72, 0.84, 0.93, 1, 1.09, 1.19, 1.3]
    const AF = [1.14, 0.92, 1.05, 1, 0.94, 1.1, 0.9]
    const ROT = [-24, -16, -8, 0, 9, 17, 25]
    plates.forEach((plate, i) => {
      plate.style.setProperty('--pl-zf', String(ZF[i] ?? 1))
      plate.style.setProperty('--pl-af', String(AF[i] ?? 1))
      plate.style.setProperty('--pl-rot', String(ROT[i] ?? 0))
    })
    let ringCX = 0
    let ringCY = 0
    let ringW = 1
    let swingX = 0
    let swingY = 0
    let stageCX = 0
    let stageCY = 0
    let stageScale = 1
    let visCX = 0
    let visCY = 0
    let visW = 1
    let visH = 1
    let endScroll = 1
    let anchorStopY = 1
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
      if (hero) {
        const hr = hero.getBoundingClientRect()
        // The swing waypoint: the hero's open lower-left, so the
        // ring rounds the terminal instead of sliding behind it.
        swingX = hr.left + hr.width * 0.3
        swingY = hr.top + window.scrollY + hr.height - ringW * 0.32
      } else {
        swingX = ringCX
        swingY = ringCY
      }
      if (stage) {
        const sr = stage.getBoundingClientRect()
        // The fan is wider than the ring alone (the plates spread
        // along the axis), so the waypoint sits a little right of
        // centre and the scale a little under the stage's full
        // measure: the open fan stays on its own ground and never
        // spills onto the player strip beside it. On phones the
        // stage is a wide, short band: there the fit is governed
        // by the band's height, so the fanned ring stays inside
        // its own reserved area instead of sinking behind the
        // player card below it (round 26).
        const isBand = sr.width > sr.height * 1.6
        const bandFit = isBand ? sr.height * 1.04 : sr.height * 1.35
        // On the phone band the fan centres itself over the stage
        // (round 29): the rightward lean that suits the desktop's
        // two-column stage left the mobile fan bunched against the
        // band's right edge.
        stageCX = sr.left + sr.width / 2 + (isBand ? 0 : sr.width * 0.08)
        stageCY = sr.top + window.scrollY + sr.height / 2
        stageScale = (Math.min(sr.width, bandFit) / ringW) * 0.92
      } else {
        stageCX = ringCX
        stageCY = ringCY
        stageScale = 1
      }
      if (visual) {
        const vr = visual.getBoundingClientRect()
        visCX = vr.left + vr.width / 2
        visCY = vr.top + window.scrollY + vr.height / 2
        visW = Math.max(1, vr.width)
        visH = Math.max(1, vr.height)
      }
      endScroll = Math.max(1, visCY - window.innerHeight * 0.52)
      // The reveal's yardstick (round 26): where an anchor jump to
      // #works actually comes to rest. scrollIntoView and native
      // anchors stop with the section's top edge lifted by the
      // root scroller's scroll-padding and the section's own
      // scroll-margin, clamped to the scrollable range — in the
      // shipped layout that is ~200px before endScroll, so a
      // reveal keyed to --j-p alone finished after every arrival
      // had already stopped (measured: the works chip settles at
      // --j-p 0.869 / --j-reveal 0.939, the last strip still
      // standing as a thin vertical line). Keyed to the anchor
      // stop instead, the reveal completes exactly where every
      // arrival — works command, chip, /#works, or a plain scroll
      // that stops at the same place — comes to rest, and the
      // same scroll position always shows the same picture.
      const worksSection = page.querySelector<HTMLElement>('#works')
      if (worksSection) {
        const wr = worksSection.getBoundingClientRect()
        const docTop = wr.top + window.scrollY
        const padTop =
          Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
        const marginTop = Number.parseFloat(getComputedStyle(worksSection).scrollMarginTop) || 0
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
        anchorStopY = Math.min(Math.max(docTop - padTop - marginTop, 1), maxScroll)
      }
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

      // Travel through the measured waypoints, each leg eased:
      // poster → swing (hero's lower-left) → player stage → a
      // dissolving drift toward the Works frame. The ring never
      // lands on the frame; the frame's reveal takes over.
      const tSwing = smooth((p - 0.02) / 0.28)
      const tStage = smooth((p - 0.3) / 0.27)
      const tDrift = smooth((p - 0.58) / 0.28)
      // The drift only leans toward the frame — partway, never
      // arriving — and the fade below completes before the ring
      // can reach the Works heading's airspace: the heading keeps
      // its white field, and the reveal strips take the eye over.
      const driftX = stageCX + (visCX + visW * 0.3 - stageCX) * 0.45
      const driftY = stageCY + (visCY - visH * 0.2 - stageCY) * 0.45
      let cx = ringCX + (swingX - ringCX) * tSwing
      let cy = ringCY + (swingY - ringCY) * tSwing
      cx += (stageCX - swingX) * tStage
      cy += (stageCY - swingY) * tStage
      cx += (driftX - stageCX) * tDrift
      cy += (driftY - stageCY) * tDrift
      let scale = 1 + (stageScale - 1) * tStage
      scale += ((visW / ringW) * 0.8 - stageScale) * tDrift
      // A breath of parallax early on: the ring trails the page by
      // a few percent of the scroll, then locks to its waypoints.
      const lag = y * 0.05 * (1 - smooth(p / 0.45))

      const fan = ramp(p, 0.3, 0.55) * (1 - ramp(p, 0.6, 0.8) * 0.78)
      const ry = stops(p, [
        [0, 34],
        [0.25, 44],
        [0.55, 72],
        [0.75, 84],
        [1, 84],
      ])
      const rx = stops(p, [
        [0, 16],
        [0.25, 10],
        [0.55, 4],
        [0.8, 2],
        [1, 2],
      ])
      const stripStep = ringW * 0.1543
      let zstep = 13 + (stripStep - 13) * fan
      zstep += (1 - enterT) * 26
      // The reveal completes at the anchor stop, not at the
      // journey's end (see cacheGeometry): its own progress over
      // the same scrollY, so any arrival shows the picture fully
      // opened and reverse scrolling retraces it exactly.
      const reveal = ramp(clamp01(y / anchorStopY), 0.6, 1)
      const fade = 1 - ramp(p, 0.6, 0.76)
      // The last rim and the frame's sheen run on the reveal's
      // yardstick (round 29): keyed to --j-p they ended wherever
      // the journey's own end happened to fall, so at the anchor
      // stop of a short screen (1280×720, --j-p ≈ 0.80) a tenth
      // of the rim was still standing as a leftover ellipse.
      // Keyed to the anchor stop instead, the rim's ending leg
      // completes exactly where every arrival comes to rest —
      // at the stop, --j-reveal is 1 and the rim is 0, at every
      // size. While the leg runs, the rim's drawn arc shrinks
      // from the full ellipse to a short slash at the Works
      // band's own tilt (--j-rim-arc / --j-rim-tilt, consumed by
      // GlassRing's rim plate), and as the arc dies the frame's
      // own reflection (--j-sheen) enters the picture's top-right
      // and runs down the band, so one line of light travels from
      // the ring into the work without a gap.
      const stopP = clamp01(y / anchorStopY)
      const rim = (1 - ramp(stopP, 0.84, 1)) * ramp(p, 0.58, 0.68)
      const rimArc = 1 - ramp(stopP, 0.55, 0.97) * 0.78
      const rimTilt = ((1 - rimArc) / 0.78) * -21
      const sheen = ramp(stopP, 0.8, 0.995)
      const floor = 0.55 * (1 - ramp(p, 0.1, 0.35))
      ptrScale = 1 - ramp(p, 0.15, 0.4)

      page.style.setProperty('--j-p', p.toFixed(3))
      page.style.setProperty('--j-rx', (rx + (1 - enterT) * -4).toFixed(2))
      page.style.setProperty('--j-ry', (ry + (1 - enterT) * -8).toFixed(2))
      page.style.setProperty('--j-zstep', zstep.toFixed(1))
      page.style.setProperty('--j-fan', fan.toFixed(3))
      page.style.setProperty('--j-reveal', reveal.toFixed(3))
      page.style.setProperty('--j-tx', (cx - ringCX).toFixed(1))
      page.style.setProperty('--j-ty', (cy - ringCY + lag).toFixed(1))
      page.style.setProperty('--j-sx', scale.toFixed(3))
      page.style.setProperty('--j-sy', scale.toFixed(3))
      page.style.setProperty('--j-fade', fade.toFixed(3))
      page.style.setProperty('--j-rim', rim.toFixed(3))
      page.style.setProperty('--j-rim-arc', rimArc.toFixed(3))
      page.style.setProperty('--j-rim-tilt', rimTilt.toFixed(1))
      page.style.setProperty('--j-sheen', sheen.toFixed(3))
      page.style.setProperty('--j-floor', floor.toFixed(3))

      // Per plate: the front plates tilt first, and the reflection
      // walks across the plates in tilt order (--pl-hl peaks on the
      // plate whose turn it is). The front plate keeps a resting
      // glint in the poster pose. Each plate also carries a fixed
      // spacing factor (--pl-zf) and angle factor (--pl-af), set
      // once below: the fan's seven plates open at slightly
      // irregular intervals and angles around the centre plate
      // instead of seven copies moving as one (round 26).
      for (let i = 0; i < plates.length; i++) {
        const fanI = clamp01(fan * 1.3 - (plates.length - 1 - i) * 0.055)
        // The reflection's peak is narrow (round 29): at any
        // moment only the turning plate and its immediate
        // neighbours carry the light — the peak's width factor
        // (5, was 3.4) leaves one to two plates strongly lit —
        // and the peak itself travels the fan in tilt order, so
        // the light is handed from face to face instead of
        // washing over all seven at once.
        const walk = clamp01(1 - Math.abs(fan * 1.12 - (i + 0.5) / plates.length) * 5)
        const rest = (i === plates.length - 1 ? 0.3 : 0) * (1 - fan)
        // The wave (round 35): as the fan opens, a slower, wider
        // swell travels the plates behind the reflection's walk,
        // and each face's picture shifts a few pixels as it passes
        // (--pl-wave, consumed by the face's transform in CSS) —
        // the image refracts face by face instead of the whole
        // ring wearing one uniform offset. The gate keeps the
        // poster pose exact: no fan, no wave.
        const wave =
          clamp01(1 - Math.abs(fan * 1.12 - (i + 0.5) / plates.length) * 3.1) * clamp01(fan / 0.3)
        plates[i].style.setProperty('--pl-fan', fanI.toFixed(3))
        plates[i].style.setProperty('--pl-hl', Math.max(walk, rest).toFixed(3))
        plates[i].style.setProperty('--pl-wave', wave.toFixed(3))
      }

      if (player) player.classList.toggle('is-lit', p > 0.36 && p < 0.7)
      if (!arrivedByProgress && p >= 0.85) {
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

    // Reflows inside the journey (CMS content settling, terminal
    // line-count changes, a rotated phone) move the waypoints
    // without a window resize: watch the journey's own box.
    let journeyBoxObserver: ResizeObserver | null = null
    const journeyBox = page.querySelector<HTMLElement>('.rd-journey')
    if (journeyBox && 'ResizeObserver' in window) {
      journeyBoxObserver = new ResizeObserver(() => {
        cacheGeometry()
        applyScroll()
      })
      journeyBoxObserver.observe(journeyBox)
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
      journeyBoxObserver?.disconnect()
      document.body.classList.remove('rd-term-active')
      if (scrollRaf) window.cancelAnimationFrame(scrollRaf)
      if (enterRaf) window.cancelAnimationFrame(enterRaf)
      if (ptrRaf) window.cancelAnimationFrame(ptrRaf)
      if (flashTimeout) window.clearTimeout(flashTimeout)
    }
  }, [])

  return null
}
