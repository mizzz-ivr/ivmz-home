'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import type { ShelfGame } from '@/lib/home-shelf-content'
import { officialShelfCategories } from '@/lib/official-content'

/**
 * The CONTENTS shelf (案P, Issue #238): the ten favourites as a
 * goods-shelf grid with a detail panel, following the approved
 * mock — a No.XX / 10 counter, dot indicators, circular
 * prev/next buttons and full arrow-key operation (←/→ step one,
 * ↑/↓ jump one row of the grid). The item wording stays the
 * shelf's own (home-shelf-content); only the presentation is the
 * official-site grammar.
 *
 * The theater contract is unchanged from the previous shelf:
 * selection changes are announced as `ivmz:shelf-selection` so
 * 「劇場で見る」 opens on the item being read, and the theater
 * hands its final item back through `ivmz:shelf-select`. Hover
 * selects, a click commits until the pointer genuinely moves
 * again (the guard the old shelf needed against scroll-driven
 * mouseenter), and the server render starts on the first item so
 * the panel is never empty.
 */

type ShelfIconKind =
  | 'gamepad'
  | 'star'
  | 'bolt'
  | 'crosshair'
  | 'block'
  | 'people'
  | 'note'
  | 'book'
  | 'play'
  | 'pc'

const iconByTitle: Readonly<Record<string, ShelfIconKind>> = {
  原神: 'star',
  '崩壊：スターレイル': 'gamepad',
  ゼンレスゾーンゼロ: 'bolt',
  VALORANT: 'crosshair',
  Minecraft: 'block',
  コミュニティ運営と発信: 'people',
  好きな音楽: 'note',
  'アニメ・マンガ': 'book',
  '配信・動画': 'play',
  'PC・ガジェット': 'pc',
}

function ShelfIcon({ kind }: { kind: ShelfIconKind }) {
  const common = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="of-shelf-icon">
      {kind === 'gamepad' ? (
        <>
          <rect x="2.5" y="7" width="19" height="11" rx="5.5" {...common} />
          <path d="M8 10.8v3.4M6.3 12.5h3.4" {...common} />
          <circle cx="15.8" cy="11.4" r="0.4" fill="currentColor" />
          <circle cx="18" cy="13.8" r="0.4" fill="currentColor" />
        </>
      ) : kind === 'star' ? (
        <path
          d="M12 3.5l2.5 5.3 5.8.7-4.3 4 1.2 5.7L12 16.4l-5.2 2.8L8 13.5l-4.3-4 5.8-.7z"
          {...common}
        />
      ) : kind === 'bolt' ? (
        <path d="M13 2.8L4.8 13.5h5.4L9.4 21.2l8.4-10.9h-5.6z" {...common} />
      ) : kind === 'crosshair' ? (
        <>
          <circle cx="12" cy="12" r="7.5" {...common} />
          <path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4" {...common} />
          <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
        </>
      ) : kind === 'block' ? (
        <>
          <path d="M12 3l8.5 4.7v9.6L12 22l-8.5-4.7V7.7z" {...common} />
          <path d="M3.8 7.9L12 12.3l8.2-4.4M12 12.3V22" {...common} />
        </>
      ) : kind === 'people' ? (
        <>
          <circle cx="9" cy="8.5" r="3.2" {...common} />
          <path d="M3.5 19.5c.6-3 2.8-4.5 5.5-4.5s4.9 1.5 5.5 4.5" {...common} />
          <circle cx="17" cy="9.5" r="2.5" {...common} />
          <path d="M16 15.2c2.3.2 3.9 1.6 4.4 4" {...common} />
        </>
      ) : kind === 'note' ? (
        <>
          <path d="M9 18.2V6l10-2v11.7" {...common} />
          <circle cx="6.5" cy="18.2" r="2.6" {...common} />
          <circle cx="16.5" cy="15.7" r="2.6" {...common} />
        </>
      ) : kind === 'book' ? (
        <>
          <path d="M5 4.5A1.5 1.5 0 016.5 3H19v15H6.7A1.7 1.7 0 005 19.7z" {...common} />
          <path d="M5 19.5A1.5 1.5 0 016.5 18H19v3H6.5A1.5 1.5 0 015 19.5z" {...common} />
        </>
      ) : kind === 'play' ? (
        <>
          <rect x="3" y="5.5" width="18" height="13" rx="3" {...common} />
          <path d="M10.5 9.3l4.5 2.7-4.5 2.7z" fill="currentColor" stroke="none" />
        </>
      ) : (
        <>
          <rect x="3" y="4.5" width="18" height="12" rx="2" {...common} />
          <path d="M9.5 20.5h5M12 16.5v4" {...common} />
        </>
      )}
    </svg>
  )
}

export function OfficialShelf({
  games,
  categories,
}: {
  games: readonly ShelfGame[]
  categories: readonly ShelfGame[]
}) {
  const items = [...games, ...categories]
  const [activeIndex, setActiveIndex] = useState(0)
  const active = items[activeIndex] ?? items[0]
  const committedRef = useRef(false)
  const gridRef = useRef<HTMLDivElement>(null)
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([])

  useEffect(() => {
    const release = () => {
      committedRef.current = false
    }
    window.addEventListener('pointermove', release, { passive: true })
    return () => window.removeEventListener('pointermove', release)
  }, [])

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent('ivmz:shelf-selection', { detail: { index: activeIndex } }),
    )
  }, [activeIndex])

  useEffect(() => {
    const onSelect = (event: Event) => {
      const next = (event as CustomEvent<{ index?: number }>).detail?.index
      if (typeof next === 'number' && next >= 0 && next < items.length) {
        setActiveIndex(next)
      }
    }
    window.addEventListener('ivmz:shelf-select', onSelect)
    return () => window.removeEventListener('ivmz:shelf-select', onSelect)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const selectOnHover = (index: number) => {
    if (committedRef.current) return
    setActiveIndex(index)
  }
  const selectOnCommit = (index: number) => {
    committedRef.current = true
    setActiveIndex(index)
  }
  const step = useCallback(
    (delta: number, focus = false) => {
      setActiveIndex((current) => {
        const next = (current + delta + items.length) % items.length
        if (focus) {
          requestAnimationFrame(() => buttonRefs.current[next]?.focus())
        }
        return next
      })
    },
    [items.length],
  )

  const onGridKeyDown = (event: React.KeyboardEvent) => {
    if (
      event.key !== 'ArrowRight' &&
      event.key !== 'ArrowLeft' &&
      event.key !== 'ArrowDown' &&
      event.key !== 'ArrowUp'
    ) {
      return
    }
    const grid = gridRef.current
    const cols = grid
      ? Math.max(1, getComputedStyle(grid).gridTemplateColumns.split(' ').length)
      : 5
    const delta =
      event.key === 'ArrowRight'
        ? 1
        : event.key === 'ArrowLeft'
          ? -1
          : event.key === 'ArrowDown'
            ? cols
            : -cols
    event.preventDefault()
    committedRef.current = true
    step(delta, true)
  }

  const counter = `No.${String(activeIndex + 1).padStart(2, '0')} / ${items.length}`

  return (
    <div className="of-shelf">
      <div
        className="of-shelf-grid"
        ref={gridRef}
        role="listbox"
        aria-label="好きなもの棚の項目"
        onKeyDown={onGridKeyDown}
      >
        {items.map((item, index) => {
          const selected = index === activeIndex
          const isOshi = item.title === '原神'
          return (
            <button
              key={item.title}
              type="button"
              role="option"
              aria-selected={selected}
              ref={(el) => {
                buttonRefs.current[index] = el
              }}
              className={`of-shelf-item${selected ? ' is-active' : ''}`}
              onMouseEnter={() => selectOnHover(index)}
              onFocus={() => setActiveIndex(index)}
              onClick={() => selectOnCommit(index)}
            >
              {isOshi ? <span className="of-shelf-oshi">推し</span> : null}
              <ShelfIcon kind={iconByTitle[item.title] ?? 'gamepad'} />
              <span className="of-shelf-item-title">{item.title}</span>
              <span className="of-shelf-item-cat">
                {officialShelfCategories[item.title] ?? 'カテゴリ'}
              </span>
              {selected ? (
                <span className="of-shelf-item-star" aria-hidden="true">
                  ★
                </span>
              ) : null}
            </button>
          )
        })}
      </div>
      <div className="of-shelf-board" aria-hidden="true" />
      <aside className="of-shelf-panel" aria-live="polite">
        <p className="of-shelf-panel-head">
          <span>ITEM DETAIL</span>
          <span className="of-shelf-counter">{counter}</span>
        </p>
        <p className="of-shelf-panel-cat">{officialShelfCategories[active.title] ?? 'カテゴリ'}</p>
        <p className="of-shelf-panel-title">{active.title}</p>
        <p className="of-shelf-panel-note">{active.note}</p>
        {active.title === '原神' ? (
          <p className="of-shelf-panel-oshi">
            推しは <strong>綺良々</strong>。この棚いちばんの推し項目です。
          </p>
        ) : null}
        <div className="of-shelf-dots" aria-hidden="true">
          {items.map((item, index) => (
            <span key={item.title} className={index === activeIndex ? 'is-active' : undefined} />
          ))}
        </div>
        <div className="of-shelf-nav">
          <button type="button" onClick={() => step(-1)}>
            <span aria-hidden="true">←</span> 前の項目
          </button>
          <button type="button" onClick={() => step(1)}>
            次の項目 <span aria-hidden="true">→</span>
          </button>
        </div>
        <p className="of-shelf-hint">棚のアイテムを選ぶと、ここに紹介文が表示されます。</p>
      </aside>
    </div>
  )
}
