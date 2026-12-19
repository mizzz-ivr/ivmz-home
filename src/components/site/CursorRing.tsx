'use client'

import { useEffect, useRef } from 'react'

/**
 * Custom cursor ring (Issue #238, round 16): a small ring with a soft
 * glow that trails the pointer and widens over interactive elements
 * (links, buttons, inputs — the terminal field included). The native
 * cursor stays visible; the ring is a companion, not a replacement.
 * Desktop fine pointers only, and never under reduced motion.
 */
export function CursorRing() {
  const ringRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ring = ringRef.current
    if (!ring) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return

    let targetX = window.innerWidth / 2
    let targetY = window.innerHeight * 0.38
    let x = targetX
    let y = targetY
    let scale = 1
    let targetScale = 1
    let seen = false
    let raf = 0

    const onMove = (event: MouseEvent) => {
      targetX = event.clientX
      targetY = event.clientY
      if (!seen) {
        seen = true
        x = targetX
        y = targetY
        ring.style.opacity = '1'
      }
    }
    const interactive = 'a, button, input, textarea, select, summary, label, [role="button"]'
    const onOver = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null
      targetScale = target?.closest(interactive) ? 1.7 : 1
    }
    const loop = () => {
      raf = window.requestAnimationFrame(loop)
      x += (targetX - x) * 0.2
      y += (targetY - y) * 0.2
      scale += (targetScale - scale) * 0.16
      ring.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`
    }
    raf = window.requestAnimationFrame(loop)
    window.addEventListener('mousemove', onMove, { passive: true })
    window.addEventListener('mouseover', onOver, { passive: true })

    return () => {
      window.cancelAnimationFrame(raf)
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseover', onOver)
    }
  }, [])

  return <div ref={ringRef} className="rd-cursor-ring" aria-hidden="true" />
}
