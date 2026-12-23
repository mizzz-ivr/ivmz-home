'use client'

import { useEffect, useRef, useState } from 'react'

import { officialGreeting } from '@/lib/official-content'

/**
 * The PROFILE card's greeting (案P, Issue #238): pressing
 * 「挨拶メッセージを表示」 types the greeting into the speech
 * bubble one character at a time (34ms per character in the
 * mock), with a small cursor that clears shortly after the last
 * character. Under reduced motion the full text appears at
 * once. The bubble carries the placeholder line until the first
 * press, and pressing again replays the typing.
 */
export function Greeting() {
  const [text, setText] = useState('ボタンを押すと、挨拶がここに表示されます。')
  const [typing, setTyping] = useState(false)
  const timersRef = useRef<number[]>([])

  useEffect(
    () => () => {
      timersRef.current.forEach((timer) => window.clearTimeout(timer))
      timersRef.current = []
    },
    [],
  )

  const play = () => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer))
    timersRef.current = []
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      setText(officialGreeting)
      setTyping(false)
      return
    }
    setTyping(true)
    setText('')
    Array.from(officialGreeting).forEach((_, index) => {
      timersRef.current.push(
        window.setTimeout(
          () => {
            setText(officialGreeting.slice(0, index + 1))
            if (index === officialGreeting.length - 1) {
              timersRef.current.push(window.setTimeout(() => setTyping(false), 1600))
            }
          },
          34 * (index + 1),
        ),
      )
    })
  }

  return (
    <div className="of-greeting">
      <button type="button" className="of-greeting-button" onClick={play}>
        挨拶メッセージを表示
      </button>
      <p className="of-greeting-bubble" aria-live="polite">
        {text}
        {typing ? (
          <span className="of-greeting-cursor" aria-hidden="true">
            ▍
          </span>
        ) : null}
      </p>
    </div>
  )
}
