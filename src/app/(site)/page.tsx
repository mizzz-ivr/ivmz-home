import Image from 'next/image'
import { StructuredData } from '@/components/seo/StructuredData'
import { ChatOpenButton, FaqChat } from '@/components/site/FaqChat'
import { DeployTerminal, SelectedWorksLink } from '@/components/site/DeployTerminal'
import { HomeMotion } from '@/components/site/HomeMotion'
import { SectionMotion } from '@/components/site/SectionMotion'
import { AboutFrame } from '@/components/site/AboutFrame'
import { HeroPeriod } from '@/components/site/HeroPeriod'
import { GlassRing, IvRooomVisual } from '@/components/site/GlassRing'
import { PlayCorner } from '@/components/site/PlayCorner'
import { ShelfLists } from '@/components/site/Shelf'
import { ShelfTheaterMount, TheaterLaunchButton } from '@/components/site/TheaterMount'
import { AchievementToasts, WorkAchievementMark } from '@/components/site/AchievementToasts'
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

/** The classification line under a work. The CMS role and stack
 *  overlap heavily (ivRooom: signal "COMMUNITY", role "Community /
 *  Operations", stack "Community · Team · Operations"), and printed
 *  verbatim they repeat the same words two or three times. The
 *  values stay the CMS's own — the display merges their tokens so
 *  each word appears once, in role-then-stack order. */
function workMetaTokens(work: { signal: string; role: string; stack: string }): string[] {
  // The signal already stands over the title as its own eyebrow, so
  // its words are not repeated in the classification line.
  const signalKeys = new Set(
    work.signal
      .split(/[/·]/)
      .map((token) => token.trim().toLowerCase())
      .filter(Boolean),
  )
  const seen = new Set<string>()
  const tokens: string[] = []
  const push = (raw: string) => {
    const token = raw.trim()
    const key = token.toLowerCase()
    if (token && !signalKeys.has(key) && !seen.has(key)) {
      seen.add(key)
      tokens.push(token)
    }
  }
  work.role.split('/').forEach(push)
  work.stack.split('·').forEach(push)
  return tokens
}

function WorkVisual({ motif }: { motif: WorkMotif }) {
  const ink = '#263b5c'
  const faint = 'rgba(38, 59, 92, 0.35)'
  const accent = '#124bff'
  const secondary = '#263b5c'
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

/** The curved veil between acts (round 35): a full-width sheet of
 *  ice that rises as the visitor scrolls toward it, its ridge
 *  drawn in by the shared line-drawing progress (--sp, written by
 *  SectionMotion). It carries no words and no links — it is the
 *  page changing its surface between one act and the next, the
 *  way the reference footage changes the whole composition
 *  between scenes. The second veil is mirrored, so the two rises
 *  lean toward each other across the middle acts. Pure
 *  decoration: aria-hidden, and at rest (no JS, reduced motion)
 *  the sheet simply stands risen with its ridge drawn. */
function Veil({ flip = false }: { flip?: boolean }) {
  return (
    <div className={`rd-veil${flip ? ' rd-veil-flip' : ''}`} data-sprog aria-hidden="true">
      <svg viewBox="0 0 1440 160" preserveAspectRatio="none" focusable="false">
        <path className="rd-veil-fill" d="M0 160 L0 100 Q 360 18 720 62 T 1440 88 L1440 160 Z" />
        <path
          className="rd-veil-ridge"
          d="M0 100 Q 360 18 720 62 T 1440 88"
          fill="none"
          pathLength={1}
        />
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
      <SectionMotion />

      {/* THE JOURNEY — hero, player and works share one stage
          (round 22; round 24 rework). The glass ring stands behind
          all three and, driven by HomeMotion's scroll progress,
          swings around the terminal, fans its seven plates open on
          the player stage, and dissolves as the Works frame's own
          frosted strips uncover the one ivRooom visual inside it.
          The ring carries no picture, so the work can never appear
          twice. The sections keep their own stacking above it, so
          no glyph ever sits in front of a dark glass edge. */}
      <div className="rd-journey">
        <GlassRing />

        {/* HERO — one poster: the name at the left, the glass ring
            floating in the white studio at the right, and the real
            terminal in the lower-right foreground, touching only
            the ring's lower rim. The name's "。" is a real,
            selectable character in the same blue as the ring and
            the terminal's input cursor. */}
        <section className="rd-hero" id="top" aria-labelledby="hero-title">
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
              いゔる
              <HeroPeriod />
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
              <h2 id="deploy-title" className="rd-terminal-title">
                コマンドで、自己紹介。
              </h2>
              <p className="rd-terminal-lead">
                小さなターミナルが、このサイトの顔です。help でコマンド一覧が返ってきます。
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
        </section>

        {/* PLAYER — the profile strip at the left, and at the right
          an open stage where the glass ring fans its seven plates
          open at the journey's midpoint (round 24): the fan gets a
          reserved area of its own instead of drifting behind the
          strip. On phones the stage becomes a horizontal band above
          the strip, so the glass never crosses the text. The
          terminal's status readout no longer repeats these facts
          (round 20 tidy-up). */}
        <section className="rd-player-section" aria-label="Player status">
          <div className="rd-player-wrap">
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
                <p>
                  プレイ中 原神 / 崩壊：スターレイル / ゼンレスゾーンゼロ / VALORANT / Minecraft
                </p>
              </div>
            </div>
            <div className="rd-player-stage" aria-hidden="true" />
          </div>
        </section>

        {/* WORKS — ivRooom alone, as a large spread: logotype visual
          (the view-model carries no work image) with a ribbon
          fragment, copy beside it. The title's blue underline and
          the visual's unmasking are the arrival payoff of the
          terminal's `works` journey (HomeMotion adds .is-arrived);
          a plain scroll reveal triggers the same pair. */}
        <section className="rd-section rd-section-wide" id="works" aria-labelledby="works-title">
          <header className="rd-section-head rd-section-head-slim" data-reveal data-sprog>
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
                  <IvRooomVisual />
                ) : (
                  <WorkVisual motif={workMotif(work.title, index)} />
                )}
              </div>
              <div className="rd-work-body">
                {/* The label row carries a reserved slot for the
                    Works achievement mark (round 29): on the
                    one-column layout the mark lights here instead
                    of the fixed toast, so the arrival's next action
                    is never covered. */}
                <div className="rd-work-signal-row">
                  <p className="rd-work-signal">{work.signal}</p>
                  <WorkAchievementMark />
                </div>
                <h3 className="rd-work-title">{work.title}</h3>
                <p className="rd-work-summary">{work.summary}</p>
                {/* The next action stands directly under the
                    description, before the classification line
                    (round 29): at the anchor stop on short and
                    one-column screens the link now lands inside
                    the first screen instead of below it. */}
                <a className="rd-text-link" href={work.href}>
                  詳しく見る <span aria-hidden="true">↗</span>
                </a>
                <p className="rd-work-meta">{workMetaTokens(work).join(' · ')}</p>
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
      </div>
      {/* /.rd-journey — the ring's stage ends with the Works visual. */}

      {/* ACT II (round 35) — the page changes its surface. A
          curved veil of ice rises between the journey and the
          second act, and the order itself is recomposed: the
          shelf comes forward, ahead of the work rows, so the
          visitor meets the person before the résumé; WHAT I DO
          plays on a curtained stage; ABOUT hangs in one frame.
          Nothing is removed — every section and every word from
          the old stack is still here, in a new composition. */}
      <Veil />

      {/* SHELF — games and categories as simple lists, plus the play corner. */}
      <section className="rd-section" id="shelf" aria-labelledby="shelf-title">
        <header className="rd-section-head" data-reveal data-sprog>
          <p className="rd-eyebrow">SHELF</p>
          <div className="rd-shelf-head-row">
            <h2 id="shelf-title">好きなもの棚</h2>
            <TheaterLaunchButton />
          </div>
          <p className="rd-lead">
            仕事の棚のとなりは、好きなものの棚。ゲームも、カテゴリも、ちょっとした遊びもここに集めました。
          </p>
        </header>
        <ShelfLists games={shelfGames} categories={shelfCategories} />
        <p className="rd-shelf-note">中身の詳しいラインナップは、また今度。まずはカテゴリだけ。</p>
        <PlayCorner />
      </section>

      {/* WHAT I DO — four rows of large numbers and hairlines, on
          a curtained stage (round 35): two glass curtains stand
          drawn over the rows until the section arrives, then part
          to either side. The stage is rendered open — the curtains
          arm only when SectionMotion mounts — so without JS the
          rows simply stand in the open. The gold marker lives here
          only, under 「回し続ける。」 (Issue #238). */}
      <section
        className="rd-section rd-section-wide"
        id="what-i-do"
        aria-labelledby="capability-title"
      >
        <header className="rd-section-head" data-reveal data-sprog>
          <p className="rd-eyebrow">WHAT I DO</p>
          <h2 id="capability-title">
            作るだけじゃなく、<span className="rd-gold">回し続ける。</span>
          </h2>
        </header>
        <div className="rd-stage" data-curtain>
          <div className="rd-rows">
            {home.capabilities.map((item, index) => (
              <article className="rd-row" key={item.title} data-reveal>
                <span className="rd-row-index" aria-hidden="true">
                  0{index + 1}
                </span>
                <h3>{item.title}</h3>
                <div className="rd-row-text">
                  <p>{item.description}</p>
                  <p className="rd-row-tools">{item.tools}</p>
                </div>
              </article>
            ))}
          </div>
          <div className="rd-curtain rd-curtain-left" aria-hidden="true" />
          <div className="rd-curtain rd-curtain-right" aria-hidden="true" />
        </div>
      </section>

      {/* ABOUT — one frame, three pictures (round 35): the prose,
          the workbench code and the stack hang inside a single
          frame whose border is drawn in as the section arrives,
          and the visitor turns the pictures with tabs. Without
          JS all three stand in the frame at once; the words are
          the same either way. */}
      <section className="rd-section" id="about" aria-labelledby="about-title">
        <header className="rd-section-head" data-reveal data-sprog>
          <p className="rd-eyebrow">ABOUT</p>
          <h2 id="about-title">画面の向こう側まで、つくる。</h2>
        </header>
        <div data-reveal>
          <AboutFrame
            philosophy={
              <div className="rd-about">
                <p className="rd-lead rd-about-lead">
                  実装することが好きです。設計を理解したうえで手を動かし、小さく公開して、反応と運用から磨き続けます。
                </p>
                <p>
                  コード・UI・インフラを別々の成果物として扱わず、「人が使い続けられるか」を境界に考えるのが、自分の開発スタイルです。
                </p>
                <p className="rd-about-identity">いゔる。 — mizzz-ivr / ivmz</p>
              </div>
            }
            code={
              <div className="rd-about">
                <pre className="rd-code" aria-label="Development philosophy code fragment">
                  <code>{codeLines.join('\n')}</code>
                </pre>
                <p className="rd-about-note">ship → learn → refine</p>
              </div>
            }
            stack={
              <div className="rd-about">
                <h3 className="rd-subhead">技術スタック</h3>
                <p className="rd-stack">{toolbox.join(' / ')}</p>
              </div>
            }
          />
        </div>
        <p className="rd-about-more" data-reveal>
          <a className="rd-text-link" href="/about">
            プロフィールを見る →
          </a>
        </p>
      </section>

      {latestColumns.length > 0 ? (
        <section className="rd-section rd-section-wide" id="latest" aria-labelledby="latest-title">
          <header className="rd-section-head" data-reveal data-sprog>
            <p className="rd-eyebrow">LATEST</p>
            <h2 id="latest-title">最新の動き</h2>
          </header>
          <div className="rd-latest-grid">
            {latestColumns.map((column) => (
              <div className="rd-latest-block" key={column.key} data-reveal data-sprog>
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
          </div>
        </section>
      ) : null}

      {/* FAQ — the accordion only, with a plain chat link under it. */}
      <section className="rd-section" id="faq" aria-labelledby="faq-title">
        <header className="rd-section-head" data-reveal data-sprog>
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

      {/* The second veil (round 35), mirrored: the surface rises
          once more before the close. */}
      <Veil flip />

      {/* CONTACT — heading and links only; the page closes the way
          the name does, with a small blue period at the very end.
          Round 35: the period's own ring is drawn around it as it
          arrives (--sp), the last line the page draws. */}
      <section className="rd-section rd-contact" id="contact" aria-labelledby="contact-title">
        <header className="rd-section-head" data-reveal data-sprog>
          <p className="rd-eyebrow">CONTACT</p>
          <h2 id="contact-title">ご相談は、気軽に。</h2>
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
        <p className="rd-endmark" aria-hidden="true" data-reveal data-sprog>
          <svg className="rd-endmark-ring" viewBox="0 0 48 48" focusable="false">
            <circle cx="24" cy="24" r="21" pathLength={1} />
          </svg>
          {/* A drawn dot, not the 。 glyph: inside its em box the
              glyph's ink sits off-centre (it varies by font), and
              the ring must close around the period's true centre. */}
          <span className="rd-endmark-dot" />
        </p>
      </section>
      <StructuredData data={createFaqStructuredData(faqEntries)} />
      <FaqChat />
      <AchievementToasts />
      <ShelfTheaterMount />
    </main>
  )
}
