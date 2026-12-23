'use client'

import { useEffect } from 'react'

/**
 * Scroll reveal for the official-site home (案P, Issue #238):
 * elements carrying [data-reveal] inside .of-page start slightly
 * lowered and settle as they arrive (IntersectionObserver,
 * threshold 0.12, with the mock's generous root margin so the
 * motion is already done by the time a section is read). A 3.5s
 * safety timer reveals everything regardless, and under reduced
 * motion — or without an observer — everything is revealed at
 * once: content is never gated on animation. The server render
 * carries no hidden state; the lowered start is applied by this
 * component only once it has mounted and confirmed motion is
 * allowed, so no-JS visitors see the finished page.
 */
export function OfficialMotion() {
  useEffect(() => {
    const page = document.querySelector('.of-page')
    if (!page) return
    const targets = Array.from(page.querySelectorAll<HTMLElement>('[data-reveal]'))
    if (targets.length === 0) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-revealed'))
      return
    }
    targets.forEach((el) => el.classList.add('of-reveal-armed'))
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px 900px 0px' },
    )
    targets.forEach((el) => observer.observe(el))
    const safety = window.setTimeout(() => {
      targets.forEach((el) => el.classList.add('is-revealed'))
    }, 3500)
    return () => {
      observer.disconnect()
      window.clearTimeout(safety)
    }
  }, [])
  return null
}
