'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * The OP transition (案P, Issue #238): a ~2.6s anime-opening-style
 * sequence that plays once per session over the home KV, then
 * hands the stage to the KV's own entrance (the page root gains
 * .kv-go). Modelled on the approved mock's measured timings:
 *
 * - Full (first visit in the session, ~2.56s): white-blue stripe
 *   cut-in with a popping star → a blue panel slides in and the
 *   name いゔる。 lands letter by letter with an OFFICIAL SITE
 *   band → both panels exit and the KV entrance starts.
 * - Short (same-session revisit, ~1.18s): the logo card alone,
 *   already composed, exits upward into the KV entrance.
 * - Reduced motion: the OP never renders (the boot script does
 *   not arm it, CSS force-hides it, and this component removes
 *   itself — three layers, as in the mock).
 *
 * Skip paths (all three): the スキップ button, clicking the OP
 * itself, and Esc. While the OP plays, the page is scroll-locked
 * (html.op-lock); the lock and the overlay are always removed —
 * by the finish timer, by a skip, or by the CSS vanish safety
 * at 8s — so the OP can never trap the page. Without JavaScript
 * the boot script never arms the OP and the overlay stays
 * display:none: the KV simply stands finished.
 *
 * The mode decision normally happens in OpBootScript (it runs
 * before first paint). When the visitor arrives by client-side
 * navigation the inline script may not re-run, so this component
 * makes the same decision itself on mount.
 */

const FULL_MS = 2560
const SHORT_MS = 1180
const FADE_MS = 360

export function OpIntro() {
  const [gone, setGone] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const timersRef = useRef<number[]>([])

  const finish = useCallback(() => {
    setLeaving((was) => {
      if (was) return was
      const page = document.querySelector('.of-page')
      page?.classList.add('kv-go')
      timersRef.current.push(
        window.setTimeout(() => {
          document.documentElement.classList.remove('op-active', 'op-full', 'op-short', 'op-lock')
          setGone(true)
        }, FADE_MS),
      )
      return true
    })
  }, [])

  useEffect(() => {
    const root = document.documentElement
    // Client-side arrival: the boot script did not run for this
    // document, so decide here with the same rules.
    if (root.dataset.opBoot !== '1') {
      root.dataset.opBoot = '1'
      try {
        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          const seen = sessionStorage.getItem('ivmzOpSeen') === '1'
          root.classList.add('op-active', seen ? 'op-short' : 'op-full', 'op-lock')
          sessionStorage.setItem('ivmzOpSeen', '1')
        }
      } catch {
        /* storage unavailable: treat as a first visit */
        root.classList.add('op-active', 'op-full', 'op-lock')
      }
    }
    if (!root.classList.contains('op-active')) {
      // Deferred a tick: the overlay is in the server render, and
      // removing it synchronously inside the effect would cascade.
      const removeTimer = window.setTimeout(() => setGone(true), 0)
      return () => window.clearTimeout(removeTimer)
    }
    const total = root.classList.contains('op-short') ? SHORT_MS : FULL_MS
    timersRef.current.push(window.setTimeout(finish, total))
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') finish()
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      timersRef.current.forEach((timer) => window.clearTimeout(timer))
      timersRef.current = []
    }
  }, [finish])

  if (gone) return null

  return (
    <div
      className={`of-op${leaving ? ' of-op-out' : ''}`}
      role="presentation"
      onClick={finish}
      data-testid="op-intro"
    >
      <div className="of-op-stripes" aria-hidden="true">
        <span className="of-op-star" />
      </div>
      <div className="of-op-panel" aria-hidden="true">
        <p className="of-op-logo">
          {'いゔる。'.split('').map((char, index) => (
            <span key={index} style={{ '--op-i': index } as React.CSSProperties}>
              {char}
            </span>
          ))}
        </p>
        <p className="of-op-band">OFFICIAL SITE</p>
      </div>
      <button
        type="button"
        className="of-op-skip"
        onClick={finish}
        aria-label="オープニングをスキップ"
      >
        スキップ <span aria-hidden="true">▸</span>
      </button>
    </div>
  )
}
