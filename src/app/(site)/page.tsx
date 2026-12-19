import Image from 'next/image'
import { StructuredData } from '@/components/seo/StructuredData'
import { ChatOpenButton, FaqChat } from '@/components/site/FaqChat'
import {
  DeployTerminal,
  SelectedWorksLink,
  TerminalCommandButton,
} from '@/components/site/DeployTerminal'
import { HomeMotion } from '@/components/site/HomeMotion'
import { AchievementToasts } from '@/components/site/AchievementToasts'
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

const codeLines = [
  'const build = async () => {',
  '  understand();',
  '  implement();',
  '  shipSmall();',
  '  observe();',
  '  polish();',
  '}',
] as const

const contactTopics = ['開発相談', 'お仕事', 'コラボ', '取材・登壇'] as const

type WorkMotif = 'voice' | 'quiz' | 'sentry' | 'community'

const workMotifs: readonly WorkMotif[] = ['voice', 'quiz', 'sentry', 'community']

/** Abstract visual motif for the Works block. Panels are typographic /
 *  geometric compositions — never fake screenshots. Recoloured for the
 *  white-and-blue redesign: ink lines with a single blue accent. */
function workMotif(title: string, index: number): WorkMotif {
  if (title.includes('RooMate')) return 'voice'
  if (title.includes('Quiz')) return 'quiz'
  if (title.includes('Sentry')) return 'sentry'
  if (title.includes('ivRooom')) return 'community'
  return workMotifs[index % workMotifs.length]
}

function WorkVisual({ motif }: { motif: WorkMotif }) {
  const ink = '#3a3454'
  const faint = 'rgba(58, 52, 84, 0.35)'
  const accent = '#145bff'
  const secondary = '#3a3454'
  if (motif === 'voice') {
    const bars = [22, 40, 66, 96, 132, 164, 186, 164, 128, 92, 60, 36, 52, 84, 118, 84, 52, 30]
    return (
      <svg viewBox="0 0 360 240" aria-hidden="true" focusable="false">
        <line x1="16" y1="120" x2="344" y2="120" stroke={faint} strokeWidth="1" />
        {bars.map((height, index) => (
          <rect
            key={index}
            x={24 + index * 18}
            y={120 - height / 2}
            width="8"
            height={height}
            rx="4"
            fill={index >= 7 && index <= 9 ? accent : ink}
            opacity={index >= 7 && index <= 9 ? 1 : 0.55}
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
                fill={picked ? 'rgba(20, 91, 255, 0.08)' : 'none'}
                stroke={picked ? accent : faint}
                strokeWidth="1.5"
              />
              <text
                x="50"
                y={y + 26}
                fill={picked ? accent : ink}
                fontSize="15"
                fontFamily="monospace"
                fontWeight="700"
              >
                {choice}
              </text>
              <rect x="76" y={y + 17} width={picked ? 150 : 110} height="6" rx="3" fill={faint} />
              {picked ? (
                <path
                  d={`M292 ${y + 20} l7 7 l13 -14`}
                  fill="none"
                  stroke={accent}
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
          <line key={y} x1="16" y1={y} x2="344" y2={y} stroke={faint} strokeWidth="1" />
        ))}
        <line
          x1="16"
          y1="78"
          x2="344"
          y2="78"
          stroke={accent}
          strokeWidth="1.5"
          strokeDasharray="5 6"
        />
        <polyline
          points={points.map(([x, y]) => `${x},${y}`).join(' ')}
          fill="none"
          stroke={secondary}
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {points.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="4.5" fill={secondary} />
        ))}
        <circle cx="274" cy="58" r="10" fill="none" stroke={secondary} strokeWidth="1.5" />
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
          stroke={faint}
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
          stroke={ink}
          strokeWidth="1.5"
        />
      ))}
      <circle cx="180" cy="120" r="16" fill="none" stroke={accent} strokeWidth="2" />
      <circle cx="180" cy="120" r="5" fill={accent} />
    </svg>
  )
}

/**
 * The hero's one piece of sculpture (round 20): a single translucent
 * blue glass ribbon that enters at the top right, passes behind the
 * terminal, twists once — cobalt edge and pale face trading places —
 * and leaves at the bottom left. Plain SVG + CSS; no library, no
 * canvas. The highlight circle (.rd-ribbon-hl) is driven by
 * HomeMotion with a lag of at most ~12px; the one-time light sweep
 * (.rd-ribbon-sweep) runs in the first 700ms and never repeats.
 * It sits behind the copy and never covers text or the terminal's
 * interactive surface (pointer-events: none throughout).
 */
const RIBBON_BAND =
  'M1470 -20 C1180 80 1000 170 870 240 C760 300 690 345 585 385 C460 433 300 490 130 565 C50 600 -10 628 -50 645 L-50 775 C80 715 230 650 390 590 C540 534 640 490 760 425 C905 347 1090 215 1470 105 Z'
const RIBBON_EDGE =
  'M-50 775 C80 715 230 650 390 590 C540 534 640 490 760 425 C905 347 1090 215 1470 105'
const RIBBON_TOP =
  'M1470 -20 C1180 80 1000 170 870 240 C760 300 690 345 585 385 C460 433 300 490 130 565 C50 600 -10 628 -50 645'

function HeroRibbon() {
  return (
    <div className="rd-ribbon" aria-hidden="true">
      <svg
        className="rd-ribbon-svg"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        focusable="false"
      >
        <defs>
          <linearGradient id="rd-band" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#8fb8ff" stopOpacity="0.5" />
            <stop offset="0.38" stopColor="#cde6ff" stopOpacity="0.42" />
            <stop offset="0.62" stopColor="#2e6bff" stopOpacity="0.5" />
            <stop offset="1" stopColor="#a9d6ff" stopOpacity="0.45" />
          </linearGradient>
          <radialGradient id="rd-rib-glow">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.85" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="rd-sweep" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.75" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <clipPath id="rd-band-clip">
            <path d={RIBBON_BAND} />
          </clipPath>
          <filter id="rd-soft" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
        </defs>
        {/* Soft cast shadow: the same band, dropped and blurred. */}
        <path
          d={RIBBON_BAND}
          transform="translate(0 30)"
          fill="#0a2a6b"
          opacity="0.1"
          filter="url(#rd-soft)"
        />
        <path d={RIBBON_BAND} fill="url(#rd-band)" />
        <g clipPath="url(#rd-band-clip)">
          {/* The twist: two facets crossing the band where it turns —
              the deep cobalt underside and a white face trading places.
              Round 21: both facets sit +50/+18 from their first
              position and the cobalt is a touch lighter, so its
              corner clears the hero role line, whose right end the
              band passes behind. */}
          <polygon points="590,348 780,398 710,523 530,468" fill="#0b46d8" opacity="0.42" />
          <polygon points="780,398 900,338 850,473 710,523" fill="#ffffff" opacity="0.28" />
          {/* One pass of light along the band, right after load. */}
          <rect
            className="rd-ribbon-sweep"
            x="-320"
            y="-100"
            width="300"
            height="1100"
            fill="url(#rd-sweep)"
            transform="rotate(16)"
          />
          {/* Pointer highlight, lagged by HomeMotion (desktop only). */}
          <circle className="rd-ribbon-hl" r="190" cx="-400" cy="-400" fill="url(#rd-rib-glow)" />
        </g>
        <path d={RIBBON_EDGE} fill="none" stroke="#0b46d8" strokeWidth="3" strokeOpacity="0.45" />
        <path d={RIBBON_TOP} fill="none" stroke="#ffffff" strokeWidth="2" strokeOpacity="0.6" />
      </svg>
    </div>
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

  return (
    <main id="main-content" className="rd-page">
      <HomeMotion />
      {/* World tint — a fixed wash whose colour cross-fades per
          section. HomeMotion feeds --tint-works / --tint-about /
          --tint-faq; with no JS all stay 0 and the base wash shows. */}
      <div className="rd-world-tint" aria-hidden="true" />

      {/* HERO — a poster (round 20): the left ~42% carries the name,
          alias, role, a short introduction and Selected Works; the
          right ~58% is the working white terminal. Behind both, one
          glass ribbon and a huge pale DEPLOY clipped at the edge.
          The name's "。" is a real, selectable character in the same
          blue as the terminal's input cursor. */}
      <section className="rd-hero" id="top" aria-labelledby="hero-title">
        <span className="rd-ghost" aria-hidden="true">
          DEPLOY
        </span>
        <HeroRibbon />
        <div className="rd-hero-grid">
          <div className="rd-hero-copy">
            <div className="rd-avatar rd-rise" style={{ animationDelay: '0ms' }}>
              <Image
                src={site.githubAvatarUrl}
                alt="mizzzのGitHubアイコンに使用しているオリジナルキャラクター"
                width={720}
                height={720}
                priority
                sizes="56px"
              />
            </div>
            <h1 id="hero-title" className="rd-hero-name rd-rise" style={{ animationDelay: '60ms' }}>
              いゔる<span className="rd-hero-period">。</span>
              <span className="rd-hero-alias">a.k.a. mizzz（ずーみー）</span>
            </h1>
            <p className="rd-hero-role rd-rise" style={{ animationDelay: '130ms' }}>
              Product-minded Full Stack Developer / Creator
            </p>
            <p className="rd-hero-description rd-rise" style={{ animationDelay: '200ms' }}>
              Web・Realtime AI・Discord・API・DB・運用まで。
              アイデアを、触れて、使えて、育てられるプロダクトへ。
            </p>
            <div className="rd-hero-actions rd-rise" style={{ animationDelay: '270ms' }}>
              <SelectedWorksLink />
            </div>
          </div>
          <div
            className="rd-hero-terminal rd-rise"
            style={{ animationDelay: '180ms' }}
            role="region"
            aria-labelledby="deploy-title"
          >
            <header className="rd-terminal-head">
              <p className="rd-eyebrow">TERMINAL</p>
              <h2 id="deploy-title" className="rd-terminal-title">
                コマンドで、自己紹介。
              </h2>
              <p className="rd-terminal-lead">
                このサイトの顔は、小さなターミナルです。help
                と打つと、使えるコマンドが返ってきます。
              </p>
            </header>
            <DeployTerminal
              works={topWorks.map((work) => ({ title: work.title }))}
              stack={toolbox}
            />
            <p className="rd-terminal-note">
              入力したコマンドは、このページの中だけで処理されます（外部への送信はありません）。
            </p>
          </div>
        </div>
      </section>

      {/* PLAYER — one wide, flat profile strip under the hero: level
          and an EXP bar that fills to its value when it scrolls into
          view. The terminal's status readout no longer repeats these
          facts (round 20 tidy-up). */}
      <section className="rd-player-section" aria-label="Player status">
        <div className="rd-player" id="player-card" data-reveal>
          <div className="rd-player-main">
            <p className="rd-player-label">PLAYER</p>
            <p className="rd-player-level">
              LV <strong>30</strong>
            </p>
            <div className="rd-player-exp" aria-hidden="true">
              <span className="rd-player-exp-fill" />
            </div>
            <p className="rd-player-next">EXP — NEXT LV 31</p>
          </div>
          <div className="rd-player-lines">
            <p>CLASS Full Stack Developer / GUILD ivRooom — コミュニティ運営</p>
            <p>推し 綺良々 ✦ 原神</p>
            <p>プレイ中 原神 / 崩壊：スターレイル / ゼンレスゾーンゼロ / VALORANT / Minecraft</p>
          </div>
        </div>
      </section>

      {/* WORKS — ivRooom alone, as a large spread: logotype visual
          (the view-model carries no work image) with a ribbon
          fragment, copy beside it. The title's blue underline and
          the visual's unmasking are the arrival payoff of the
          terminal's `works` journey (HomeMotion adds .is-arrived);
          a plain scroll reveal triggers the same pair. */}
      <section className="rd-section rd-section-wide" id="works" aria-labelledby="works-title">
        <header className="rd-section-head" data-reveal>
          <p className="rd-eyebrow">WORKS</p>
          <h2 id="works-title">公開しながら、つくる。</h2>
          <p className="rd-lead">
            作りかけのものは載せません。今メインで育てているのは、コミュニティ「ivRooom」と、その周辺の仕組みだけ。
          </p>
        </header>
        {topWorks.map((work, index) => (
          <article className="rd-work" key={work.title} data-reveal>
            <div className="rd-work-visual" aria-hidden="true">
              {work.title.includes('ivRooom') ? (
                <>
                  <span className="rd-work-logotype">ivRooom</span>
                  <svg
                    className="rd-work-ribbon"
                    viewBox="0 0 600 200"
                    preserveAspectRatio="xMidYMax slice"
                    focusable="false"
                  >
                    <defs>
                      <linearGradient id="rd-band-frag" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0" stopColor="#8fb8ff" stopOpacity="0.55" />
                        <stop offset="0.55" stopColor="#2e6bff" stopOpacity="0.5" />
                        <stop offset="1" stopColor="#a9d6ff" stopOpacity="0.45" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M-20 150 C150 90 300 55 620 15 L620 85 C320 118 170 158 -20 212 Z"
                      fill="url(#rd-band-frag)"
                    />
                    <path
                      d="M-20 150 C150 90 300 55 620 15"
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth="2"
                      strokeOpacity="0.6"
                    />
                  </svg>
                </>
              ) : (
                <WorkVisual motif={workMotif(work.title, index)} />
              )}
            </div>
            <div className="rd-work-body">
              <p className="rd-work-signal">{work.signal}</p>
              <h3 className="rd-work-title">{work.title}</h3>
              <p className="rd-work-summary">{work.summary}</p>
              <p className="rd-work-meta">
                {work.role}
                <span aria-hidden="true"> — </span>
                {work.stack}
              </p>
              <a className="rd-text-link" href={work.href}>
                詳しく見る <span aria-hidden="true">↗</span>
              </a>
            </div>
          </article>
        ))}
        <p className="rd-works-note" data-reveal>
          ほかの制作物は、育て中。公開できるようになったものから、ここに載せていきます。
        </p>
        <ul className="rd-area-links" aria-label="Work areas">
          {workAreas.map((area) => (
            <li key={area.id}>
              <a href={`/works#area-${area.id}`}>
                {area.index} {area.title}
              </a>
            </li>
          ))}
        </ul>
        <p className="rd-works-all">
          <a className="rd-text-link" href="/works">
            Works をすべて見る →
          </a>
        </p>
      </section>

      {/* WHAT I DO — four rows of large numbers and hairlines. The
          gold marker lives here only, under 「回し続ける。」 (Issue
          #238). */}
      <section className="rd-section" id="what-i-do" aria-labelledby="capability-title">
        <header className="rd-section-head" data-reveal>
          <p className="rd-eyebrow">WHAT I DO</p>
          <h2 id="capability-title">
            作るだけじゃなく、<span className="rd-gold">回し続ける。</span>
          </h2>
        </header>
        <div className="rd-rows">
          {home.capabilities.map((item, index) => (
            <article className="rd-row" key={item.title} data-reveal>
              <span className="rd-row-index" aria-hidden="true">
                0{index + 1}
              </span>
              <div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <p className="rd-row-tools">{item.tools}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* SHELF — games and categories as simple lists, plus the play corner. */}
      <section className="rd-section" id="shelf" aria-labelledby="shelf-title">
        <header className="rd-section-head" data-reveal>
          <p className="rd-eyebrow">SHELF</p>
          <h2 id="shelf-title">好きなもの棚</h2>
          <p className="rd-lead">
            仕事の棚のとなりは、好きなものの棚。ゲームも、カテゴリも、ちょっとした遊びもここに集めました。
          </p>
        </header>
        <h3 className="rd-subhead">ゲーム棚</h3>
        <ul className="rd-list">
          {shelfGames.map((item) => (
            <li key={item.title}>
              <strong>{item.title}</strong>
              <span>{item.note}</span>
            </li>
          ))}
        </ul>
        <h3 className="rd-subhead">カテゴリ棚</h3>
        <ul className="rd-list">
          {shelfCategories.map((item) => (
            <li key={item.title}>
              <strong>{item.title}</strong>
              <span>{item.note}</span>
            </li>
          ))}
        </ul>
        <p className="rd-shelf-note">中身の詳しいラインナップは、また今度。まずはカテゴリだけ。</p>
        <div className="rd-play" data-reveal>
          <h3>ターミナルで、ちょっと遊べます。</h3>
          <p>ページ冒頭のターミナルで動く遊びコマンドを、そのまま実行できます。</p>
          <div className="rd-play-buttons">
            <TerminalCommandButton command="gacha">$ gacha</TerminalCommandButton>
            <TerminalCommandButton command="omikuji">$ omikuji</TerminalCommandButton>
            <TerminalCommandButton command="oshi">$ oshi</TerminalCommandButton>
          </div>
        </div>
      </section>

      {/* ABOUT — prose, the workbench code as plain text, and the stack list. */}
      <section className="rd-section" id="about" aria-labelledby="about-title">
        <header className="rd-section-head" data-reveal>
          <p className="rd-eyebrow">ABOUT</p>
          <h2 id="about-title">画面の向こう側まで、つくる。</h2>
        </header>
        <div className="rd-about" data-reveal>
          <p className="rd-lead rd-about-lead">
            実装することが好きです。設計を理解したうえで手を動かし、小さく公開して、反応と運用から磨き続けます。
          </p>
          <p>
            コード・UI・インフラを別々の成果物として扱わず、「人が使い続けられるか」を境界に考えるのが、自分の開発スタイルです。
          </p>
          <p className="rd-about-identity">いゔる。 — mizzz-ivr / ivmz</p>
          <pre className="rd-code" aria-label="Development philosophy code fragment">
            <code>{codeLines.join('\n')}</code>
          </pre>
          <p className="rd-about-note">ship → learn → refine</p>
          <h3 className="rd-subhead">技術スタック</h3>
          <p className="rd-stack">{toolbox.join(' / ')}</p>
          <p>
            <a className="rd-text-link" href="/about">
              プロフィールを見る →
            </a>
          </p>
        </div>
      </section>

      {latestColumns.length > 0 ? (
        <section className="rd-section" id="latest" aria-labelledby="latest-title">
          <header className="rd-section-head" data-reveal>
            <p className="rd-eyebrow">LATEST</p>
            <h2 id="latest-title">最新の動き</h2>
          </header>
          {latestColumns.map((column) => (
            <div className="rd-latest-block" key={column.key} data-reveal>
              <p className="rd-latest-head">
                <span>{column.label}</span>
                <a href={column.href}>すべて見る →</a>
              </p>
              <ul className="rd-list">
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
                    <span>{item.meta}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      ) : null}

      {/* FAQ — the accordion only, with a plain chat link under it. */}
      <section className="rd-section" id="faq" aria-labelledby="faq-title">
        <header className="rd-section-head" data-reveal>
          <p className="rd-eyebrow">FAQ</p>
          <h2 id="faq-title">よくある質問。</h2>
          <p className="rd-lead">
            知りたいことは、ここか、チャットで。わからないときは、フォームからどうぞ。
          </p>
        </header>
        <div className="rd-faq-list" data-reveal>
          {faqEntries.map((entry) => (
            <details key={entry.id} className="rd-faq-item">
              <summary>
                <span>{entry.question}</span>
                <i aria-hidden="true" />
              </summary>
              <div className="rd-faq-answer">
                {entry.answer.map((line) => (
                  <p key={line}>{line}</p>
                ))}
                {entry.link ? (
                  <a
                    className="rd-text-link"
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
        <p className="rd-faq-chat" data-reveal>
          チャットでも聞けます。
          <ChatOpenButton>
            チャットを開く <span aria-hidden="true">💬</span>
          </ChatOpenButton>
        </p>
      </section>

      {/* CONTACT — heading and links only; the hero's blue cursor
          returns here as a blinking caret after the heading. */}
      <section className="rd-section rd-contact" id="contact" aria-labelledby="contact-title">
        <header className="rd-section-head" data-reveal>
          <p className="rd-eyebrow">CONTACT</p>
          <h2 id="contact-title">
            ご相談は、気軽に。
            <span className="rd-caret" aria-hidden="true" />
          </h2>
          <p className="rd-lead">
            開発のご相談、お仕事、コラボレーション、取材・登壇など。内容が固まっていなくても大丈夫です。
          </p>
          <p className="rd-contact-topics">{contactTopics.join(' ・ ')}</p>
        </header>
        <p className="rd-contact-cta" data-reveal>
          <a className="rd-button rd-button-primary" href="/contact">
            お問い合わせフォームへ →
          </a>
        </p>
        {home.socials.length > 0 ? (
          <ul className="rd-socials" aria-label="SNS・外部リンク" data-reveal>
            {home.socials.map((social) => (
              <li key={social.href}>
                <a href={social.href}>
                  {social.label} <span>{social.handle}</span>
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </section>
      <StructuredData data={createFaqStructuredData(faqEntries)} />
      <FaqChat />
      <AchievementToasts />
    </main>
  )
}
