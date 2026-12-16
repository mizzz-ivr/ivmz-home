'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Interactive terminal for the Deploy scene (Issue #217). A separate
 * component from the auto-playing HeroTerminal: visitors type commands
 * (help / whoami / works / stack / deploy / clear ...) and get answers
 * built only from the site's own published content. Everything runs in
 * the browser — input is never sent anywhere.
 */
export type DeployTerminalWork = { title: string }
export type DeployTerminalStep = { step: string; title: string }

type Line = { id: number; kind: 'command' | 'output'; text: string }

const MAX_LINES = 80
const MAX_HISTORY = 30

const clockFormat = new Intl.DateTimeFormat('ja-JP', {
  timeZone: 'Asia/Tokyo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  weekday: 'short',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
})

const HELP_LINES = [
  '使えるコマンド:',
  '  help     この一覧を表示',
  '  whoami   自己紹介',
  '  works    公開中の制作物',
  '  stack    技術スタック',
  '  process  作り方の5ステップ',
  '  about    プロフィール概要',
  '  contact  お問い合わせ先',
  '  deploy   デプロイについて',
  '  date     現在時刻（JST）',
  '  clear    画面をクリア',
]

export function DeployTerminal({
  works,
  stack,
  steps,
}: {
  works: readonly DeployTerminalWork[]
  stack: readonly string[]
  steps: readonly DeployTerminalStep[]
}) {
  const [lines, setLines] = useState<Line[]>([
    {
      id: 0,
      kind: 'output',
      text: 'ivmz deploy terminal — このページの情報をコマンドで引き出せます。',
    },
    { id: 1, kind: 'output', text: 'help と入力すると、使えるコマンドの一覧が返ります。' },
  ])
  const [value, setValue] = useState('')
  const bodyRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const nextIdRef = useRef(2)
  const historyRef = useRef<string[]>([])
  const historyIndexRef = useRef(-1)

  useEffect(() => {
    const body = bodyRef.current
    if (body) body.scrollTop = body.scrollHeight
  }, [lines])

  /** Returns the output lines for a command, or null for `clear`. */
  const answer = (raw: string): string[] | null => {
    const command = raw.trim().toLowerCase()
    switch (command) {
      case '':
        return []
      case 'help':
        return HELP_LINES
      case 'whoami':
        return [
          'いゔる。 a.k.a. mizzz（ずーみー）',
          'Product-minded Full Stack Developer / Creator',
        ]
      case 'works':
        return works.map((work, index) => `${String(index + 1).padStart(2, '0')}  ${work.title}`)
      case 'stack':
        return [stack.join(' / ')]
      case 'process':
        return steps.map(
          (item, index) => `${String(index + 1).padStart(2, '0')}  ${item.step} — ${item.title}`,
        )
      case 'about':
        return [
          '実装することが好きです。設計を理解したうえで手を動かし、小さく公開して、反応と運用から磨き続けます。',
        ]
      case 'contact':
        return [
          'お問い合わせは /contact のフォームからどうぞ。',
          '開発相談・お仕事・コラボ・取材／登壇のご相談を受け付けています。',
        ]
      case 'deploy':
        return [
          'このターミナルからはデプロイできません。公開は小さく出して、安全に運用するのが方針です。',
          'BUILD SMALL · POLISH FAST · OPERATE SAFELY',
        ]
      case 'date':
        return [`${clockFormat.format(new Date())} JST`]
      case 'clear':
        return null
      default:
        return [
          `command not found: ${raw.trim()}`,
          'help と入力すると、使えるコマンドの一覧が返ります。',
        ]
    }
  }

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    const raw = value
    setValue('')
    if (raw.trim()) {
      historyRef.current = [raw, ...historyRef.current].slice(0, MAX_HISTORY)
    }
    historyIndexRef.current = -1
    const result = answer(raw)
    if (result === null) {
      setLines([])
      return
    }
    setLines((previous) => {
      const next: Line[] = [
        ...previous,
        { id: nextIdRef.current++, kind: 'command', text: raw },
        ...result.map((text) => ({ id: nextIdRef.current++, kind: 'output' as const, text })),
      ]
      return next.slice(-MAX_LINES)
    })
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
    const history = historyRef.current
    if (history.length === 0) return
    event.preventDefault()
    const delta = event.key === 'ArrowUp' ? 1 : -1
    const nextIndex = Math.min(history.length - 1, Math.max(-1, historyIndexRef.current + delta))
    historyIndexRef.current = nextIndex
    setValue(nextIndex >= 0 ? history[nextIndex] : '')
  }

  return (
    <div className="deploy-terminal">
      <div className="terminal-bar" aria-hidden="true">
        <span className="terminal-dots">
          <i />
          <i />
          <i />
        </span>
        <span className="terminal-title">ivmz — deploy terminal</span>
        <span className="terminal-live">
          <i />
          LOCAL ONLY
        </span>
      </div>
      <div className="deploy-terminal-body" ref={bodyRef} onClick={() => inputRef.current?.focus()}>
        <div role="log" aria-label="ターミナルの出力">
          {lines.map((line) =>
            line.kind === 'command' ? (
              <p className="terminal-line" key={line.id}>
                <span className="terminal-prompt">$</span> {line.text}
              </p>
            ) : (
              <p className="terminal-output" key={line.id}>
                {line.text}
              </p>
            ),
          )}
        </div>
        <form className="deploy-terminal-form" onSubmit={submit}>
          <span className="terminal-prompt" aria-hidden="true">
            $
          </span>
          <input
            ref={inputRef}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            onKeyDown={onKeyDown}
            aria-label="コマンドを入力"
            placeholder="コマンドを入力"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
          />
        </form>
      </div>
    </div>
  )
}
