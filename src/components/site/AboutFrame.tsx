'use client'

import { useRef, useState, useSyncExternalStore, type ReactNode } from 'react'

/**
 * The About frame (round 35): one fixed frame, three pictures.
 * The About copy used to run down the page as one long column —
 * prose, then the workbench code, then the stack — so the section
 * read as a document. Now the three parts hang inside a single
 * framed picture and the visitor turns them like pages: 考え方
 * (the prose), コード (the workbench fragment), 技術スタック (the
 * stack). The frame itself is drawn in as the section arrives:
 * an SVG rect rides the shared line-drawing progress (--sp,
 * written by SectionMotion), so the border is inked around the
 * picture before the picture is read.
 *
 * The frame never withholds content. The server render shows all
 * three panels stacked inside the frame and no tab bar; only when
 * this component mounts does it become a tabbed frame (.is-live),
 * with the first panel showing. Without JS — or with motion
 * reduced to the final still — everything stays readable in
 * place, and the tabs are ordinary buttons with full keyboard
 * support (arrows move, Home/End jump) once live.
 */
const TABS = [
  { id: 'philosophy', label: '考え方' },
  { id: 'code', label: 'コード' },
  { id: 'stack', label: '技術スタック' },
] as const

export function AboutFrame({
  philosophy,
  code,
  stack,
}: {
  philosophy: ReactNode
  code: ReactNode
  stack: ReactNode
}) {
  // "Live" is the hydration boundary itself: the server render
  // (and the first client render, so the two agree) shows the
  // stacked frame; once mounted, the store flips and the frame
  // becomes tabbed. useSyncExternalStore is the mount detector —
  // no effect needs to set state for it.
  const live = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  )
  const [active, setActive] = useState(0)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  const panels: ReactNode[] = [philosophy, code, stack]

  const onKeyDown = (event: React.KeyboardEvent) => {
    let next: number | null = null
    if (event.key === 'ArrowRight') next = (active + 1) % TABS.length
    else if (event.key === 'ArrowLeft') next = (active + TABS.length - 1) % TABS.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = TABS.length - 1
    if (next === null) return
    event.preventDefault()
    setActive(next)
    tabRefs.current[next]?.focus()
  }

  return (
    <div className={`rd-frame${live ? ' is-live' : ''}`} data-sprog>
      <svg
        className="rd-frame-line"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <rect x="1" y="1" width="98" height="98" pathLength={1} vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="rd-frame-tabs" role="tablist" aria-label="About の切り替え">
        {TABS.map((tab, index) => (
          <button
            key={tab.id}
            ref={(el) => {
              tabRefs.current[index] = el
            }}
            type="button"
            role="tab"
            id={`rd-frame-tab-${tab.id}`}
            aria-selected={active === index}
            aria-controls={`rd-frame-panel-${tab.id}`}
            tabIndex={active === index ? 0 : -1}
            className={`rd-frame-tab${active === index ? ' is-active' : ''}`}
            onClick={() => setActive(index)}
            onKeyDown={onKeyDown}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {panels.map((panel, index) => (
        <div
          key={TABS[index].id}
          role="tabpanel"
          id={`rd-frame-panel-${TABS[index].id}`}
          aria-labelledby={`rd-frame-tab-${TABS[index].id}`}
          className={`rd-frame-panel${active === index ? ' is-active' : ''}`}
        >
          {panel}
        </div>
      ))}
    </div>
  )
}
