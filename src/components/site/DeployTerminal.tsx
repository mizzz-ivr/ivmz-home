'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { commandNotFoundQuips, shelfCategories, shelfGames } from '@/lib/home-shelf-content'
import { drawGacha, drawOmikuji } from '@/lib/play-draw'

/**
 * Interactive terminal — the face of the site (terminal-first redesign,
 * Issue #238). Visitors type commands (help / whoami / works / gacha ...)
 * and get answers built only from the site's own published content.
 * Everything runs in the browser — input is never sent anywhere.
 *
 * On mount the terminal boots with a short greeting and a few key
 * commands (the full list stays behind `help`). Public commands
 * are listed in help and offered for Tab completion; hidden commands
 * (sudo su / neko / konami / ls / kirara ...) are deliberately excluded
 * from both. Commands that have a matching section scroll to it.
 */
export type DeployTerminalWork = { title: string }

type Line = { id: number; kind: 'command' | 'output'; text: string }

const MAX_LINES = 120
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
  '  status   プレイヤーカード',
  '  works    公開中の制作物',
  '  stack    技術スタック',
  '  hobby    趣味・好きなもの棚',
  '  game     hobby と同じ',
  '  oshi     推しについて',
  '  music    好きな音楽',
  '  anime    アニメ・マンガ',
  '  gear     PC・ガジェット',
  '  shelf    好きなもの棚へ',
  '  gacha    今日の推し引き',
  '  omikuji  一言おみくじ',
  '  about    プロフィール概要',
  '  contact  お問い合わせ先',
  '  deploy   デプロイについて',
  '  date     現在時刻（JST）',
  '  clear    画面をクリア',
  'ヒント: ↑↓ で履歴、Tab で補完。下のチップからも実行できます。',
  '……あと、help に載ってない隠しコマンドもあるらしい…？',
]

/** Boot output: a few key commands only, so the first view stays short.
 * The full list is one `help` away (HELP_LINES above). */
const BOOT_LINES = [
  'まずはこちらから:',
  '  whoami   自己紹介',
  '  works    公開中の制作物',
  '  hobby    趣味・好きなもの棚',
  '  gacha    今日の推し引き',
]

/** Public commands: the only names Tab completion may suggest. */
const PUBLIC_COMMANDS = [
  'help',
  'whoami',
  'status',
  'works',
  'stack',
  'hobby',
  'game',
  'oshi',
  'music',
  'anime',
  'gear',
  'shelf',
  'gacha',
  'omikuji',
  'about',
  'contact',
  'deploy',
  'date',
  'clear',
] as const

const CHIP_COMMANDS = ['whoami', 'works', 'hobby', 'gacha'] as const

/** Commands whose answer lives in a page section: scroll there after answering. */
const SCROLL_TARGETS: Record<string, string> = {
  status: 'player-card',
  works: 'works',
  stack: 'what-i-do',
  hobby: 'shelf',
  game: 'shelf',
  music: 'shelf',
  anime: 'shelf',
  gear: 'shelf',
  shelf: 'shelf',
  about: 'about',
  contact: 'contact',
}

const KONAMI_SEQUENCE = [
  'arrowup',
  'arrowup',
  'arrowdown',
  'arrowdown',
  'arrowleft',
  'arrowright',
  'arrowleft',
  'arrowright',
  'b',
  'a',
] as const

const KONAMI_LINES = [
  '↑↑↓↓←→←→ B A',
  '隠しコマンド、見つけた。30機…ではなく、推しパワーが少し上がった気がします。効果: 気分が上がる。',
]

const SUDO_SU_LINES = [
  'root には、なれませんでした。このターミナルは LOCAL ONLY。権限昇格の代わりに、推しへの愛が少し昇格しました。',
]

function pick<T>(pool: readonly T[]): T {
  return pool[Math.floor(Math.random() * pool.length)]
}

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function scrollToSection(id: string) {
  const element = document.getElementById(id)
  if (!element) return
  element.scrollIntoView({
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    block: 'start',
  })
}

/**
 * Button that runs a terminal command from elsewhere on the page (the
 * shelf's play corner). The terminal listens for the event, executes the
 * command and scrolls itself into view.
 */
export function TerminalCommandButton({
  command,
  children,
}: {
  command: string
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      className="terminal-run-button"
      onClick={() => {
        window.dispatchEvent(new CustomEvent('ivmz:terminal-run', { detail: { command } }))
      }}
    >
      {children}
    </button>
  )
}

/**
 * The hero's Selected Works link (round 20). It keeps its plain
 * document navigation to /works — existing links and the shell's
 * MPA behaviour are unchanged — but a plain click also asks the
 * terminal to run its blue beam, so every route into Works starts
 * with the same streak of light. Modified clicks (new tab, etc.)
 * skip the beam: the browser is leaving this page anyway.
 */
export function SelectedWorksLink() {
  return (
    <a
      className="rd-button rd-button-primary"
      href="/works"
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        window.dispatchEvent(new CustomEvent('ivmz:terminal-beam'))
      }}
    >
      Selected Works <span aria-hidden="true">↗</span>
    </a>
  )
}

export function DeployTerminal({
  works,
  stack,
}: {
  works: readonly DeployTerminalWork[]
  stack: readonly string[]
}) {
  const [lines, setLines] = useState<Line[]>([
    {
      id: 0,
      kind: 'output',
      text: 'ivmz deploy terminal — このページの情報をコマンドで引き出せます。',
    },
    {
      id: 1,
      kind: 'output',
      text: 'help と入力すると、使えるコマンドの一覧が返ります。',
    },
  ])
  const [value, setValue] = useState('')
  const bodyRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const nextIdRef = useRef(2)
  const historyRef = useRef<string[]>([])
  const historyIndexRef = useRef(-1)
  const bootedRef = useRef(false)
  const konamiIndexRef = useRef(0)

  const appendLines = useCallback((command: string | null, outputs: readonly string[]) => {
    setLines((previous) => {
      const next: Line[] = [...previous]
      if (command !== null) {
        next.push({
          id: nextIdRef.current++,
          kind: 'command',
          text: command,
        })
      }
      for (const text of outputs) {
        next.push({ id: nextIdRef.current++, kind: 'output', text })
      }
      return next.slice(-MAX_LINES)
    })
  }, [])

  useEffect(() => {
    const body = bodyRef.current
    if (body) body.scrollTop = body.scrollHeight
  }, [lines])

  /** Returns the output lines for a command, or null for `clear`. */
  const answer = useCallback(
    (raw: string): string[] | null => {
      const command = raw.trim().toLowerCase()
      const [head] = command.split(/\s+/)

      // Hidden commands first: they must never appear in help or completion.
      if (command === 'sudo su' || command === 'sudo su -' || command === 'sudo -i') {
        return SUDO_SU_LINES
      }
      if (command === 'su' || command === 'su -') return SUDO_SU_LINES
      if (head === 'sudo') {
        return ['権限は不要です…ちなみに「sudo su」と打つと…？']
      }
      if (head === 'neko' || head === 'cat') {
        return [
          'にゃーん。綺良々は猫又で、猫耳フードがトレードマーク。今日も配達、がんばってます。',
        ]
      }
      if (head === 'konami') return KONAMI_LINES
      if (head === 'hello' || head === 'hi') {
        return ['こんにちは。help と打つと、このサイトの歩き方が返ってきます。']
      }
      if (head === 'exit' || head === 'quit') {
        return ['閉じられません。サイトの顔なので。掃除なら clear で。']
      }
      if (head === 'vim') {
        return ['vim は開けません。閉じ方で揉める前に、ね。']
      }
      if (head === 'rm') {
        return ['待って。消すのはデータじゃなくて、今日の疲れだけにしよう。']
      }
      if (head === 'ls') {
        return ['about.txt  works/  stack.json  hobby/  contact.form']
      }
      if (head === 'kirara') {
        return ['綺良々 ✦ 推しです（原神）。whoami にも出てきます。']
      }

      switch (head) {
        case '':
          return []
        case 'help':
          return HELP_LINES
        case 'whoami':
          return [
            'いゔる。 a.k.a. mizzz（ずーみー）',
            'Product-minded Full Stack Developer / Creator',
            '推し：綺良々 ✦ 原神',
          ]
        case 'status':
          return [
            'LEVEL 30 — いゔる。',
            'CLASS: Full Stack Developer',
            'GUILD: ivRooom — コミュニティ運営',
            '推し：綺良々 ✦ 原神',
            'プレイ中：原神 / 崩壊：スターレイル / ゼンレスゾーンゼロ / VALORANT / Minecraft',
            'STYLE: BUILD · POLISH · OPERATE',
            '看板は「技術で作って、データで攻略する。」',
          ]
        case 'works':
          return [
            ...works.map((work, index) => `${String(index + 1).padStart(2, '0')}  ${work.title}`),
            'ほかの制作物は、育て中。',
          ]
        case 'stack':
          return [stack.join(' / ')]
        case 'hobby':
        case 'game':
          return [
            '好きなもの棚 — ゲーム棚:',
            ...shelfGames.map((game) => `  ${game.title} — ${game.note}`),
            '棚の全体は、この下の「好きなもの棚」に。',
          ]
        case 'oshi':
          return [
            '綺良々 ✦ 推しです（原神）。',
            '猫又で、猫耳フードがトレードマーク。探索PTにも入れるくらいには本気。',
            '遊びも攻略も、データ派です。',
          ]
        case 'music':
          return ['好きな音楽 — 棚のカテゴリのひとつです。中身の詳しいラインナップは、また今度。']
        case 'anime':
          return [
            'アニメ・マンガ — 棚のカテゴリのひとつです。中身の詳しいラインナップは、また今度。',
          ]
        case 'gear':
          return [
            'PC・ガジェット — 棚のカテゴリのひとつです。中身の詳しいラインナップは、また今度。',
          ]
        case 'shelf':
          return [
            '好きなもの棚:',
            '  ゲーム棚 — 原神 / 崩壊：スターレイル / ゼンレスゾーンゼロ / VALORANT / Minecraft / コミュニティ運営と発信',
            `  カテゴリ棚 — ${shelfCategories.map((category) => category.title).join(' / ')}`,
            '  遊びコーナー — gacha / omikuji / oshi',
          ]
        case 'gacha':
          // The draw itself is shared with the shelf play corner
          // and the theater (lib/play-draw): one accepted action,
          // one draw, the same result string everywhere.
          return [drawGacha().text, 'もう一度引きたければ、もう一度 gacha。']
        case 'omikuji':
          return [drawOmikuji().text]
        case 'about':
          return [
            '実装することが好きです。設計を理解したうえで手を動かし、小さく公開して、反応と運用から磨き続けます。',
            '詳しくは /about に。',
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
          return [`command not found: ${raw.trim()}`, pick(commandNotFoundQuips)]
      }
    },
    [stack, works],
  )

  /** The works journey's first beat (round 20): a blue beam runs
   * along the terminal's bottom edge from the input side. HomeMotion
   * hears the matching `ivmz:works-journey` event and grows the same
   * line under ivRooom when the Works section arrives. The class is
   * restarted cleanly, so repeated runs never stack animations. */
  const triggerBeam = useCallback(() => {
    const root = rootRef.current
    if (!root || prefersReducedMotion()) return
    root.classList.remove('is-beaming')
    void root.offsetWidth
    root.classList.add('is-beaming')
    window.setTimeout(() => root.classList.remove('is-beaming'), 700)
  }, [])

  const runCommand = useCallback(
    (raw: string, options?: { scrollDelay?: number }) => {
      // Every confirmed command earns one short reflection on the
      // glass ring's rim (HomeMotion listens). Typing itself stays
      // quiet — only the execution is answered.
      window.dispatchEvent(new CustomEvent('ivmz:terminal-exec'))
      const result = answer(raw)
      if (result === null) {
        setLines([])
        return
      }
      appendLines(raw, result)
      // Brief glow pulse on execution — the window lights up as it
      // answers (round 13). Skipped under reduced motion.
      const root = rootRef.current
      if (root && !prefersReducedMotion()) {
        root.classList.remove('is-flash')
        void root.offsetWidth
        root.classList.add('is-flash')
        window.setTimeout(() => root.classList.remove('is-flash'), 480)
      }
      const head = raw.trim().toLowerCase().split(/\s+/)[0]
      if (head === 'works') {
        // Enter, the TRY chips and the play-corner buttons all land
        // here, so the beam + journey start is shared by every
        // entry point. The scroll below uses the existing timing;
        // HomeMotion turns the arrival into the ivRooom underline.
        triggerBeam()
        window.dispatchEvent(new CustomEvent('ivmz:works-journey'))
      }
      const target = SCROLL_TARGETS[head]
      if (target) {
        window.setTimeout(() => scrollToSection(target), options?.scrollDelay ?? 450)
      }
    },
    [answer, appendLines, triggerBeam],
  )

  // The hero's Selected Works link asks for the beam on its own
  // (it navigates to /works, so there is no command run to ride on).
  useEffect(() => {
    const onBeam = () => triggerBeam()
    window.addEventListener('ivmz:terminal-beam', onBeam)
    return () => window.removeEventListener('ivmz:terminal-beam', onBeam)
  }, [triggerBeam])

  // Boot: after the greeting lines, show only a few key commands so the
  // first view stays short. The full list stays behind `help`. Reduced
  // motion skips the delay and shows the boot output immediately.
  useEffect(() => {
    if (bootedRef.current) return
    bootedRef.current = true
    if (prefersReducedMotion()) {
      appendLines(null, BOOT_LINES)
      return
    }
    const outputTimer = window.setTimeout(() => appendLines(null, BOOT_LINES), 420)
    return () => {
      window.clearTimeout(outputTimer)
    }
  }, [appendLines])

  // Play-corner buttons elsewhere on the page run commands here.
  useEffect(() => {
    const onRun = (event: Event) => {
      const command = (event as CustomEvent<{ command?: string }>).detail?.command
      if (!command) return
      rootRef.current?.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'center',
      })
      window.setTimeout(() => runCommand(command), prefersReducedMotion() ? 0 : 350)
    }
    window.addEventListener('ivmz:terminal-run', onRun)
    return () => window.removeEventListener('ivmz:terminal-run', onRun)
  }, [runCommand])

  // The real Konami code, typed anywhere outside another text field.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (
        target &&
        target !== inputRef.current &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        konamiIndexRef.current = 0
        return
      }
      const key = event.key.toLowerCase()
      const expected = KONAMI_SEQUENCE[konamiIndexRef.current]
      konamiIndexRef.current =
        key === expected ? konamiIndexRef.current + 1 : key === 'arrowup' ? 1 : 0
      if (konamiIndexRef.current === KONAMI_SEQUENCE.length) {
        konamiIndexRef.current = 0
        rootRef.current?.scrollIntoView({
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          block: 'center',
        })
        window.setTimeout(
          () => appendLines('konami', KONAMI_LINES),
          prefersReducedMotion() ? 0 : 350,
        )
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [appendLines])

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    const raw = value
    setValue('')
    if (raw.trim()) {
      historyRef.current = [raw, ...historyRef.current].slice(0, MAX_HISTORY)
    }
    historyIndexRef.current = -1
    runCommand(raw)
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Tab') {
      const current = value.trim().toLowerCase()
      if (!current || current.includes(' ')) return
      const matches = PUBLIC_COMMANDS.filter((name) => name.startsWith(current))
      if (matches.length === 0) return
      event.preventDefault()
      if (matches.length === 1) {
        setValue(matches[0])
        return
      }
      const prefix = matches.reduce<string>((common, name) => {
        let next = common
        while (!name.startsWith(next)) next = next.slice(0, -1)
        return next
      }, matches[0])
      if (prefix.length > current.length) setValue(prefix)
      appendLines(
        value,
        matches.map((name) => `  ${name}`),
      )
      return
    }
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
    <div className="deploy-terminal" ref={rootRef}>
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
      <div className="deploy-terminal-body" onClick={() => inputRef.current?.focus()}>
        <div className="terminal-main" ref={bodyRef}>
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
        {/* Decorative status readout: the body's right side carries
            only the terminal's own state (mode, input) and the
            featured work's name. Round 20 removed the STACK / OSHI
            rows — they repeated the player strip and the status
            command, and the page shows each fact once now. CSS hides
            it on small screens; it never takes clicks from the input. */}
        <aside className="terminal-status" aria-hidden="true">
          <span className="terminal-status-head">{'// STATUS'}</span>
          <span className="terminal-status-row">
            <span className="terminal-status-key">MODE</span> LOCAL ONLY
          </span>
          <span className="terminal-status-row">
            <span className="terminal-status-key">INPUT</span> READY
          </span>
          {works[0] ? (
            <span className="terminal-status-row">
              <span className="terminal-status-key">WORKS</span> {works[0].title}
            </span>
          ) : null}
        </aside>
      </div>
      <div className="terminal-chips" aria-label="コマンドチップ">
        <span aria-hidden="true">TRY:</span>
        {CHIP_COMMANDS.map((command) => (
          <button
            key={command}
            type="button"
            onClick={() => runCommand(command, { scrollDelay: 350 })}
          >
            $ {command}
          </button>
        ))}
      </div>
      {/* The works beam (round 20): a blue line that runs along the
          window's bottom edge whenever `works` is executed. Purely
          decorative; CSS animates it, reduced motion keeps it off. */}
      <span className="terminal-beam" aria-hidden="true" />
    </div>
  )
}
