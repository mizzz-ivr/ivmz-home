'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Achievement toasts (Issue #217): a small gaming accent. The first time
 * the visitor reaches the Works or Profile scene, a toast slides
 * in once for that section and leaves on its own. Toasts never repeat
 * within the page view, never take pointer input, and under
 * reduced-motion they simply appear without animation
 * (see reduced-motion.css). (案P: the Deploy target retired with
 * the hero terminal, and About's successor on the home page is
 * the PROFILE character section.)
 */
const TARGETS = [
  { id: 'works', label: 'WORKS', title: '活動・実績' },
  { id: 'profile', label: 'PROFILE', title: 'プロフィール' },
] as const

type Toast = { key: string; label: string; title: string }

const SHOW_MS = 4400
const GAP_MS = 350

export function AchievementToasts() {
  const [current, setCurrent] = useState<Toast | null>(null)
  const seenRef = useRef<Set<string>>(new Set())
  const queueRef = useRef<Toast[]>([])
  const busyRef = useRef(false)
  const timersRef = useRef<number[]>([])

  useEffect(() => {
    const timers = timersRef.current
    const later = (fn: () => void, ms: number) => {
      timers.push(window.setTimeout(fn, ms))
    }
    const pump = () => {
      if (busyRef.current) return
      const next = queueRef.current.shift()
      if (!next) return
      busyRef.current = true
      setCurrent(next)
      later(() => {
        setCurrent(null)
        busyRef.current = false
        later(pump, GAP_MS)
      }, SHOW_MS)
    }
    const enqueue = (target: (typeof TARGETS)[number]) => {
      if (seenRef.current.has(target.id)) return
      seenRef.current.add(target.id)
      queueRef.current.push({ key: target.id, label: target.label, title: target.title })
      // The unlock is also announced in place: on the one-column
      // layout the fixed toast steps aside (see home-redesign.css)
      // and the work's own achievement mark — WorkAchievementMark,
      // rendered beside the work's label — lights instead. The
      // recording (this seen set) and the spoken announcement
      // (the mark's role="status") are the same event.
      window.dispatchEvent(new CustomEvent('ivmz:achievement', { detail: { id: target.id } }))
      pump()
    }
    const observers: IntersectionObserver[] = []
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const target = TARGETS.find((item) => item.id === entry.target.id)
          if (target) {
            enqueue(target)
            sectionObserver.unobserve(entry.target)
          }
        }
      },
      // Tall pinned sections can never show a large share of
      // themselves at once: the Works section is 420vh tall, so its
      // visible share peaks at ~24% and never reached the old 0.25
      // threshold. Keep the threshold low enough for every target to
      // actually fire (Issue #229).
      { threshold: 0.05 },
    )
    observers.push(sectionObserver)
    // The Works toast is the exception: the section's heading
    // enters long before the work itself can be read, and a toast
    // fired then celebrates an arrival that has not happened yet.
    // When the featured work's article exists, it owns the Works
    // toast and fires only once a real share of the work is on
    // screen; the section observer keeps the other targets (and
    // remains the fallback where no article is rendered).
    const worksArticle = document.querySelector('#works .of-work-banner')
    for (const target of TARGETS) {
      const element = document.getElementById(target.id)
      if (!element) continue
      if (target.id === 'works' && worksArticle) continue
      sectionObserver.observe(element)
    }
    if (worksArticle) {
      const worksObserver = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            const target = TARGETS.find((item) => item.id === 'works')
            if (target) enqueue(target)
            worksObserver.disconnect()
          }
        },
        // Half the article in view: by then the reveal strips have
        // opened far enough that the work can actually be read —
        // the toast celebrates the arrival, not the approach.
        { threshold: 0.5 },
      )
      observers.push(worksObserver)
      worksObserver.observe(worksArticle)
    }
    return () => {
      observers.forEach((observer) => observer.disconnect())
      timers.forEach((id) => window.clearTimeout(id))
    }
  }, [])

  if (!current) return null

  return (
    <div className="achievement-toast" role="status" data-toast-id={current.key} key={current.key}>
      <span className="achievement-toast-badge" aria-hidden="true">
        ✦
      </span>
      <span className="achievement-toast-copy">
        <b>ACHIEVEMENT UNLOCKED</b>
        <span>
          {current.label} — {current.title}
        </span>
      </span>
    </div>
  )
}

/**
 * The Works achievement, announced in place (round 29).
 *
 * On the one-column Works layout the fixed toast's corner is
 * exactly where the article's tail — the 詳しく見る link — comes
 * to rest, and at tablet size the two overlapped outright. So on
 * that layout the toast steps aside and this mark lights instead:
 * a small slot reserved beside the work's label from the start
 * (the layout never shifts), which fills with the achievement for
 * the toast's own duration when AchievementToasts records the
 * Works unlock. It carries role="status", so the announcement is
 * spoken exactly as the toast's would be; on wide layouts CSS
 * hides the mark and the fixed toast speaks.
 */
export function WorkAchievementMark() {
  const [lit, setLit] = useState(false)

  useEffect(() => {
    let timer = 0
    const onUnlock = (event: Event) => {
      if ((event as CustomEvent<{ id?: string }>).detail?.id !== 'works') return
      setLit(true)
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setLit(false), SHOW_MS)
    }
    window.addEventListener('ivmz:achievement', onUnlock)
    return () => {
      window.removeEventListener('ivmz:achievement', onUnlock)
      window.clearTimeout(timer)
    }
  }, [])

  return (
    <span className={`rd-work-achieve${lit ? ' is-lit' : ''}`} role="status">
      {lit ? (
        <span className="rd-work-achieve-in">
          <span className="rd-work-achieve-badge" aria-hidden="true">
            ✦
          </span>
          ACHIEVEMENT — WORKS
        </span>
      ) : null}
    </span>
  )
}
