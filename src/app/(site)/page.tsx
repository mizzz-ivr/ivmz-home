import Image from 'next/image'
import { SectionIndex, ToolboxMarquee } from '@/components/site/SiteEnhancements'
import { StructuredData } from '@/components/seo/StructuredData'
import { ChatOpenButton, FaqChat } from '@/components/site/FaqChat'
import { HeroPointerSignal } from '@/components/site/SiteExperience'
import { DeployTerminal, TerminalCommandButton } from '@/components/site/DeployTerminal'
import { AchievementToasts } from '@/components/site/AchievementToasts'
import { SceneFX } from '@/components/site/SceneFX'
import { ActivityTicker } from '@/components/site/ActivityTicker'
import { faqEntries } from '@/lib/faq-content'
import { createFaqStructuredData } from '@/lib/structured-data'
import { getHomeViewModel } from '@/lib/home-content'
import { site } from '@/lib/site'
import { workAreas } from '@/lib/work-areas'
import { shelfCategories, shelfGames } from '@/lib/home-shelf-content'

export const revalidate = 300

const toolbox = [
  'TypeScript',
  'Next.js',
  'React',
  'Node.js',
  'Go',
  'Flask',
  'PostgreSQL',
  'Payload CMS',
  'Docker',
  'GitHub Actions',
  'Netlify',
  'Discord',
  'Realtime AI',
] as const

const heroNameChars = Array.from('いゔる。')

const codeLines = [
  'const build = async () => {',
  '  understand();',
  '  implement();',
  '  shipSmall();',
  '  observe();',
  '  polish();',
  '}',
] as const

const bandWords = ['WEB', 'REALTIME AI', 'DISCORD', 'API', 'DATA', 'OPS', 'OSS'] as const

function CapabilityIcon({ index }: { index: number }) {
  const common = {
    'aria-hidden': true,
    className: 'capability-icon',
    fill: 'none',
    stroke: 'currentColor',
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    strokeWidth: 1.6,
    viewBox: '0 0 32 32',
  }
  if (index === 0) {
    return (
      <svg {...common}>
        <rect x="4" y="6" width="24" height="20" rx="3" />
        <path d="M4 12h24" />
        <circle cx="8.5" cy="9" r="0.6" />
        <circle cx="11.5" cy="9" r="0.6" />
        <path d="M11 20l-3-3 3-3M21 14l3 3-3 3M17 22l-2-10" />
      </svg>
    )
  }
  if (index === 1) {
    return (
      <svg {...common}>
        <path className="wave-a" d="M4 16h3M25 16h3" />
        <path className="wave-b" d="M9 11v10M13 7v18M17 12v8M21 9v14" />
      </svg>
    )
  }
  if (index === 2) {
    return (
      <svg {...common}>
        <ellipse cx="16" cy="8" rx="10" ry="4" />
        <path d="M6 8v8c0 2.2 4.5 4 10 4s10-1.8 10-4V8" />
        <path d="M6 16v8c0 2.2 4.5 4 10 4s10-1.8 10-4v-8" />
      </svg>
    )
  }
  return (
    <svg {...common}>
      <path d="M26 12a10 10 0 0 0-18-3M6 20a10 10 0 0 0 18 3" />
      <path d="M8 4v5h5M24 28v-5h-5" />
    </svg>
  )
}

const contactTopics = ['開発相談', 'お仕事', 'コラボ', '取材・登壇'] as const

type WorkMotif = 'voice' | 'quiz' | 'sentry' | 'community'

const workMotifs: readonly WorkMotif[] = ['voice', 'quiz', 'sentry', 'community']

/** Abstract visual motif for a Works panel (S3, Issue #216). Panels are
 *  typographic/geometric compositions — never fake screenshots. */
function workMotif(title: string, index: number): WorkMotif {
  if (title.includes('RooMate')) return 'voice'
  if (title.includes('Quiz')) return 'quiz'
  if (title.includes('Sentry')) return 'sentry'
  if (title.includes('ivRooom')) return 'community'
  return workMotifs[index % workMotifs.length]
}

function workMotifLabel(motif: WorkMotif): string {
  switch (motif) {
    case 'voice':
      return 'ABSTRACT PANEL — VOICE WAVEFORM'
    case 'quiz':
      return 'ABSTRACT PANEL — QUIZ CHOICES'
    case 'sentry':
      return 'ABSTRACT PANEL — MONITOR CHART'
    case 'community':
      return 'ABSTRACT PANEL — COMMUNITY NETWORK'
  }
}

/** Small gaming accent: which kind of quest each work reads as. */
function questTagFor(title: string, index: number, total: number): string {
  if (title.includes('ivRooom')) return 'GUILD QUEST'
  if (title.includes('RooMate')) return 'MAIN QUEST'
  if (title.includes('Quiz') || title.includes('Sentry')) return 'SIDE QUEST'
  if (index === 0) return 'MAIN QUEST'
  if (index === total - 1) return 'GUILD QUEST'
  return 'SIDE QUEST'
}

function WorkVisual({ motif }: { motif: WorkMotif }) {
  if (motif === 'voice') {
    const bars = [22, 40, 66, 96, 132, 164, 186, 164, 128, 92, 60, 36, 52, 84, 118, 84, 52, 30]
    return (
      <svg viewBox="0 0 360 240" aria-hidden="true" focusable="false">
        <line x1="16" y1="120" x2="344" y2="120" stroke="rgba(247,234,217,0.25)" strokeWidth="1" />
        {bars.map((height, index) => (
          <rect
            key={index}
            x={24 + index * 18}
            y={120 - height / 2}
            width="8"
            height={height}
            rx="4"
            fill={index >= 7 && index <= 9 ? '#d9a441' : '#f7ead9'}
            opacity={index >= 7 && index <= 9 ? 1 : 0.75}
          />
        ))}
      </svg>
    )
  }
  if (motif === 'quiz') {
    const choices = ['A', 'B', 'C', 'D']
    return (
      <svg viewBox="0 0 360 240" aria-hidden="true" focusable="false">
        {choices.map((choice, index) => {
          const y = 22 + index * 52
          const picked = index === 1
          return (
            <g key={choice}>
              <rect
                x="28"
                y={y}
                width="304"
                height="40"
                rx="10"
                fill={picked ? 'rgba(217,164,65,0.16)' : 'none'}
                stroke={picked ? '#d9a441' : 'rgba(247,234,217,0.45)'}
                strokeWidth="1.5"
              />
              <text
                x="50"
                y={y + 26}
                fill={picked ? '#d9a441' : '#f7ead9'}
                fontSize="15"
                fontFamily="monospace"
                fontWeight="700"
              >
                {choice}
              </text>
              <rect
                x="76"
                y={y + 17}
                width={picked ? 150 : 110}
                height="6"
                rx="3"
                fill="rgba(247,234,217,0.4)"
              />
              {picked ? (
                <path
                  d={`M292 ${y + 20} l7 7 l13 -14`}
                  fill="none"
                  stroke="#d9a441"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ) : null}
            </g>
          )
        })}
      </svg>
    )
  }
  if (motif === 'sentry') {
    const points: Array<[number, number]> = [
      [24, 168],
      [74, 138],
      [124, 150],
      [174, 96],
      [224, 112],
      [274, 58],
      [324, 84],
    ]
    return (
      <svg viewBox="0 0 360 240" aria-hidden="true" focusable="false">
        {[40, 90, 140, 190].map((y) => (
          <line
            key={y}
            x1="16"
            y1={y}
            x2="344"
            y2={y}
            stroke="rgba(247,234,217,0.16)"
            strokeWidth="1"
          />
        ))}
        <line
          x1="16"
          y1="78"
          x2="344"
          y2="78"
          stroke="#ff7ac1"
          strokeWidth="1.5"
          strokeDasharray="5 6"
        />
        <polyline
          points={points.map(([x, y]) => `${x},${y}`).join(' ')}
          fill="none"
          stroke="#3fd6e8"
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {points.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="4.5" fill="#3fd6e8" />
        ))}
        <circle cx="274" cy="58" r="10" fill="none" stroke="#3fd6e8" strokeWidth="1.5" />
      </svg>
    )
  }
  const nodes: Array<[number, number]> = [
    [58, 52],
    [302, 48],
    [322, 168],
    [66, 190],
    [180, 26],
    [186, 214],
  ]
  return (
    <svg viewBox="0 0 360 240" aria-hidden="true" focusable="false">
      {nodes.map(([x, y]) => (
        <line
          key={`line-${x}-${y}`}
          x1="180"
          y1="120"
          x2={x}
          y2={y}
          stroke="rgba(247,234,217,0.35)"
          strokeWidth="1.5"
        />
      ))}
      {nodes.map(([x, y]) => (
        <circle
          key={`node-${x}-${y}`}
          cx={x}
          cy={y}
          r="9"
          fill="none"
          stroke="#f7ead9"
          strokeWidth="1.5"
        />
      ))}
      <circle cx="180" cy="120" r="16" fill="none" stroke="#d9a441" strokeWidth="2" />
      <circle cx="180" cy="120" r="5" fill="#d9a441" />
    </svg>
  )
}

export default async function HomePage() {
  const home = await getHomeViewModel()

  // Terminal-first redesign (Issue #238): the top page features ivRooom only.
  // Other works stay published on /works and in the CMS — they are simply not
  // showcased on the landing page while they are still growing.
  const featuredWorks = home.works.filter((work) => work.title.includes('ivRooom'))
  const topWorks = featuredWorks.length > 0 ? featuredWorks : home.works

  // Sections without real content are not shown at all (no empty headings on a fresh site).
  const latestColumns = [
    { key: 'writing', label: 'WRITING', href: '/blog', items: home.writing.slice(0, 3) },
    { key: 'news', label: 'NEWS', href: '/news', items: home.activity.slice(0, 3) },
    { key: 'schedule', label: 'SCHEDULE', href: '/schedule', items: home.schedule.slice(0, 3) },
  ].filter((column) => column.items.length > 0)

  const tickerItems = [
    ...home.writing.slice(0, 3).map((item) => ({ ...item, label: 'WRITING' })),
    ...home.activity.slice(0, 3).map((item) => ({ ...item, label: 'NEWS' })),
    ...home.schedule.slice(0, 3).map((item) => ({ ...item, label: 'SCHEDULE' })),
  ]

  const sectionIndex = [
    { id: 'top', label: 'TOP' },
    { id: 'specimen', label: 'SPECIMEN' },
    { id: 'works', label: 'WORKS' },
    { id: 'what-i-do', label: 'WHAT I DO' },
    { id: 'shelf', label: 'SHELF' },
    { id: 'about', label: 'ABOUT' },
    ...(latestColumns.length > 0 ? [{ id: 'latest', label: 'LATEST' }] : []),
    { id: 'faq', label: 'FAQ' },
    { id: 'contact', label: 'CONTACT' },
  ]

  return (
    <main id="main-content">
      <SceneFX />
      <SectionIndex items={sectionIndex} />
      <section className="hero section-shell scene-hero" id="top" aria-labelledby="hero-title">
        <HeroPointerSignal />
        <div className="hero-grid" aria-hidden="true" />
        <div className="hero-copy">
          <p className="signal-label">PERSONAL WEB / PORTFOLIO PLATFORM</p>
          <h1 id="hero-title">
            <span className="hero-name">
              <span className="sr-only">いゔる。</span>
              <span className="hero-name-chars" aria-hidden="true">
                {heroNameChars.map((char, index) => (
                  <span key={index} style={{ '--i': index } as React.CSSProperties}>
                    {char}
                  </span>
                ))}
              </span>
            </span>
            <span className="hero-alias">
              a.k.a. mizzz（ずーみー）
              <svg className="hero-underline" viewBox="0 0 320 16" aria-hidden="true">
                <path d="M3 10 C48 3 92 14 142 7 S246 5 317 9" />
              </svg>
            </span>
          </h1>
          <p className="hero-role">Product-minded Full Stack Developer / Creator</p>
          <p className="hero-description">
            Web・Realtime AI・Discord・API・DB・運用まで。
            <br className="desktop-break" />
            アイデアを、触れて、使えて、育てられるプロダクトへ。
          </p>
          <div className="hero-actions">
            <a className="action-link action-primary" href="/works">
              Selected Works <span aria-hidden="true">↗</span>
            </a>
            <a className="action-link" href="/contact">
              Contact <span aria-hidden="true">→</span>
            </a>
          </div>
          {home.socials.length > 0 ? (
            <ul className="hero-socials" aria-label="Social links">
              {home.socials.map((social) => (
                <li key={social.label}>
                  <a href={social.href} target="_blank" rel="noreferrer">
                    {social.label} <span>{social.handle}</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
          <div className="hero-status" aria-label="Current focus">
            <span>
              <i aria-hidden="true" /> NOW
            </span>
            <strong>BUILD SMALL · POLISH FAST · OPERATE SAFELY</strong>
          </div>
          <div className="player-card" id="player-card" aria-label="Player status">
            <div className="player-card-head">
              <span>PLAYER</span>
              <strong>LV 30</strong>
            </div>
            <p className="player-card-class">CLASS: Full Stack Developer</p>
            <div className="player-exp" aria-hidden="true">
              <span>EXP</span>
              <span className="player-exp-track">
                <span className="player-exp-fill" />
              </span>
              <span data-exp-pct>0%</span>
            </div>
            <ul className="player-card-rows">
              <li>
                <span>GUILD</span>
                <strong>ivRooom — コミュニティ運営</strong>
              </li>
              <li>
                <span>推し</span>
                <strong>綺良々 ✦ 原神</strong>
              </li>
              <li>
                <span>プレイ中</span>
                <strong>
                  原神 / 崩壊：スターレイル / ゼンレスゾーンゼロ / VALORANT / Minecraft
                </strong>
              </li>
            </ul>
          </div>
        </div>

        <div className="identity-stage" aria-label="mizzz original character identity">
          <div className="depth-plane depth-plane-back" aria-hidden="true">
            WEB / AI / OSS
          </div>
          <div className="avatar-halo" aria-hidden="true" />
          <div className="orbit" aria-hidden="true">
            <span className="orbit-ring" />
            <span className="orbit-sat sat-a">{'</>'}</span>
            <span className="orbit-sat sat-b">✦</span>
            <span className="orbit-sat sat-c">●</span>
          </div>
          <span className="stage-ring-b" aria-hidden="true" />
          <div className="avatar-frame avatar-orb">
            <Image
              src={site.githubAvatarUrl}
              alt="mizzzのGitHubアイコンに使用しているオリジナルキャラクター"
              width={720}
              height={720}
              priority
              sizes="(max-width: 760px) 70vw, 42vw"
            />
          </div>
          <span className="sparkle spark-a" aria-hidden="true">
            ✦
          </span>
          <span className="sparkle spark-b" aria-hidden="true">
            ✧
          </span>
          <span className="sparkle spark-c" aria-hidden="true">
            ✦
          </span>
          <span className="pop-sticker sticker-a" aria-hidden="true">
            ✦ BUILD · SHIP · POLISH
          </span>
          <span className="pop-sticker sticker-b" aria-hidden="true">
            ivmz ★
          </span>
          <span className="floating-note note-a" aria-hidden="true">
            [ creator / engineer ]
          </span>
          <span className="floating-note note-b" aria-hidden="true">
            building...
          </span>
          <span className="floating-note note-c" aria-hidden="true">
            01 / identity
          </span>
          <div className="hud-chip hud-status">
            <span className="hud-label">STATUS</span>
            <strong>BUILD · POLISH · OPERATE</strong>
          </div>
          <div className="hud-chip hud-oshi">
            <span className="hud-label">推し</span>
            <strong>綺良々 ✦ 原神</strong>
          </div>
          <div className="stage-plate" aria-hidden="true">
            <strong>いゔる。</strong>
            <span>mizzz-ivr / ivmz</span>
          </div>
          <div className="hero-code-window" aria-hidden="true">
            <b>workbench.ts</b>
            {codeLines.slice(0, 4).map((line) => (
              <span key={line}>{line}</span>
            ))}
          </div>
          <ul className="hero-stack-chips" aria-hidden="true">
            {toolbox.slice(0, 5).map((tool) => (
              <li key={tool}>{tool}</li>
            ))}
          </ul>
          <svg className="rough-line" viewBox="0 0 180 70" aria-hidden="true">
            <path d="M4 54 C36 10 68 68 96 28 S144 50 176 8" />
          </svg>
        </div>
        <a className="scroll-signal" href="#works">
          SCROLL <span aria-hidden="true">↓</span>
        </a>
      </section>

      <section className="deploy-scene terminal-hero" id="terminal" aria-labelledby="deploy-title">
        <div className="deploy-backdrop" aria-hidden="true">
          DEPLOY
        </div>
        <div className="deploy-inner">
          <header className="deploy-head">
            <p className="spec-label">TERMINAL — INTERACTIVE TERMINAL</p>
            <h2 id="deploy-title">
              コマンドで、<mark className="marker">自己紹介。</mark>
            </h2>
            <p className="deploy-lead">
              このサイトの顔は、小さなターミナルです。help と打つと、使えるコマンドが返ってきます。
            </p>
          </header>
          <DeployTerminal works={topWorks.map((work) => ({ title: work.title }))} stack={toolbox} />
          <p className="deploy-note">
            入力したコマンドは、このページの中だけで処理されます（外部への送信はありません）。
          </p>
        </div>
      </section>

      <ActivityTicker items={tickerItems} />

      <ToolboxMarquee tools={toolbox} />

      <section className="specimen-section" id="specimen" aria-labelledby="specimen-title">
        <div className="specimen-pin">
          <div className="specimen-backdrop" aria-hidden="true">
            SPECIMEN
          </div>
          <header className="specimen-head">
            <p className="spec-label">SPECIMEN // 01 — EXPLODED VIEW</p>
            <h2 id="specimen-title">
              分解すると、
              <br />
              見えてくる。
            </h2>
            <p className="specimen-lead">
              アバター、コード、技術スタック、運用。今の自分を構成する4つのレイヤーを、設計図みたいに広げてみる。
            </p>
            <p className="specimen-progress" aria-hidden="true">
              DISASSEMBLY <span data-specimen-pct>0%</span>
            </p>
          </header>
          <div className="specimen-stage">
            <div className="specimen-layer layer-avatar">
              <span className="specimen-tag">LAYER 01 / AVATAR</span>
              <div className="specimen-card card-avatar">
                <Image
                  src={site.githubAvatarUrl}
                  alt="いゔる。のオリジナルキャラクターアバター"
                  width={480}
                  height={480}
                  sizes="(max-width: 900px) 80vw, 300px"
                />
                <p>
                  <strong>いゔる。</strong>
                  <span>mizzz-ivr / ivmz</span>
                </p>
              </div>
            </div>
            <div className="specimen-layer layer-code">
              <span className="specimen-tag">LAYER 02 / CODE</span>
              <div className="specimen-card card-code" aria-hidden="true">
                <b>workbench.ts</b>
                {codeLines.map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </div>
            </div>
            <div className="specimen-layer layer-stack">
              <span className="specimen-tag">LAYER 03 / STACK</span>
              <div className="specimen-card card-stack">
                <ul aria-label="Tech stack">
                  {toolbox.map((tool) => (
                    <li key={tool}>{tool}</li>
                  ))}
                </ul>
                <p>STACK {toolbox.length}</p>
              </div>
            </div>
            <div className="specimen-layer layer-ops">
              <span className="specimen-tag">LAYER 04 / OPERATE</span>
              <div className="specimen-card card-ops">
                <dl>
                  <div>
                    <dt>STATUS</dt>
                    <dd>BUILD · POLISH · OPERATE</dd>
                  </div>
                  <div>
                    <dt>WORKS</dt>
                    <dd>{topWorks.length} PROJECTS</dd>
                  </div>
                  <div>
                    <dt>FOCUS</dt>
                    <dd>BUILD SMALL · POLISH FAST · OPERATE SAFELY</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="works-scene" id="works" aria-labelledby="works-title">
        <div className="works-pin">
          <header className="works-head">
            <p className="spec-label">WORKS // 02 — SELECTED WORKS</p>
            <h2 id="works-title">
              公開しながら、<mark className="marker">つくる。</mark>
            </h2>
            <p className="works-lead">
              作りかけのものは載せません。今メインで育てているのは、コミュニティ「ivRooom」と、その周辺の仕組みだけ。
            </p>
            <ul className="area-chips" aria-label="Work areas">
              {workAreas.map((area) => (
                <li key={area.id}>
                  <a href={`/works#area-${area.id}`}>
                    <b>{area.index}</b>
                    {area.title}
                  </a>
                </li>
              ))}
            </ul>
            <div className="works-head-meta">
              <p className="works-progress" aria-hidden="true">
                WORK <span data-works-pct>01 / {String(topWorks.length).padStart(2, '0')}</span>
              </p>
              <a className="works-all-link" href="/works">
                Works をすべて見る →
              </a>
            </div>
          </header>
          <div className="works-stage">
            {topWorks.map((work, index) => {
              const motif = workMotif(work.title, index)
              return (
                <article
                  className="works-panel"
                  key={work.title}
                  data-works-panel
                  style={
                    {
                      '--i': index,
                      '--can-exit': index === topWorks.length - 1 ? 0 : 1,
                    } as React.CSSProperties
                  }
                >
                  <div className="works-panel-visual" aria-hidden="true">
                    <span className="works-panel-ghost">0{index + 1}</span>
                    <WorkVisual motif={motif} />
                    <span className="works-panel-motif">{workMotifLabel(motif)}</span>
                  </div>
                  <div className="works-panel-copy">
                    <p className="works-panel-signal">
                      <span>{work.signal}</span>
                      <span className="quest-tag">
                        {questTagFor(work.title, index, topWorks.length)}
                      </span>
                    </p>
                    <h3>{work.title}</h3>
                    <p className="works-panel-summary">{work.summary}</p>
                    <div className="works-panel-meta">
                      <span className="works-panel-role">{work.role}</span>
                      <ul className="stack-chips" aria-label="Tech stack">
                        {work.stack.split(' · ').map((tech) => (
                          <li key={tech}>{tech}</li>
                        ))}
                      </ul>
                      <a className="works-panel-link" href={work.href}>
                        詳しく見る <span aria-hidden="true">↗</span>
                      </a>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
          <p className="works-growing-note" data-reveal>
            ほかの制作物は、育て中。公開できるようになったものから、ここに載せていきます。
          </p>
        </div>
      </section>

      <div className="kinetic-band" aria-hidden="true">
        <div className="kinetic-track">
          {[0, 1].map((group) => (
            <span key={group}>
              {bandWords.map((word) => (
                <b key={`${group}-${word}`}>
                  {word}
                  <i>✦</i>
                </b>
              ))}
            </span>
          ))}
        </div>
      </div>

      <section
        className="section-shell capability-section"
        id="what-i-do"
        aria-labelledby="capability-title"
      >
        <div className="section-intro compact-intro intro-ja" data-reveal>
          <p className="signal-label">02 / WHAT I DO</p>
          <h2 id="capability-title">
            作るだけじゃなく、<mark className="marker">回し続ける。</mark>
          </h2>
        </div>
        <div className="capability-lines">
          {home.capabilities.map((item, index) => (
            <article
              key={item.title}
              data-reveal
              data-spotlight
              style={{ '--reveal-delay': `${index * 80}ms` } as React.CSSProperties}
            >
              <CapabilityIcon index={index} />
              <span className="capability-index">0{index + 1}</span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <small>{item.tools}</small>
            </article>
          ))}
        </div>
      </section>

      <section className="section-shell shelf-section" id="shelf" aria-labelledby="shelf-title">
        <div className="section-intro compact-intro intro-ja" data-reveal>
          <p className="signal-label">03 / SHELF</p>
          <h2 id="shelf-title">好きなもの棚</h2>
          <p>
            仕事の棚のとなりは、好きなものの棚。ゲームも、カテゴリも、ちょっとした遊びもここに集めました。
          </p>
        </div>
        <h3 className="shelf-subtitle">ゲーム棚</h3>
        <div className="shelf-grid">
          {shelfGames.map((item, index) => (
            <article
              key={item.title}
              data-reveal
              style={{ '--reveal-delay': `${index * 70}ms` } as React.CSSProperties}
            >
              <h4>{item.title}</h4>
              <p>{item.note}</p>
            </article>
          ))}
        </div>
        <h3 className="shelf-subtitle">カテゴリ棚</h3>
        <div className="shelf-grid">
          {shelfCategories.map((item, index) => (
            <article
              key={item.title}
              data-reveal
              style={{ '--reveal-delay': `${index * 70}ms` } as React.CSSProperties}
            >
              <h4>{item.title}</h4>
              <p>{item.note}</p>
            </article>
          ))}
        </div>
        <p className="shelf-note">
          {'// SHELF 04 — 中身の詳しいラインナップは、また今度。まずはカテゴリだけ。'}
        </p>
        <div className="shelf-play" data-reveal>
          <h3>ターミナルで、ちょっと遊べます。</h3>
          <p>ページ冒頭のターミナルで動く遊びコマンドを、そのまま実行できます。</p>
          <div className="shelf-play-buttons">
            <TerminalCommandButton command="gacha">$ gacha</TerminalCommandButton>
            <TerminalCommandButton command="omikuji">$ omikuji</TerminalCommandButton>
            <TerminalCommandButton command="oshi">$ oshi</TerminalCommandButton>
          </div>
        </div>
      </section>

      <section
        className="section-shell about-section scene-about"
        id="about"
        aria-labelledby="about-title"
      >
        <div className="about-copy" data-reveal>
          <p className="signal-label">04 / ABOUT</p>
          <h2 id="about-title">画面の向こう側まで、つくる。</h2>
          <p className="about-lead">
            実装することが好きです。設計を理解したうえで手を動かし、小さく公開して、反応と運用から磨き続けます。
          </p>
          <p>
            コード・UI・インフラを別々の成果物として扱わず、「人が使い続けられるか」を境界に考えるのが、自分の開発スタイルです。
          </p>
          <a className="snapshot-destination" href="/about">
            プロフィールを見る →
          </a>
        </div>
        <div className="about-workbench" data-reveal aria-label="Development workbench fragments">
          <div className="workbench-window window-main">
            <div className="window-chrome">
              <span />
              <span />
              <span />
              <b>workbench.ts</b>
            </div>
            <pre aria-label="Development philosophy code fragment">
              <code>
                {codeLines.map((line, index) => (
                  <span
                    className="code-line"
                    key={line}
                    style={{ '--i': index } as React.CSSProperties}
                  >
                    {line}
                  </span>
                ))}
              </code>
            </pre>
          </div>
          <div className="workbench-window window-note" aria-hidden="true">
            <span>signal.log</span>
            <strong>ship → learn → refine</strong>
          </div>
          <div className="workbench-cross" aria-hidden="true">
            +
          </div>
        </div>
      </section>

      {latestColumns.length > 0 ? (
        <section
          className="section-shell latest-section"
          id="latest"
          aria-labelledby="latest-title"
        >
          <div className="section-intro compact-intro intro-ja" data-reveal>
            <p className="signal-label">05 / LATEST</p>
            <h2 id="latest-title">
              <mark className="marker">最新</mark>の動き
            </h2>
          </div>
          <div className="latest-grid" data-count={latestColumns.length}>
            {latestColumns.map((column, columnIndex) => (
              <div
                className="latest-column"
                key={column.key}
                data-reveal
                style={{ '--reveal-delay': `${columnIndex * 90}ms` } as React.CSSProperties}
              >
                <header>
                  <span>{column.label}</span>
                  <a href={column.href}>すべて見る →</a>
                </header>
                <ul>
                  {column.items.map((item) => (
                    <li key={`${item.label}-${item.title}`}>
                      <small>{item.label}</small>
                      {item.href ? (
                        <a href={item.href}>
                          <strong>{item.title}</strong>
                        </a>
                      ) : (
                        <strong>{item.title}</strong>
                      )}
                      <p>{item.meta}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section className="section-shell faq-section" id="faq" aria-labelledby="faq-title">
        <div className="section-intro compact-intro intro-ja" data-reveal>
          <p className="signal-label">{latestColumns.length > 0 ? '06' : '05'} / FAQ</p>
          <h2 id="faq-title">
            よくある<mark className="marker">質問。</mark>
          </h2>
          <p>知りたいことは、ここか、チャットで。わからないときは、フォームからどうぞ。</p>
        </div>
        <div className="faq-layout">
          <div className="faq-list" data-reveal>
            {faqEntries.map((entry) => (
              <details key={entry.id} className="faq-item">
                <summary>
                  <span>{entry.question}</span>
                  <i aria-hidden="true" />
                </summary>
                <div className="faq-answer">
                  {entry.answer.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                  {entry.link ? (
                    <a
                      className="snapshot-destination"
                      href={entry.link.href}
                      {...(entry.link.href.startsWith('https://')
                        ? { rel: 'noopener noreferrer', target: '_blank' }
                        : {})}
                    >
                      {entry.link.label} →
                    </a>
                  ) : null}
                </div>
              </details>
            ))}
          </div>
          <aside className="faq-chat-cta" data-reveal data-spotlight>
            <span className="pop-sticker faq-sticker" aria-hidden="true">
              ✦ ASK ME
            </span>
            <h3>チャットで聞いてみる</h3>
            <p>質問を選ぶか、入力するだけ。FAQにあることなら、その場でお答えします。</p>
            <ChatOpenButton>
              チャットを開く <span aria-hidden="true">💬</span>
            </ChatOpenButton>
          </aside>
        </div>
      </section>

      <section
        className="section-shell contact-section"
        id="contact"
        aria-labelledby="contact-title"
      >
        <div className="contact-signal-art" aria-hidden="true">
          IVMZ / SIGNAL / CONTACT
        </div>
        <div className="contact-copy" data-reveal>
          <p className="signal-label">{latestColumns.length > 0 ? '07' : '06'} / CONTACT</p>
          <h2 id="contact-title">
            ご相談は、<mark className="marker">気軽に。</mark>
          </h2>
          <p>
            開発のご相談、お仕事、コラボレーション、取材・登壇など。内容が固まっていなくても大丈夫です。
          </p>
          <ul className="topic-chips" aria-label="ご相談の例">
            {contactTopics.map((topic) => (
              <li key={topic}>{topic}</li>
            ))}
          </ul>
        </div>
        <div className="contact-routes" data-reveal>
          <a href="/contact">
            <span>CONTACT</span>
            <strong>お問い合わせフォームへ</strong>
            <b aria-hidden="true">→</b>
          </a>
          {home.socials.length > 0 ? (
            <ul className="social-row" aria-label="SNS・外部リンク">
              {home.socials.map((social) => (
                <li key={social.href}>
                  <a href={social.href}>
                    {social.label}
                    <small>{social.handle}</small>
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </section>
      <StructuredData data={createFaqStructuredData(faqEntries)} />
      <FaqChat />
      <AchievementToasts />
    </main>
  )
}
