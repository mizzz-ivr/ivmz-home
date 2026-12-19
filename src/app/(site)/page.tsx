import Image from 'next/image'
import { StructuredData } from '@/components/seo/StructuredData'
import { ChatOpenButton, FaqChat } from '@/components/site/FaqChat'
import { DeployTerminal, TerminalCommandButton } from '@/components/site/DeployTerminal'
import { HomeMotion } from '@/components/site/HomeMotion'
import { LiquidOrb } from '@/components/site/LiquidOrb'
import { HomeParticles } from '@/components/site/HomeParticles'
import { CursorRing } from '@/components/site/CursorRing'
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

function CapabilityIcon({ index }: { index: number }) {
  const common = {
    'aria-hidden': true,
    className: 'rd-capability-icon',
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
        <path d="M4 16h3M25 16h3" />
        <path d="M9 11v10M13 7v18M17 12v8M21 9v14" />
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
  const accent = '#2563eb'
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
                fill={picked ? 'rgba(37, 99, 235, 0.08)' : 'none'}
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
          section (round 16). HomeMotion feeds --tint-works /
          --tint-about; with no JS both stay 0 and the base wash
          shows unchanged. */}
      <div className="rd-world-tint" aria-hidden="true" />
      {/* Particle field — pale motes drifting behind the content
          (round 16, desktop only, off for reduced motion). */}
      <HomeParticles />
      {/* Depth field — pale blue shapes drifting at different rates
          behind the hero and terminal (round 13). Pure decoration;
          HomeMotion drives the transforms, CSS keeps them faint. */}
      <div className="rd-depth-field" aria-hidden="true">
        <span className="rd-depth-shape rd-orb rd-orb-a" data-depth="0.05" data-mouse="1.4" />
        <span className="rd-depth-shape rd-orb rd-orb-b" data-depth="0.11" data-mouse="0.7" />
        <span className="rd-depth-shape rd-ring" data-depth="0.08" data-mouse="1" />
        <span className="rd-depth-shape rd-dots" data-depth="0.03" data-mouse="0.5" />
        <span className="rd-depth-shape rd-line" data-depth="0.14" data-mouse="1.8" />
      </div>
      {/* Cursor glow — a pale blue light that follows the pointer across
          the hero/terminal stretch (round 14). HomeMotion feeds
          --glow-x/--glow-y; CSS hides it for touch and reduced motion. */}
      <div className="rd-cursor-glow" aria-hidden="true" />
      {/* Custom cursor ring — trails the pointer and widens over
          interactive elements (round 16, desktop only). The native
          cursor stays; this is a companion light, not a replacement. */}
      <CursorRing />
      {/* HERO — logo-first: avatar, name as the signboard, role, one primary
          action and a quiet caption. The terminal lives in its own section
          right below, outside the first view. */}
      <section className="rd-hero" id="top" aria-labelledby="hero-title">
        {/* Liquid chrome — one metallic orb leaning over the logotype
            (round 14; round 15 swapped the conic layer for offset
            radials over a diagonal sheen): a slow hue drift and pointer
            parallax via HomeMotion's data-depth layers. Round 16: a
            WebGL raymarched sphere (LiquidOrb) takes over on desktop
            and fades these CSS orbs out once its first frame lands;
            everywhere else they remain the orb. */}
        <div className="rd-liquid" aria-hidden="true" data-depth="0.06" data-mouse="1.2">
          <LiquidOrb />
          <span className="rd-liquid-orb" />
          <span className="rd-liquid-orb-mini" />
        </div>
        <div className="rd-avatar">
          <Image
            src={site.githubAvatarUrl}
            alt="mizzzのGitHubアイコンに使用しているオリジナルキャラクター"
            width={720}
            height={720}
            priority
            sizes="80px"
          />
        </div>
        <h1 id="hero-title" className="rd-hero-name">
          <span className="rd-hero-mark" aria-hidden="true">
            ✿
          </span>
          いゔる。
          <span className="rd-hero-alias">a.k.a. mizzz（ずーみー）</span>
        </h1>
        <p className="rd-hero-role">Product-minded Full Stack Developer / Creator</p>
        <p className="rd-hero-description">
          Web・Realtime AI・Discord・API・DB・運用まで。
          アイデアを、触れて、使えて、育てられるプロダクトへ。
        </p>
        <div className="rd-hero-actions">
          <a className="rd-button rd-button-primary" href="/works">
            Selected Works <span aria-hidden="true">↗</span>
          </a>
        </div>
      </section>

      {/* TERMINAL — its own section under the hero, still the face of the
          site: the heading and the wide placement carry that role. */}
      <section
        className="rd-section rd-terminal-section"
        id="terminal"
        aria-labelledby="deploy-title"
      >
        <div className="rd-terminal-block">
          <header className="rd-section-head" data-reveal>
            <p className="rd-eyebrow">TERMINAL</p>
            <h2 id="deploy-title" className="rd-terminal-title">
              コマンドで、自己紹介。
            </h2>
            <p className="rd-terminal-lead">
              このサイトの顔は、小さなターミナルです。help と打つと、使えるコマンドが返ってきます。
            </p>
          </header>
          <div className="rd-terminal-stage">
            <DeployTerminal
              works={topWorks.map((work) => ({ title: work.title }))}
              stack={toolbox}
            />
          </div>
          {/* Liquid metal bar — one slim panel under the black screen,
              its metallic gradient slowly undulating (round 14). */}
          <div className="rd-liquid-bar" aria-hidden="true" />
          <p className="rd-terminal-note">
            入力したコマンドは、このページの中だけで処理されます（外部への送信はありません）。
          </p>
        </div>

        <div className="rd-player" id="player-card" aria-label="Player status">
          <p>PLAYER LV 30 / CLASS Full Stack Developer / GUILD ivRooom — コミュニティ運営</p>
          <p>
            推し 綺良々 ✦ 原神 / プレイ中 原神 / 崩壊：スターレイル / ゼンレスゾーンゼロ / VALORANT
            / Minecraft
          </p>
        </div>
      </section>

      {/* WORKS — one featured work, presented as a ruled block, not a card. */}
      <section className="rd-section" id="works" aria-labelledby="works-title">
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
              <WorkVisual motif={workMotif(work.title, index)} />
            </div>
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

      {/* WHAT I DO — four capabilities as a ruled row list. */}
      <section className="rd-section" id="what-i-do" aria-labelledby="capability-title">
        <header className="rd-section-head" data-reveal>
          <p className="rd-eyebrow">WHAT I DO</p>
          <h2 id="capability-title">作るだけじゃなく、回し続ける。</h2>
        </header>
        <div className="rd-rows">
          {home.capabilities.map((item, index) => (
            <article className="rd-row" key={item.title} data-reveal>
              <CapabilityIcon index={index} />
              <div>
                <h3>
                  <span className="rd-row-index">0{index + 1}</span> {item.title}
                </h3>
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

      {/* ABOUT — prose, the workbench code as plain text, and the stack list.
          The former SPECIMEN layers live here now: identity (hero + below),
          code, stack and operating status (terminal status / Works). */}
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

      {/* CONTACT — heading and links only. */}
      <section className="rd-section rd-contact" id="contact" aria-labelledby="contact-title">
        <header className="rd-section-head" data-reveal>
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
      </section>
      <StructuredData data={createFaqStructuredData(faqEntries)} />
      <FaqChat />
      <AchievementToasts />
    </main>
  )
}
