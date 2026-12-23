'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { shelfCategories, shelfGames } from '@/lib/home-shelf-content'
import { drawGacha, type GachaResult } from '@/lib/play-draw'
import { GachaCapsule } from './DrawPlay'
import { ShelfArtwork } from './ShelfArt'

/**
 * The shelf theater (round 31 / v7) — the shelf's second face.
 *
 * Behind the hero name's period (and the shelf's own 「劇場で見る」)
 * the shelf becomes a small full-screen stage: the glass ring
 * turns to face the visitor, a circular mask opens from its hole
 * to the viewport's farthest corner, a blue curtain is pulled
 * apart by the white period, and the ten shelf items stand as
 * framed pictures — the selected one in front, its neighbours
 * peeking at the sides. Pictures page by arrows, keys or a swipe
 * that follows the finger and springs back under the threshold;
 * each answers a tap with its own one-shot reaction. The gacha
 * plays on the spot: one press, one draw (lib/play-draw, shared
 * with the terminal), a capsule, and a paper that stays.
 *
 * The theater is a self-contained modal: it traps focus, locks
 * the page scroll while open, and on close shrinks back into the
 * element that opened it within 350ms, handing the selection back
 * to the shelf list. Esc, the browser's back and a mid-opening
 * cancel all close it. Under reduced motion every travel and
 * bounce is skipped and the same stage, pictures and results are
 * simply there. The item data is the shelf's own — imported from
 * the same content module ShelfLists renders, never duplicated.
 */

export type TheaterOrigin = { x: number; y: number }

const ITEMS = [
  ...shelfGames.map((item) => ({ ...item, group: 'ゲーム棚' })),
  ...shelfCategories.map((item) => ({ ...item, group: 'カテゴリ棚' })),
]
const COUNT = ITEMS.length

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function ShelfTheater({
  initialIndex,
  origin,
  onClose,
  onIndexChange,
}: {
  initialIndex: number
  origin: TheaterOrigin
  onClose: (finalIndex: number) => void
  onIndexChange?: (index: number) => void
}) {
  const [index, setIndex] = useState(() => Math.min(Math.max(initialIndex, 0), COUNT - 1))
  const [phase, setPhase] = useState<'opening' | 'open' | 'closing'>('opening')
  const [direction, setDirection] = useState<1 | -1>(1)
  const [reactKey, setReactKey] = useState(0)
  const [dragX, setDragX] = useState(0)
  const [gacha, setGacha] = useState<{
    status: 'idle' | 'playing' | 'done'
    result: GachaResult | null
    run: number
  }>({ status: 'idle', result: null, run: 0 })

  const rootRef = useRef<HTMLDivElement>(null)
  const maskRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const indexRef = useRef(index)
  useEffect(() => {
    indexRef.current = index
    onIndexChange?.(index)
  }, [index, onIndexChange])
  const closingRef = useRef(false)
  const dragRef = useRef<{ startX: number; active: boolean }>({ startX: 0, active: false })
  const gachaTimer = useRef(0)

  const item = ITEMS[index]
  const prevIndex = (index - 1 + COUNT) % COUNT
  const nextIndex = (index + 1) % COUNT

  const close = useCallback(() => {
    if (closingRef.current) return
    closingRef.current = true
    setPhase('closing')
    const mask = maskRef.current
    const finish = () => onClose(indexRef.current)
    if (reducedMotion() || !mask) {
      finish()
      return
    }
    const radius = Math.hypot(
      Math.max(origin.x, window.innerWidth - origin.x),
      Math.max(origin.y, window.innerHeight - origin.y),
    )
    const animation = mask.animate(
      [
        { clipPath: `circle(${radius}px at ${origin.x}px ${origin.y}px)` },
        { clipPath: `circle(0px at ${origin.x}px ${origin.y}px)` },
      ],
      { duration: 320, easing: 'ease-in', fill: 'forwards' },
    )
    animation.onfinish = finish
    // Never trap the visitor in a closing theater if the
    // animation is interrupted: the close lands regardless.
    window.setTimeout(finish, 380)
  }, [onClose, origin])

  // Opening: the mask waits one beat while the ring turns to face
  // the visitor (the mount holds .th-ring-front on the page), then
  // opens from the ring's hole — or from the period itself when
  // that is what is on screen — to the farthest corner, so no
  // white triangle survives in any corner.
  useEffect(() => {
    const mask = maskRef.current
    closeRef.current?.focus({ preventScroll: true })
    if (!mask || reducedMotion()) {
      setPhase('open')
      return
    }
    const radius = Math.hypot(
      Math.max(origin.x, window.innerWidth - origin.x),
      Math.max(origin.y, window.innerHeight - origin.y),
    )
    const animation = mask.animate(
      [
        { clipPath: `circle(0px at ${origin.x}px ${origin.y}px)` },
        { clipPath: `circle(${radius}px at ${origin.x}px ${origin.y}px)` },
      ],
      { duration: 360, delay: 230, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)', fill: 'backwards' },
    )
    const opened = window.setTimeout(() => {
      mask.style.clipPath = 'none'
      setPhase('open')
    }, 640)
    const onResize = () => {
      mask.style.clipPath = 'none'
    }
    window.addEventListener('resize', onResize)
    return () => {
      window.clearTimeout(opened)
      window.removeEventListener('resize', onResize)
      animation.cancel()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => () => window.clearTimeout(gachaTimer.current), [])

  const navigate = useCallback((dir: 1 | -1) => {
    setDirection(dir)
    setIndex((current) => (current + dir + COUNT) % COUNT)
    setDragX(0)
  }, [])

  // Keys are heard at the window, not just inside the root: a
  // control that disables itself mid-performance (the gacha
  // button while the capsule runs) drops focus to the body, and
  // Esc must still reach the theater from there.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        close()
        return
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        navigate(1)
        return
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        navigate(-1)
        return
      }
      if (event.key === 'Tab') {
        // A small focus trap: the stage is the whole world while
        // it is open, so Tab cycles inside it — and focus that
        // fell out of the stage is pulled back in.
        const root = rootRef.current
        if (!root) return
        const focusables = Array.from(
          root.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
          ),
        ).filter((el) => el.offsetParent !== null || el === document.activeElement)
        if (focusables.length === 0) return
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        const inside = root.contains(document.activeElement)
        if (!inside) {
          event.preventDefault()
          ;(event.shiftKey ? last : first).focus()
        } else if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [close, navigate])

  const onPointerDown = (event: React.PointerEvent) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    dragRef.current = { startX: event.clientX, active: true }
  }
  const onPointerMove = (event: React.PointerEvent) => {
    if (!dragRef.current.active) return
    const dx = event.clientX - dragRef.current.startX
    setDragX(Math.max(-140, Math.min(140, dx)))
    const root = rootRef.current
    if (root) {
      root.style.setProperty('--th-px', (dx / 160).toFixed(2))
    }
  }
  const endDrag = () => {
    if (!dragRef.current.active) return
    dragRef.current.active = false
    if (dragX <= -56) navigate(1)
    else if (dragX >= 56) navigate(-1)
    else setDragX(0)
    rootRef.current?.style.setProperty('--th-px', '0')
  }

  const onStagePointerMove = (event: React.PointerEvent) => {
    if (dragRef.current.active) return
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const root = rootRef.current
    if (!root) return
    const rect = root.getBoundingClientRect()
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1
    root.style.setProperty('--th-px', nx.toFixed(2))
  }

  const playGacha = () => {
    if (gacha.status === 'playing') return
    // One accepted press, one draw — taken now, performed by the
    // capsule, and never re-rolled by the animation ending.
    const result = drawGacha()
    setGacha((current) => ({ status: 'playing', result, run: current.run + 1 }))
    window.clearTimeout(gachaTimer.current)
    gachaTimer.current = window.setTimeout(
      () => setGacha((current) => ({ ...current, status: 'done' })),
      reducedMotion() ? 30 : 980,
    )
  }

  const react = () => setReactKey((key) => key + 1)

  return (
    <div
      className={`th-root th-phase-${phase}`}
      role="dialog"
      aria-modal="true"
      aria-label="好きなもの劇場"
      ref={rootRef}
    >
      <div className="th-mask" ref={maskRef}>
        <div
          className="th-stage"
          onPointerMove={onStagePointerMove}
          style={{ '--th-drag': `${dragX}px` } as React.CSSProperties}
        >
          <div className="th-backdrop" aria-hidden="true" />
          <header className="th-head">
            <p className="th-kicker">SHELF THEATER</p>
            <h2 className="th-title">好きなもの劇場</h2>
          </header>
          <button type="button" className="th-close" onClick={close} ref={closeRef}>
            閉じる <span aria-hidden="true">×</span>
          </button>

          <div className="th-curtain" aria-hidden="true">
            <span className="th-curtain-panel th-curtain-left" />
            <span className="th-curtain-panel th-curtain-right" />
            <span className="th-cord" />
            <span className="th-knob">。</span>
          </div>

          <div
            className="th-frames"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onPointerLeave={endDrag}
          >
            <button
              type="button"
              className="th-peek th-peek-prev"
              aria-hidden="true"
              tabIndex={-1}
              onClick={() => navigate(-1)}
            >
              <ShelfArtwork index={prevIndex} />
            </button>
            <div
              className={`th-frame${direction === 1 ? ' th-from-right' : ' th-from-left'}`}
              key={index}
            >
              <button
                type="button"
                className="th-art-button"
                aria-label={`${item.title}の絵を触る`}
                onClick={react}
              >
                <span className={reactKey > 0 ? 'th-react-run' : undefined} key={reactKey}>
                  <ShelfArtwork index={index} />
                </span>
              </button>
            </div>
            <button
              type="button"
              className="th-peek th-peek-next"
              aria-hidden="true"
              tabIndex={-1}
              onClick={() => navigate(1)}
            >
              <ShelfArtwork index={nextIndex} />
            </button>
          </div>

          <div className="th-meta" aria-live="polite">
            <p className="th-page">
              {index + 1} / {COUNT} ・ {item.group}
            </p>
            <h3 className="th-item-title">{item.title}</h3>
            <p className="th-item-note">{item.note}</p>
          </div>

          <div className="th-controls">
            <button
              type="button"
              className="th-nav"
              onClick={() => navigate(-1)}
              aria-label="前の項目"
            >
              <span aria-hidden="true">←</span>
            </button>
            <button
              type="button"
              className="th-gacha-button"
              onClick={playGacha}
              disabled={gacha.status === 'playing'}
            >
              ガチャを回す
            </button>
            <button
              type="button"
              className="th-nav"
              onClick={() => navigate(1)}
              aria-label="次の項目"
            >
              <span aria-hidden="true">→</span>
            </button>
          </div>

          {gacha.result ? (
            <div className="th-gacha" key={gacha.run}>
              <GachaCapsule result={gacha.result} />
              <p className="th-gacha-log" role="status">
                {gacha.result.text}
              </p>
              {gacha.status === 'done' ? (
                <div className="th-gacha-actions">
                  <button type="button" onClick={playGacha}>
                    もう一度
                  </button>
                  <button type="button" onClick={close}>
                    棚に戻る
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}
