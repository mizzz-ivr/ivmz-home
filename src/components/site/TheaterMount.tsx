'use client'

import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'

import type { TheaterOrigin } from './ShelfTheater'

/**
 * The theater's mount and its shelf-side launcher (round 31 / v7).
 *
 * The theater itself is a lazy chunk: the home page's first load
 * carries only this mount and the two small openers, and the stage
 * is fetched the first time someone actually opens it — opening
 * never waits on the network beyond that one small chunk, and the
 * opener's own squash answers the press instantly regardless.
 *
 * Openers (the hero period, the shelf's 「劇場で見る」) dispatch
 * `ivmz:theater-open` with the index to start from, the point the
 * circular mask should grow from, and the element to return focus
 * to. While the theater is open this mount locks the page scroll,
 * holds one history entry (so the browser's back closes the
 * theater instead of leaving the page), briefly turns the glass
 * ring to face the visitor for the opening beat, and on close
 * hands the final selection back to the shelf list
 * (`ivmz:shelf-select`), restores the scroll position and returns
 * focus to the opener.
 */

const ShelfTheater = lazy(() => import('./ShelfTheater'))

type OpenRequest = {
  index: number
  origin: TheaterOrigin
  opener: HTMLElement | null
}

export function TheaterLaunchButton() {
  const [index, setIndex] = useState(0)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const onSelection = (event: Event) => {
      const next = (event as CustomEvent<{ index?: number }>).detail?.index
      if (typeof next === 'number') setIndex(next)
    }
    window.addEventListener('ivmz:shelf-selection', onSelection)
    return () => window.removeEventListener('ivmz:shelf-selection', onSelection)
  }, [])

  const open = () => {
    const button = buttonRef.current
    if (!button) return
    const rect = button.getBoundingClientRect()
    window.dispatchEvent(
      new CustomEvent('ivmz:theater-open', {
        detail: {
          index,
          origin: { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 },
          opener: button,
        },
      }),
    )
  }

  return (
    <button type="button" className="rd-theater-launch" onClick={open} ref={buttonRef}>
      劇場で見る <span aria-hidden="true">。</span>
    </button>
  )
}

export function ShelfTheaterMount() {
  const [request, setRequest] = useState<OpenRequest | null>(null)
  const requestRef = useRef<OpenRequest | null>(null)
  useEffect(() => {
    requestRef.current = request
  }, [request])
  const lastIndexRef = useRef(0)
  const savedScrollRef = useRef(0)
  const fromPopRef = useRef(false)

  const teardown = useCallback((finalIndex: number) => {
    const current = requestRef.current
    if (!current) return
    setRequest(null)
    document.documentElement.classList.remove('th-lock')
    document.body.classList.remove('th-ring-front')
    window.scrollTo(0, savedScrollRef.current)
    window.dispatchEvent(new CustomEvent('ivmz:shelf-select', { detail: { index: finalIndex } }))
    current.opener?.focus({ preventScroll: true })
  }, [])

  const teardownRef = useRef(teardown)
  useEffect(() => {
    teardownRef.current = teardown
  }, [teardown])

  useEffect(() => {
    const onOpen = (event: Event) => {
      if (requestRef.current) return
      const detail = (event as CustomEvent<Partial<OpenRequest>>).detail ?? {}
      savedScrollRef.current = window.scrollY
      fromPopRef.current = false
      lastIndexRef.current = typeof detail.index === 'number' ? detail.index : 0
      document.documentElement.classList.add('th-lock')
      document.body.classList.add('th-ring-front')
      window.setTimeout(() => document.body.classList.remove('th-ring-front'), 620)
      window.history.pushState({ ivmzTheater: true }, '')
      setRequest({
        index: lastIndexRef.current,
        origin: detail.origin ?? { x: window.innerWidth / 2, y: window.innerHeight / 2 },
        opener: detail.opener ?? null,
      })
    }
    const onPop = () => {
      if (!requestRef.current) return
      fromPopRef.current = true
      teardownRef.current(lastIndexRef.current)
    }
    window.addEventListener('ivmz:theater-open', onOpen)
    window.addEventListener('popstate', onPop)
    return () => {
      window.removeEventListener('ivmz:theater-open', onOpen)
      window.removeEventListener('popstate', onPop)
    }
  }, [])

  const handleClose = useCallback(
    (finalIndex: number) => {
      lastIndexRef.current = finalIndex
      const fromPop = fromPopRef.current
      teardown(finalIndex)
      // Keep the address bar honest: if we pushed an entry for the
      // theater and the close did not come from the back button,
      // step back over it (the popstate handler sees no open
      // theater by then and stays out of the way).
      if (!fromPop && window.history.state?.ivmzTheater) {
        window.history.back()
      }
    },
    [teardown],
  )

  if (!request) return null
  return (
    <Suspense fallback={null}>
      <ShelfTheater
        initialIndex={request.index}
        origin={request.origin}
        onClose={handleClose}
        onIndexChange={(next) => {
          lastIndexRef.current = next
        }}
      />
    </Suspense>
  )
}
