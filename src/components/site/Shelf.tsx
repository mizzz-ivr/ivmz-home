'use client'

import { useEffect, useRef, useState } from 'react'

import type { ShelfGame } from '@/lib/home-shelf-content'

type ShelfItem = ShelfGame & { group: string }

/**
 * The shelf's two lists with their reading panel (round 26).
 *
 * The shelf used to read as a second ruled list, indistinguishable
 * from WHAT I DO above it. Now the lists keep their place at the
 * left and, on wide screens, a panel at the right shows the
 * selected item's registered comment at reading size: hovering or
 * focusing a row selects it, tapping selects it too, and the blue
 * period — the site's own mark — sits beside the selected row.
 * Nothing here is hover-only: every row keeps its comment inline
 * at small size, which is also how phones read the shelf (the
 * panel steps aside there), and the server render starts with the
 * first game selected so the panel is never empty.
 *
 * Round 35 adds one answer to a committed choice: clicking a row
 * sends a single wave of light across all the rows from that row
 * outward (see sendWave below) — the shelf acknowledges the hand
 * that chose, once, and then is still again.
 */
export function ShelfLists({
  games,
  categories,
}: {
  games: readonly ShelfGame[]
  categories: readonly ShelfGame[]
}) {
  const groups: Array<{ label: string; items: ShelfItem[] }> = [
    { label: 'ゲーム棚', items: games.map((item) => ({ ...item, group: 'ゲーム棚' })) },
    { label: 'カテゴリ棚', items: categories.map((item) => ({ ...item, group: 'カテゴリ棚' })) },
  ]
  const flat = groups.flatMap((group) => group.items)
  const [activeIndex, setActiveIndex] = useState(0)
  const active = flat[activeIndex] ?? flat[0]
  // A click commits the selection until the pointer genuinely
  // moves again: without this, a scroll that slides other rows
  // under a parked cursor (the browser scrolling the theater's
  // launch button into view, say) fires mouseenter on whatever
  // passes underneath — no pointermove ever happens — and the
  // committed choice is lost before it can be acted on.
  const committedRef = useRef(false)
  useEffect(() => {
    const release = () => {
      committedRef.current = false
    }
    window.addEventListener('pointermove', release, { passive: true })
    return () => window.removeEventListener('pointermove', release)
  }, [])
  const selectOnHover = (index: number) => {
    if (committedRef.current) return
    setActiveIndex(index)
  }
  // The selection wave (round 35): a committed choice — a click,
  // not a passing hover — sends one wave of light across every
  // row, starting from the chosen row and arriving at the far
  // rows last (each row's delay is its distance from the origin,
  // set in CSS from --wave-i / --wave-from). It runs once per
  // commit and settles; hover and focus stay quiet, so reading
  // the shelf never sets the lists rippling.
  const layoutRef = useRef<HTMLDivElement>(null)
  const waveTimeoutRef = useRef(0)
  useEffect(() => () => window.clearTimeout(waveTimeoutRef.current), [])
  const sendWave = (from: number) => {
    const el = layoutRef.current
    if (!el) return
    el.classList.remove('is-waving')
    el.style.setProperty('--wave-from', String(from))
    void el.offsetWidth
    el.classList.add('is-waving')
    window.clearTimeout(waveTimeoutRef.current)
    waveTimeoutRef.current = window.setTimeout(() => el.classList.remove('is-waving'), 1600)
  }
  const selectOnCommit = (index: number) => {
    committedRef.current = true
    setActiveIndex(index)
    sendWave(index)
  }

  // The theater shares this selection (round 31): changes are
  // announced so the shelf's 「劇場で見る」 opens on the item the
  // visitor is reading, and when the theater closes it hands its
  // final item back, so the panel and the stage never disagree.
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent('ivmz:shelf-selection', { detail: { index: activeIndex } }),
    )
  }, [activeIndex])
  useEffect(() => {
    const onSelect = (event: Event) => {
      const next = (event as CustomEvent<{ index?: number }>).detail?.index
      if (typeof next === 'number' && next >= 0 && next < flat.length) {
        setActiveIndex(next)
      }
    }
    window.addEventListener('ivmz:shelf-select', onSelect)
    return () => window.removeEventListener('ivmz:shelf-select', onSelect)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  let offset = 0
  return (
    <div className="rd-shelf-layout" ref={layoutRef}>
      <div className="rd-shelf-lists">
        {groups.map((group) => {
          const start = offset
          offset += group.items.length
          return (
            <div key={group.label}>
              <h3 className="rd-subhead">{group.label}</h3>
              <ul className="rd-list rd-shelf-list">
                {group.items.map((item, i) => {
                  const index = start + i
                  const selected = index === activeIndex
                  return (
                    <li
                      key={item.title}
                      className={selected ? 'is-active' : undefined}
                      style={{ '--wave-i': index } as React.CSSProperties}
                    >
                      <button
                        type="button"
                        className="rd-shelf-row"
                        aria-pressed={selected}
                        onMouseEnter={() => selectOnHover(index)}
                        onFocus={() => setActiveIndex(index)}
                        onClick={() => selectOnCommit(index)}
                      >
                        <span className="rd-shelf-dot" aria-hidden="true">
                          。
                        </span>
                        <strong>{item.title}</strong>
                        <span className="rd-shelf-row-note">{item.note}</span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          )
        })}
      </div>
      <aside className="rd-shelf-panel" aria-live="polite">
        <span className="rd-shelf-panel-dot" aria-hidden="true">
          。
        </span>
        <p className="rd-shelf-panel-group">{active.group}</p>
        <p className="rd-shelf-panel-title">{active.title}</p>
        <p className="rd-shelf-panel-note">{active.note}</p>
      </aside>
    </div>
  )
}
