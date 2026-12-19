'use client'

import { useEffect, useRef } from 'react'

/**
 * Particle field (Issue #238, round 16; glow sprites in round 17): a
 * few dozen pale blue-white motes drifting slowly upward behind the
 * page content, twinkling as they go. Round 16 drew flat filled
 * circles that read as dust at best; round 17 draws each mote as a
 * pre-rendered radial-gradient glow sprite (bright core, soft halo)
 * at a larger size, so the particles read as points of light. Canvas
 * 2D, transform-free, capped at DPR 1.5 and ~64 particles; the loop
 * pauses while the tab is hidden. Desktop only — coarse pointers,
 * narrow screens and prefers-reduced-motion get no layer at all (the
 * component renders nothing there).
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

    // Glow sprites, rendered once: a hot centre falling off through a
    // coloured mid-tone to full transparency. drawImage of a cached
    // sprite per mote is cheaper than a fresh gradient per frame.
    const makeGlowSprite = (mid: string) => {
      const sprite = document.createElement('canvas')
      sprite.width = 64
      sprite.height = 64
      const sctx = sprite.getContext('2d')
      if (!sctx) return sprite
      const gradient = sctx.createRadialGradient(32, 32, 0, 32, 32, 32)
      gradient.addColorStop(0, 'rgba(255, 255, 255, 1)')
      gradient.addColorStop(0.25, mid)
      gradient.addColorStop(1, 'rgba(147, 197, 253, 0)')
      sctx.fillStyle = gradient
      sctx.fillRect(0, 0, 64, 64)
      return sprite
    }
    const blueSprite = makeGlowSprite('rgba(147, 197, 253, 0.55)')
    const whiteSprite = makeGlowSprite('rgba(219, 234, 254, 0.55)')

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
      const count = Math.min(64, Math.max(34, Math.floor(width / 26)))
      motes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.5 + Math.random() * 2.6,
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
          0.1,
          Math.min(0.78, 0.44 + 0.34 * Math.sin(t * mote.twinkle + mote.phase)),
        )
        // Halo first (the sprite is mostly glow), then a small solid
        // core so the mote keeps a definite centre of light.
        const size = mote.r * 7
        ctx.globalAlpha = alpha
        ctx.drawImage(
          mote.white ? whiteSprite : blueSprite,
          x - size / 2,
          mote.y - size / 2,
          size,
          size,
        )
        ctx.globalAlpha = Math.min(1, alpha + 0.15)
        ctx.beginPath()
        ctx.arc(x, mote.y, mote.r * 0.42, 0, Math.PI * 2)
        ctx.fillStyle = mote.white ? 'rgba(255, 255, 255, 0.95)' : 'rgba(191, 219, 254, 0.95)'
        ctx.fill()
        ctx.globalAlpha = 1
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
