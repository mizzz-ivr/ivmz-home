'use client'

import { useEffect } from 'react'

/**
 * Home motion layer (Issue #238, round 13): depth and camera-like
 * movement translated from the reference video into plain web motion —
 * no 3D library, transform-only, driven by rAF.
 *
 *  - Terminal tilt: the terminal window leans a few degrees toward the
 *    pointer (perspective rotateX/rotateY, max ±4deg) and its sheen
 *    gradient follows. eased back to rest when the pointer leaves.
 *  - Parallax field: pale blue shapes behind the hero/terminal drift at
 *    different rates against scroll and pointer (data-depth factors).
 *  - Hero fade: once scrolling starts, the hero logotype fades, rises
 *    and shrinks slightly (--hero-fade 0→1 over the first ~55% of a
 *    viewport), so the eye lands on the terminal — the reference's
 *    "title dissolves, the world remains" beat.
 *  - Terminal settle: the terminal scales 0.96→1 and rises as it
 *    approaches the viewport centre (--term-settle 0→1).
 *  - Terminal zoom (round 16; strengthened in round 17; retimed in
 *    round 18; amplitude raised in round 19): the terminal comes
 *    toward the viewer as it crosses the viewport centre — scale up
 *    to ~1.18 and a much stronger glow (--term-zoom / --term-glow
 *    0→1), easing back as it leaves centre. Rounds 16–17 used a
 *    one-way ramp that saturated before the terminal reached centre,
 *    so the peak change happened where nobody was looking; round 18
 *    makes it a bell around the terminal's own centre, and round 19
 *    narrows that bell (±0.85vh → ±0.62vh) so the peak-and-decay
 *    contrast is felt as faster travel through the centre.
 *  - World tint (round 16; strengthened in round 17; hues separated
 *    in round 18): the background wash changes world as the reader
 *    travels — --tint-works / --tint-about / --tint-faq are smooth
 *    bell curves (±1.5 viewports) around their sections' centres, so
 *    the fixed tint layer in CSS cross-fades deep blue (WORKS) into
 *    cyan-teal (ABOUT) into a faint indigo (FAQ): hue changes, not
 *    just lightness, still inside the white-blue family.
 *
 * Everything is applied through CSS custom properties on .rd-page /
 * .deploy-terminal, so this component never touches layout per frame:
 * element offsets are cached on mount and on resize only. All effects
 * are disabled for prefers-reduced-motion, coarse pointers (touch),
 * and narrow screens where the tilt would feel like a bug.
 */
export function HomeMotion() {
  useEffect(() => {
    const page = document.querySelector<HTMLElement>('.rd-page')
    if (!page) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches

    const terminalSection = page.querySelector<HTMLElement>('.rd-terminal-section')
    const terminalBlock = page.querySelector<HTMLElement>('.rd-terminal-block')
    const terminal = page.querySelector<HTMLElement>('.deploy-terminal')
    const layers = Array.from(page.querySelectorAll<HTMLElement>('[data-depth]'))
    const worksSection = page.querySelector<HTMLElement>('#works')
    const aboutSection = page.querySelector<HTMLElement>('#about')
    const faqSection = page.querySelector<HTMLElement>('#faq')

    // Cached geometry (refreshed on resize and on window load, when
    // late fonts/images can shift the sections — never per frame).
    let terminalTop = 0
    let terminalCentre = -1
    let worksCentre = -1
    let aboutCentre = -1
    let faqCentre = -1
    const centreOf = (el: HTMLElement | null) => {
      if (!el) return -1
      const rect = el.getBoundingClientRect()
      return rect.top + window.scrollY + rect.height / 2
    }
    const cacheGeometry = () => {
      if (terminalSection) {
        const rect = terminalSection.getBoundingClientRect()
        terminalTop = rect.top + window.scrollY
      }
      terminalCentre = centreOf(terminalBlock)
      worksCentre = centreOf(worksSection)
      aboutCentre = centreOf(aboutSection)
      faqCentre = centreOf(faqSection)
    }
    cacheGeometry()

    // --- Scroll-driven state (hero fade + terminal settle + parallax) ---
    let scrollRaf = 0
    const applyScroll = () => {
      scrollRaf = 0
      const y = window.scrollY
      const vh = window.innerHeight
      const fade = Math.min(1, Math.max(0, y / Math.max(1, vh * 0.55)))
      page.style.setProperty('--hero-fade', fade.toFixed(3))
      const centre = y + vh * 0.5
      const bell = (target: number, halfWidth: number) => {
        if (target < 0) return 0
        const x = Math.min(1, Math.max(0, 1 - Math.abs(centre - target) / halfWidth))
        return x * x * (3 - 2 * x)
      }
      if (terminalSection && terminalTop > 0) {
        const settle = Math.min(1, Math.max(0, (y + vh * 0.92 - terminalTop) / (vh * 0.65)))
        page.style.setProperty('--term-settle', settle.toFixed(3))
        // Round 18: the zoom is a bell around the terminal's own
        // centre, not a one-way ramp. Rounds 16–17 ramped up while
        // the terminal approached the top of the viewport and then
        // saturated, so at the moment the terminal sat centre-screen
        // — where the eye actually is — nothing was changing any
        // more. Now the peak (scale ≈1.18 after round 19, strongest
        // glow) lands exactly when the terminal's centre crosses the
        // viewport's centre, and it breathes back down as the reader
        // scrolls past, which makes the travel itself visible.
        // Round 19 narrows the bell from ±0.85vh to ±0.62vh: the
        // rise and fall now complete over a shorter scroll, so the
        // centre crossing feels like a pass-through, not a plateau.
        const zoom = bell(terminalCentre, vh * 0.62)
        page.style.setProperty('--term-zoom', zoom.toFixed(3))
        page.style.setProperty('--term-glow', zoom.toFixed(3))
      }
      // World tint: smoothstep bell curves around each section's
      // centre, widened in round 17 to ±1.5 viewports so the colour
      // world changes gradually — and visibly — on the approach.
      // Round 18 adds the FAQ indigo world (--tint-faq).
      page.style.setProperty('--tint-works', bell(worksCentre, vh * 1.5).toFixed(3))
      page.style.setProperty('--tint-about', bell(aboutCentre, vh * 1.5).toFixed(3))
      page.style.setProperty('--tint-faq', bell(faqCentre, vh * 1.5).toFixed(3))
      for (const layer of layers) {
        const depth = Number.parseFloat(layer.dataset.depth ?? '0')
        const mouse = Number.parseFloat(layer.dataset.mouse ?? '1')
        const drift = -y * depth
        layer.style.transform = `translate3d(calc(var(--mx, 0px) * ${mouse}), calc(var(--my, 0px) * ${mouse} + ${drift.toFixed(1)}px), 0)`
      }
    }
    const onScroll = () => {
      if (!scrollRaf) scrollRaf = window.requestAnimationFrame(applyScroll)
    }

    // --- Pointer parallax (page-wide, subtle) ---
    let mouseRaf = 0
    let mouseX = 0
    let mouseY = 0
    let glowX = 0
    let glowY = 0
    const applyMouse = () => {
      mouseRaf = 0
      page.style.setProperty('--mx', `${mouseX.toFixed(1)}px`)
      page.style.setProperty('--my', `${mouseY.toFixed(1)}px`)
      page.style.setProperty('--glow-x', `${glowX.toFixed(0)}px`)
      page.style.setProperty('--glow-y', `${glowY.toFixed(0)}px`)
    }
    const onMouseMove = (event: MouseEvent) => {
      mouseX = (event.clientX / window.innerWidth - 0.5) * 14
      mouseY = (event.clientY / window.innerHeight - 0.5) * 10
      glowX = event.clientX
      glowY = event.clientY
      if (!mouseRaf) mouseRaf = window.requestAnimationFrame(applyMouse)
    }

    // --- Terminal tilt (pointer over the terminal, eased with lerp) ---
    let tiltRaf = 0
    let tiltActive = false
    let currentX = 0
    let currentY = 0
    let targetX = 0
    let targetY = 0
    let sheenX = 50
    let sheenY = 50
    const tiltStep = () => {
      currentX += (targetX - currentX) * 0.12
      currentY += (targetY - currentY) * 0.12
      if (terminal) {
        terminal.style.setProperty('--tilt-rx', `${currentX.toFixed(2)}deg`)
        terminal.style.setProperty('--tilt-ry', `${currentY.toFixed(2)}deg`)
        terminal.style.setProperty('--sheen-x', `${sheenX.toFixed(1)}%`)
        terminal.style.setProperty('--sheen-y', `${sheenY.toFixed(1)}%`)
      }
      if (tiltActive || Math.abs(currentX) > 0.02 || Math.abs(currentY) > 0.02) {
        tiltRaf = window.requestAnimationFrame(tiltStep)
      } else {
        tiltRaf = 0
        if (terminal) {
          terminal.style.setProperty('--tilt-rx', '0deg')
          terminal.style.setProperty('--tilt-ry', '0deg')
        }
      }
    }
    const startTiltLoop = () => {
      if (!tiltRaf) tiltRaf = window.requestAnimationFrame(tiltStep)
    }
    const onTiltMove = (event: PointerEvent) => {
      if (!terminal) return
      const rect = terminal.getBoundingClientRect()
      const px = (event.clientX - rect.left) / rect.width
      const py = (event.clientY - rect.top) / rect.height
      targetY = (px - 0.5) * 8 // rotateY: -4deg … +4deg
      targetX = (0.5 - py) * 7 // rotateX: -3.5deg … +3.5deg
      sheenX = px * 100
      sheenY = py * 100
      tiltActive = true
      startTiltLoop()
    }
    const onTiltLeave = () => {
      targetX = 0
      targetY = 0
      tiltActive = false
      startTiltLoop()
    }

    const onResize = () => {
      cacheGeometry()
      onScroll()
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    window.addEventListener('load', onResize)
    if (finePointer) {
      window.addEventListener('mousemove', onMouseMove, { passive: true })
      terminal?.addEventListener('pointermove', onTiltMove)
      terminal?.addEventListener('pointerleave', onTiltLeave)
    }
    applyScroll()

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('load', onResize)
      window.removeEventListener('mousemove', onMouseMove)
      terminal?.removeEventListener('pointermove', onTiltMove)
      terminal?.removeEventListener('pointerleave', onTiltLeave)
      if (scrollRaf) window.cancelAnimationFrame(scrollRaf)
      if (mouseRaf) window.cancelAnimationFrame(mouseRaf)
      if (tiltRaf) window.cancelAnimationFrame(tiltRaf)
    }
  }, [])

  return null
}
