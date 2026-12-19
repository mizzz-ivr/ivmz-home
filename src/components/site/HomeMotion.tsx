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
 *  - Terminal zoom (round 16): once settled, the terminal keeps
 *    coming toward the viewer a step further — scale up to ~1.04, a
 *    small forward rise and a stronger glow (--term-zoom / --term-glow
 *    0→1) — the reference's "camera pushes in" beat, kept inside the
 *    range where text stays crisp.
 *  - World tint (round 16): the background wash changes world as the
 *    reader travels — --tint-works and --tint-about are bell curves
 *    around their sections' centres, so the fixed tint layer in CSS
 *    cross-fades deep blue (WORKS) into sky (ABOUT) smoothly, all
 *    inside the white-blue palette.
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
    const terminal = page.querySelector<HTMLElement>('.deploy-terminal')
    const layers = Array.from(page.querySelectorAll<HTMLElement>('[data-depth]'))
    const worksSection = page.querySelector<HTMLElement>('#works')
    const aboutSection = page.querySelector<HTMLElement>('#about')

    // Cached geometry (refreshed on resize only — never per frame).
    let terminalTop = 0
    let worksCentre = -1
    let aboutCentre = -1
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
      worksCentre = centreOf(worksSection)
      aboutCentre = centreOf(aboutSection)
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
      if (terminalSection && terminalTop > 0) {
        const settle = Math.min(1, Math.max(0, (y + vh * 0.92 - terminalTop) / (vh * 0.65)))
        page.style.setProperty('--term-settle', settle.toFixed(3))
        // Zoom starts later than the settle and completes as the
        // terminal's top nears the upper fifth of the viewport.
        const zoom = Math.min(1, Math.max(0, (y + vh * 0.75 - terminalTop) / (vh * 0.55)))
        page.style.setProperty('--term-zoom', zoom.toFixed(3))
        page.style.setProperty('--term-glow', zoom.toFixed(3))
      }
      // World tint: bell curves around each section's centre, so the
      // wash cross-fades as one world hands over to the next.
      const centre = y + vh * 0.5
      const bell = (target: number) =>
        target < 0 ? 0 : Math.max(0, 1 - Math.abs(centre - target) / (vh * 1.15))
      page.style.setProperty('--tint-works', bell(worksCentre).toFixed(3))
      page.style.setProperty('--tint-about', bell(aboutCentre).toFixed(3))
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
    if (finePointer) {
      window.addEventListener('mousemove', onMouseMove, { passive: true })
      terminal?.addEventListener('pointermove', onTiltMove)
      terminal?.addEventListener('pointerleave', onTiltLeave)
    }
    applyScroll()

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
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
