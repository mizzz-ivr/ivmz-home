'use client'

import { useEffect, useRef } from 'react'

/**
 * Particle field (Issue #238, round 16): a few dozen pale blue-white
 * motes drifting slowly upward behind the page content, twinkling as
 * they go. Canvas 2D, transform-free, capped at DPR 1.5 and ~56
 * particles; the loop pauses while the tab is hidden. Desktop only —
 * coarse pointers, narrow screens and prefers-reduced-motion get no
 * layer at all (the component renders nothing there).
 */
export function HomeParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (window.matchMedia('(hover: none), (max-width: 720px)').matches) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    type Mote = {
      x: number
      y: number
      r: number
      vy: number
      sway: number
      phase: number
      twinkle: number
      white: boolean
    }
    let width = 0
    let height = 0
    let motes: Mote[] = []
    const seed = () => {
      const count = Math.min(56, Math.max(30, Math.floor(width / 28)))
      motes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.8 + Math.random() * 1.9,
        vy: 4 + Math.random() * 9,
        sway: 6 + Math.random() * 10,
        phase: Math.random() * Math.PI * 2,
        twinkle: 0.4 + Math.random() * 0.8,
        white: Math.random() < 0.35,
      }))
    }
    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (motes.length === 0) seed()
    }
    resize()

    let raf = 0
    let last = performance.now()
    const frame = (now: number) => {
      raf = window.requestAnimationFrame(frame)
      if (document.hidden) {
        last = now
        return
      }
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const t = now / 1000
      ctx.clearRect(0, 0, width, height)
      for (const mote of motes) {
        mote.y -= mote.vy * dt
        if (mote.y < -6) {
          mote.y = height + 6
          mote.x = Math.random() * width
        }
        const x = mote.x + Math.sin(t * 0.3 + mote.phase) * mote.sway
        const alpha = Math.max(
          0.08,
          Math.min(0.6, 0.34 + 0.3 * Math.sin(t * mote.twinkle + mote.phase)),
        )
        ctx.beginPath()
        ctx.arc(x, mote.y, mote.r, 0, Math.PI * 2)
        ctx.fillStyle = mote.white
          ? `rgba(255, 255, 255, ${alpha.toFixed(3)})`
          : `rgba(96, 165, 250, ${alpha.toFixed(3)})`
        ctx.fill()
      }
    }
    raf = window.requestAnimationFrame(frame)
    window.addEventListener('resize', resize)

    return () => {
      window.cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return <canvas ref={canvasRef} className="rd-particles" aria-hidden="true" />
}
