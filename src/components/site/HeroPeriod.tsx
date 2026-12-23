'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'

/**
 * The hero name's period, made touchable (round 31 / v7).
 *
 * The h1 keeps its exact text — いゔる。 as real, selectable type,
 * the period still the plain .rd-hero-period span — and after
 * mount a transparent real button settles over the glyph. The
 * button carries no text of its own, so the heading still reads
 * いゔる。 and copying the name still copies いゔる。; the button's
 * own accessible name （好きなもの劇場を開く) is met only when the
 * button itself is reached. Its hit area is at least 44px, and
 * focus draws a ring around the period.
 *
 * Once per page load the period comes alive: a navy eye peeks from
 * the glyph's hole, blinks twice, and a small hand-drawn arrow
 * with 「押してみる？」 appears beside it. While the pointer is
 * near, the pupil leans toward it (the great glass ring leans the
 * same way through HomeMotion's existing pointer lean, so the
 * small period and the ring answer as one creature). Nothing
 * loops, nothing follows the cursor around the page, and a phone
 * needs no hover or long-press: the first tap opens the theater.
 * Without JS the button never renders and the name is simply the
 * name.
 */
const subscribeNoop = () => () => {}

export function HeroPeriod() {
  // The button exists only on the client: without JS the name is
  // simply the name, with no inert control left in the tab order.
  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  )
  const [alive, setAlive] = useState(false)
  const [hinted, setHinted] = useState(false)
  const [squashing, setSquashing] = useState(false)
  const wrapRef = useRef<HTMLSpanElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const pupilRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // The one peek: only when the hero is actually on screen, and
    // never as a forced show on repeat visits within the page.
    let peekTimer = 0
    let hintTimer = 0
    let goneTimer = 0
    const wrap = wrapRef.current
    if (wrap) {
      const rect = wrap.getBoundingClientRect()
      const onScreen = rect.top < window.innerHeight && rect.bottom > 0
      if (onScreen) {
        peekTimer = window.setTimeout(() => setAlive(true), reduced ? 400 : 1400)
        hintTimer = window.setTimeout(() => setHinted(true), reduced ? 500 : 2100)
        goneTimer = window.setTimeout(() => {
          setAlive(false)
          setHinted(false)
        }, 11000)
      }
    }
    return () => {
      window.clearTimeout(peekTimer)
      window.clearTimeout(hintTimer)
      window.clearTimeout(goneTimer)
    }
  }, [])

  // The pupil leans toward a nearby pointer (fine pointers only,
  // and only while the eye is out). The lean is a few pixels at
  // most — a glance, not a chase.
  useEffect(() => {
    if (!alive) return
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    if (!fine) return
    const onMove = (event: PointerEvent) => {
      const button = buttonRef.current
      const pupil = pupilRef.current
      if (!button || !pupil) return
      const rect = button.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const dx = event.clientX - cx
      const dy = event.clientY - cy
      const distance = Math.hypot(dx, dy)
      if (distance > 320 || distance === 0) {
        pupil.style.transform = 'translate(0px, 0px)'
        return
      }
      const reach = 3.2
      pupil.style.transform = `translate(${((dx / distance) * reach).toFixed(1)}px, ${((dy / distance) * reach).toFixed(1)}px)`
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [alive])

  const open = () => {
    const button = buttonRef.current
    if (!button) return
    setSquashing(true)
    window.setTimeout(() => setSquashing(false), 340)
    setAlive(false)
    setHinted(false)
    const rect = button.getBoundingClientRect()
    window.dispatchEvent(
      new CustomEvent('ivmz:theater-open', {
        detail: {
          origin: { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 },
          opener: button,
        },
      }),
    )
  }

  return (
    <span className={`rd-hero-period-wrap${squashing ? ' is-squash' : ''}`} ref={wrapRef}>
      <span className="rd-hero-period">。</span>
      {mounted ? (
        <button
          type="button"
          className="rd-hero-period-hit"
          aria-label="好きなもの劇場を開く"
          onClick={open}
          ref={buttonRef}
        >
          <span className={`rd-period-eye${alive ? ' is-alive' : ''}`} aria-hidden="true">
            <span className="rd-period-pupil" ref={pupilRef} />
          </span>
          <span className={`rd-period-hint${hinted ? ' is-shown' : ''}`} aria-hidden="true">
            <svg className="rd-period-arrow" viewBox="0 0 64 40" fill="none" focusable="false">
              <path
                d="M60 4 C44 26, 28 30, 10 30 M10 30 l11 -6 M10 30 l12 3"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="rd-period-hint-text">押してみる？</span>
          </span>
        </button>
      ) : null}
    </span>
  )
}
