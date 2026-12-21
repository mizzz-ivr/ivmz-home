'use client'

import { useState } from 'react'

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

  let offset = 0
  return (
    <div className="rd-shelf-layout">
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
                    <li key={item.title} className={selected ? 'is-active' : undefined}>
                      <button
                        type="button"
                        className="rd-shelf-row"
                        aria-pressed={selected}
                        onMouseEnter={() => setActiveIndex(index)}
                        onFocus={() => setActiveIndex(index)}
                        onClick={() => setActiveIndex(index)}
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
