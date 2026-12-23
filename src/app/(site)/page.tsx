import Image from 'next/image'
import { StructuredData } from '@/components/seo/StructuredData'
import { ChatOpenButton, FaqChat } from '@/components/site/FaqChat'
import { HeroPeriod } from '@/components/site/HeroPeriod'
import { OpIntro } from '@/components/site/OpIntro'
import { OpBootScript } from '@/components/site/OpBootScript'
import { OfficialArt } from '@/components/site/OfficialArt'
import { OfficialMotion } from '@/components/site/OfficialMotion'
import { OfficialShelf } from '@/components/site/OfficialShelf'
import { Greeting } from '@/components/site/Greeting'
import { PlayCorner } from '@/components/site/PlayCorner'
import { ShelfTheaterMount, TheaterLaunchButton } from '@/components/site/TheaterMount'
import { AchievementToasts, WorkAchievementMark } from '@/components/site/AchievementToasts'
import { faqEntries } from '@/lib/faq-content'
import { createFaqStructuredData } from '@/lib/structured-data'
import { getHomeViewModel } from '@/lib/home-content'
import { site } from '@/lib/site'
import { shelfCategories, shelfGames } from '@/lib/home-shelf-content'
import {
  officialActivityNote,
  officialActivityStanding,
  officialLead,
  officialNewsFallback,
  officialOshiSpotlight,
  officialProfileRows,
  officialProfileTags,
  officialTickerFallback,
  officialWorkPillars,
} from '@/lib/official-content'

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

const contactTopics = ['開発相談', 'お仕事', 'コラボ', '取材・登壇'] as const

const officialMenu = [
  { id: 'news', en: 'NEWS', ja: 'お知らせ' },
  { id: 'profile', en: 'PROFILE', ja: 'プロフィール' },
  { id: 'works', en: 'WORKS', ja: '活動' },
  { id: 'contents', en: 'CONTENTS', ja: '好きなもの' },
  { id: 'activity', en: 'ACTIVITY', ja: '活動記録' },
] as const

/** A section head in the official-site grammar (案P): a large
 *  English word in blue with a soft shadow, a Japanese pill, two
 *  diamonds and a striped underline — the same ceremony for every
 *  section, as on an anime / VTuber official site. */
function OfficialHead({ en, ja, titleId }: { en: string; ja: string; titleId: string }) {
  return (
    <header className="of-head" data-reveal>
      {/* The row must stay a <div>: an <h2> inside a <p> is
          invalid nesting — the HTML parser closes the <p> before
          the heading and leaves an empty <p> behind, so the
          served DOM cannot match the client tree and hydration
          fails (React #418), making React rebuild the whole
          document. Measured on the first 案P build: every
          section head carried the defect. */}
      <div className="of-head-row">
        <span className="of-head-en" aria-hidden="true">
          {en}
        </span>
        <h2 className="of-head-pill" id={titleId}>
          {ja}
        </h2>
      </div>
      <p className="of-head-deco" aria-hidden="true">
        <span className="of-head-diamond" />
        <span className="of-head-diamond" />
        <span className="of-head-stripe" />
      </p>
    </header>
  )
}

function StripeBar() {
  return <div className="of-stripe-bar" aria-hidden="true" />
}

/** The LATEST ticker: CMS items when the CMS has any, the
 *  standing lines otherwise. The list is duplicated once for the
 *  seamless loop; the duplicate is aria-hidden. Hover pauses. */
function LatestTicker({ items }: { items: readonly string[] }) {
  const lines = items.length > 0 ? items : officialTickerFallback
  return (
    <div className="of-ticker" aria-label="最新情報">
      <span className="of-ticker-label">LATEST</span>
      <div className="of-ticker-track">
        {[0, 1].map((copy) => (
          <p className="of-ticker-copy" key={copy} aria-hidden={copy === 1}>
            {lines.map((line, index) => (
              <span key={index}>
                {line} <span className="of-ticker-star">✦</span>
              </span>
            ))}
          </p>
        ))}
      </div>
    </div>
  )
}

export default async function HomePage() {
  const home = await getHomeViewModel()

  // The top page features ivRooom only (Issue #238): other works
  // stay published on /works and in the CMS — they are simply not
  // showcased on the landing page while they are still growing.
  const featuredWorks = home.works.filter((work) => work.title.includes('ivRooom'))
  const topWorks = featuredWorks.length > 0 ? featuredWorks : home.works
  const mainWork = topWorks[0]

  const tickerItems = [
    ...home.activity.map((item) => `［${item.label}］${item.title}`),
    ...home.writing.map((item) => `［${item.label}］${item.title}`),
    ...home.schedule.map((item) => `［SCHEDULE］${item.title}`),
  ]

  return (
    <main id="main-content" className="of-page">
      <OpBootScript />
      <OpIntro />
      <OfficialMotion />

      {/* OFFICIAL MENU — the mock's header menu, realised as the
          home's own bar (the shared site header above it keeps
          the route links for the whole site). */}
      <nav className="of-menu" aria-label="公式サイトメニュー">
        <a className="of-menu-logo" href="#top">
          いゔる。<span>OFFICIAL SITE</span>
        </a>
        <ul className="of-menu-list">
          {officialMenu.map((item) => (
            <li key={item.id}>
              <a href={`#${item.id}`}>
                {item.en}
                <small>{item.ja}</small>
              </a>
            </li>
          ))}
          <li>
            <a className="of-menu-cta" href="#links">
              LINKS
            </a>
          </li>
        </ul>
      </nav>

      {/* KV — key visual: the name, the band, the lead and two
          buttons at the left; the original silhouette, her orbit
          ring and the floating chips at the right. Entrance is
          gated on the OP's hand-off (.kv-go) only when the OP
          actually played; otherwise the KV stands finished. */}
      <section className="of-kv" id="top" aria-labelledby="hero-title">
        <span className="of-corner of-corner-tl" aria-hidden="true" />
        <span className="of-corner of-corner-tr" aria-hidden="true" />
        <span className="of-corner of-corner-bl" aria-hidden="true" />
        <span className="of-corner of-corner-br" aria-hidden="true" />
        <div className="of-kv-copy">
          <p className="of-kv-badge of-rise" style={{ '--of-i': 0 } as React.CSSProperties}>
            <span className="of-pulse" aria-hidden="true" />
            OFFICIAL SITE — 公式サイト
          </p>
          <h1
            id="hero-title"
            className="of-kv-name of-rise"
            style={{ '--of-i': 1 } as React.CSSProperties}
          >
            いゔる
            <HeroPeriod />
          </h1>
          <p className="of-kv-band of-rise" style={{ '--of-i': 2 } as React.CSSProperties}>
            FULL STACK DEVELOPER
          </p>
          <p className="of-kv-lead of-rise" style={{ '--of-i': 3 } as React.CSSProperties}>
            {officialLead}
          </p>
          <p className="of-kv-alias of-rise" style={{ '--of-i': 4 } as React.CSSProperties}>
            a.k.a. mizzz（ずーみー）
          </p>
          <div className="of-kv-buttons of-rise" style={{ '--of-i': 5 } as React.CSSProperties}>
            <a className="of-button of-button-primary" href="#profile">
              プロフィールを見る
            </a>
            <a className="of-button" href="#works">
              ivRooom について
            </a>
          </div>
          <ul
            className="of-kv-quick of-rise"
            style={{ '--of-i': 6 } as React.CSSProperties}
            aria-label="クイックメニュー"
          >
            <li>
              <a href="#news">NEWS</a>
            </li>
            <li>
              <a href="#profile">PROFILE</a>
            </li>
            <li>
              <a href="#contents">好きなもの棚</a>
            </li>
            <li>
              <a href="#activity">活動記録</a>
            </li>
            <li>
              <a href="#links">LINKS</a>
            </li>
          </ul>
        </div>
        <div className="of-kv-art of-rise" style={{ '--of-i': 2 } as React.CSSProperties}>
          <div className="of-kv-avatar">
            <Image
              src={site.githubAvatarUrl}
              alt="mizzzのGitHubアイコンに使用しているオリジナルキャラクター"
              width={720}
              height={720}
              priority
              sizes="56px"
            />
          </div>
          <OfficialArt />
          <span className="of-chip of-chip-1">コミュニティ運営中</span>
          <span className="of-chip of-chip-2">推し：綺良々</span>
          <span className="of-chip of-chip-3">ゲームとものづくり</span>
          <span className="of-scroll" aria-hidden="true">
            SCROLL
          </span>
        </div>
      </section>

      <LatestTicker items={tickerItems} />

      {/* NEWS — CMS news first; the standing status cards only
          when the CMS has nothing, so the section never collapses. */}
      <section className="of-section" id="news" aria-labelledby="news-title">
        <OfficialHead en="NEWS" ja="最新情報" titleId="news-title" />
        {home.activity.length > 0 ? (
          <div className="of-news-grid">
            {home.activity.slice(0, 3).map((item) => (
              <article className="of-news-card" key={`${item.label}-${item.title}`} data-reveal>
                <p className="of-news-top">
                  <span className="of-news-tag">{item.label}</span>
                  <span className="of-news-badge">掲載中</span>
                </p>
                <p className="of-news-cat">{item.label}</p>
                <h3>{item.title}</h3>
                <p className="of-news-body">{item.meta}</p>
                {item.href ? (
                  <a className="of-text-link" href={item.href}>
                    詳しく見る <span aria-hidden="true">→</span>
                  </a>
                ) : null}
              </article>
            ))}
          </div>
        ) : (
          <div className="of-news-grid">
            {officialNewsFallback.map((card) => (
              <article className="of-news-card" key={card.title} data-reveal>
                <p className="of-news-top">
                  <span className="of-news-tag">{card.tag}</span>
                  <span className="of-news-thumb">{card.thumb}</span>
                  <span className="of-news-badge">{card.badge}</span>
                </p>
                <p className="of-news-cat">{card.category}</p>
                <h3>{card.title}</h3>
                <p className="of-news-body">{card.body}</p>
                <a className="of-text-link" href={card.href}>
                  {card.linkLabel} <span aria-hidden="true">→</span>
                </a>
              </article>
            ))}
          </div>
        )}
        <p className="of-guide" data-reveal>
          <span>定番のご案内</span>
          <a href="#profile">まずはプロフィールから →</a>
          <a href="#contents">好きなもの棚を見る →</a>
          <a href="#activity">いまの活動をチェック →</a>
        </p>
      </section>

      <StripeBar />

      {/* PROFILE — the character card at the left (portrait,
          name plate, the typewriter greeting), the introduction
          table at the right, and the oshi spotlight under both.
          The capabilities and the about copy keep their place at
          the bottom of this section (see RECORD.md). */}
      <section className="of-section" id="profile" aria-labelledby="profile-title">
        <OfficialHead en="PROFILE" ja="プロフィール" titleId="profile-title" />
        <div className="of-profile">
          <div className="of-card" data-reveal>
            <p className="of-card-head">
              CHARACTER CARD <span aria-hidden="true">✦✦✦</span> No.01
            </p>
            <div className="of-card-art">
              <OfficialArt />
            </div>
            <p className="of-card-name">
              いゔる。
              <span>FULL STACK DEVELOPER</span>
            </p>
            <Greeting />
          </div>
          <div className="of-profile-main" data-reveal>
            <p className="of-profile-band">メインキャラクター紹介</p>
            <dl className="of-profile-table">
              {officialProfileRows.map((row) => (
                <div className="of-profile-row" key={row.label}>
                  <dt>{row.label}</dt>
                  <dd>
                    {row.chip ? (
                      <span className="of-oshi-chip" data-oshi>
                        {row.value}
                      </span>
                    ) : (
                      row.value
                    )}
                    {row.note ? <small>{row.note}</small> : null}
                  </dd>
                </div>
              ))}
            </dl>
            <ul className="of-profile-tags" aria-label="タグ">
              {officialProfileTags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className="of-spotlight" data-reveal>
          <h3>{officialOshiSpotlight.title}</h3>
          <p>{officialOshiSpotlight.body}</p>
        </div>
        <div className="of-profile-more" data-reveal>
          <div className="of-about-note">
            <p className="of-lead">
              実装することが好きです。設計を理解したうえで手を動かし、小さく公開して、反応と運用から磨き続けます。
            </p>
            <p>
              コード・UI・インフラを別々の成果物として扱わず、「人が使い続けられるか」を境界に考えるのが、自分の開発スタイルです。
            </p>
            <p className="of-stack-line">技術スタック — {toolbox.join(' / ')}</p>
            <p>
              <a className="of-text-link" href="/about">
                プロフィールを見る <span aria-hidden="true">→</span>
              </a>
            </p>
          </div>
          <ul className="of-capabilities" aria-label="What I do">
            {home.capabilities.map((item, index) => (
              <li key={item.title}>
                <span aria-hidden="true">0{index + 1}</span>
                <strong>{item.title}</strong>
                <span>{item.tools}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <StripeBar />

      {/* WORKS — ivRooom alone: the banner carries the work's own
          CMS copy, the three pillars say what the community does,
          and the foot band states the standing operation. */}
      <section className="of-section" id="works" aria-labelledby="works-title">
        <OfficialHead en="WORKS" ja="活動・実績" titleId="works-title" />
        {mainWork ? (
          <>
            <article className="of-work-banner" data-reveal>
              <div className="of-work-banner-copy">
                <p className="of-work-kicker">MAIN WORK — 主な活動</p>
                <h3 className="of-work-title">{mainWork.title}</h3>
                <p className="of-work-summary">{mainWork.summary}</p>
                <p className="of-work-pills" aria-hidden="true">
                  <span>DISCORD</span>
                  <span>PORTAL</span>
                  <span>MINECRAFT</span>
                </p>
                <p className="of-work-actions">
                  <a className="of-button of-button-primary" href={mainWork.href}>
                    詳しく見る <span aria-hidden="true">↗</span>
                  </a>
                  <span className="of-work-signal">
                    {mainWork.signal}
                    <WorkAchievementMark />
                  </span>
                </p>
              </div>
            </article>
            <div className="of-pillars">
              {officialWorkPillars.map((pillar) => (
                <article className="of-pillar" key={pillar.label} data-reveal>
                  <p className="of-pillar-top">
                    <span className="of-pillar-index">{pillar.index}</span>
                    <span className="of-pillar-label">{pillar.label}</span>
                  </p>
                  <h4>{pillar.title}</h4>
                  <p>{pillar.body}</p>
                  <p className="of-pillar-tags">
                    {pillar.tags.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </p>
                </article>
              ))}
            </div>
            <p className="of-work-foot" data-reveal>
              <span>運営中 — Discord／ポータル／Minecraft サーバー</span>
              <span>詳しい参加方法はコミュニティ側の案内をご確認ください</span>
            </p>
            <p className="of-works-note" data-reveal>
              ほかの制作物は、育て中。公開できるようになったものから、ここに載せていきます。
              <a className="of-text-link" href="/works">
                Works をすべて見る <span aria-hidden="true">→</span>
              </a>
            </p>
          </>
        ) : null}
      </section>

      <StripeBar />

      {/* CONTENTS — the shelf of favourites: a goods-shelf grid
          and its detail panel. The theater still opens from the
          header of this section, on the item being read. */}
      <section className="of-section" id="contents" aria-labelledby="contents-title">
        <OfficialHead en="CONTENTS" ja="好きなもの棚" titleId="contents-title" />
        <div className="of-contents-head" data-reveal>
          <p className="of-contents-label">FAVORITE SHELF — 全10項目</p>
          <TheaterLaunchButton />
        </div>
        <OfficialShelf games={shelfGames} categories={shelfCategories} />
        <p className="of-shelf-note">中身の詳しいラインナップは、また今度。まずはカテゴリだけ。</p>
        <PlayCorner />
      </section>

      <StripeBar />

      {/* ACTIVITY — the standing board of ongoing activities;
          dated CMS schedule items, when they exist, stand at the
          top of the timeline with their real dates. */}
      <section className="of-section" id="activity" aria-labelledby="activity-title">
        <OfficialHead en="ACTIVITY" ja="活動記録" titleId="activity-title" />
        <div className="of-activity" data-reveal>
          <p className="of-activity-head">
            いまの活動
            <span className="of-ongoing">
              <span className="of-pulse" aria-hidden="true" />
              ONGOING
            </span>
          </p>
          <ol className="of-timeline">
            {home.schedule.map((item) => (
              <li key={`${item.label}-${item.title}`}>
                <span className="of-timeline-when">{item.label}</span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.meta}</p>
                </div>
                <span className="of-timeline-tag">日程</span>
              </li>
            ))}
            {officialActivityStanding.map((entry) => (
              <li key={entry.title}>
                <span className="of-timeline-when">
                  {entry.when}
                  {entry.badge ? <span className="of-timeline-badge">{entry.badge}</span> : null}
                </span>
                <div>
                  <h3>{entry.title}</h3>
                  <p>{entry.body}</p>
                </div>
                <span className="of-timeline-tag">{entry.tag}</span>
              </li>
            ))}
          </ol>
          <div className="of-places">
            <p className="of-places-title">定番の居場所</p>
            <ul>
              <li>
                <a href="#works">
                  <strong>Discord コミュニティ</strong>
                  <span>日々の活動と話題の中心</span>
                </a>
              </li>
              <li>
                <a href="#works">
                  <strong>メンバーポータル</strong>
                  <span>Web 側から支える仕組み</span>
                </a>
              </li>
              <li>
                <a href="#works">
                  <strong>Minecraft サーバー</strong>
                  <span>みんなで遊べる場所</span>
                </a>
              </li>
            </ul>
          </div>
          <p className="of-activity-note">{officialActivityNote}</p>
        </div>
      </section>

      <StripeBar />

      {/* FAQ — the existing accordion and chat, on an
          official-site face (placement decided in RECORD.md:
          between ACTIVITY and CONTACT, where a visitor who has
          read the activity record naturally lands). */}
      <section className="of-section" id="faq" aria-labelledby="faq-title">
        <OfficialHead en="FAQ" ja="よくある質問" titleId="faq-title" />
        <p className="of-lead" data-reveal>
          知りたいことは、ここか、チャットで。わからないときは、フォームからどうぞ。
        </p>
        <div className="of-faq-list" data-reveal>
          {faqEntries.map((entry) => (
            <details key={entry.id} className="of-faq-item">
              <summary>
                <span>{entry.question}</span>
                <i aria-hidden="true" />
              </summary>
              <div className="of-faq-answer">
                {entry.answer.map((line) => (
                  <p key={line}>{line}</p>
                ))}
                {entry.link ? (
                  <a
                    className="of-text-link"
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
        <p className="of-faq-chat" data-reveal>
          チャットでも聞けます。
          <ChatOpenButton>
            チャットを開く <span aria-hidden="true">💬</span>
          </ChatOpenButton>
        </p>
      </section>

      <StripeBar />

      {/* CONTACT — kept compact: the standing invitation, the
          topics and the form CTA, then the socials. */}
      <section className="of-section of-contact" id="contact" aria-labelledby="contact-title">
        <OfficialHead en="CONTACT" ja="お問い合わせ" titleId="contact-title" />
        <p className="of-lead" data-reveal>
          開発のご相談、お仕事、コラボレーション、取材・登壇など。内容が固まっていなくても大丈夫です。
        </p>
        <p className="of-contact-topics" data-reveal>
          {contactTopics.join(' ・ ')}
        </p>
        <p data-reveal>
          <a className="of-button of-button-primary" href="/contact">
            お問い合わせフォームへ <span aria-hidden="true">→</span>
          </a>
        </p>
        {home.socials.length > 0 ? (
          <ul className="of-socials" aria-label="SNS・外部リンク" data-reveal>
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

      {/* LINKS — the blue section: the community, the profile,
          the shelf, and the socials as cards. */}
      <section className="of-section of-links" id="links" aria-labelledby="links-title">
        <OfficialHead en="LINKS" ja="リンク" titleId="links-title" />
        <div className="of-links-grid">
          <article className="of-link-card" data-reveal>
            <h3>ivRooom</h3>
            <p>
              運営しているコミュニティ。Discord を軸に、ポータルと Minecraft
              サーバーを運営しています。
            </p>
            <a className="of-text-link" href="#works">
              WORKS で見る <span aria-hidden="true">→</span>
            </a>
          </article>
          <article className="of-link-card" data-reveal>
            <h3>プロフィール</h3>
            <p>いゔる。の紹介面。肩書きや活動、推しの情報はこちら。</p>
            <a className="of-text-link" href="#profile">
              PROFILE へ <span aria-hidden="true">→</span>
            </a>
          </article>
          <article className="of-link-card" data-reveal>
            <h3>好きなもの棚</h3>
            <p>ゲーム、音楽、アニメ・マンガなど、好きなものを並べた棚。全10項目。</p>
            <a className="of-text-link" href="#contents">
              CONTENTS へ <span aria-hidden="true">→</span>
            </a>
          </article>
          {home.socials.map((social) => (
            <article className="of-link-card" key={social.href} data-reveal>
              <h3>{social.label}</h3>
              <p>{social.handle}</p>
              <a
                className="of-text-link"
                href={social.href}
                rel="noopener noreferrer"
                target="_blank"
              >
                開く <span aria-hidden="true">↗</span>
              </a>
            </article>
          ))}
        </div>
      </section>

      <LatestTicker items={tickerItems} />

      {/* COLOPHON — the mock's navy colophon, as the home's own
          closing block (the shared site footer is hidden on the
          home page only; see RECORD.md). The mock's concept note
          is not carried over. */}
      <section className="of-colophon" aria-label="奥付">
        <p className="of-colophon-brand">
          いゔる。
          <span>FULL STACK DEVELOPER — OFFICIAL SITE</span>
        </p>
        <nav className="of-colophon-nav" aria-label="フッターナビ">
          <a href="#news">NEWS 最新情報</a>
          <a href="#profile">PROFILE プロフィール</a>
          <a href="#works">WORKS 活動・実績</a>
          <a href="#contents">CONTENTS 好きなもの棚</a>
          <a href="#activity">ACTIVITY 活動記録</a>
          <a href="#links">LINKS リンク</a>
        </nav>
        <div className="of-colophon-cols">
          <div>
            <h3>このサイトについて</h3>
            <p>
              ゲームとものづくりが好きな開発者「いゔる。」の公式サイト。プロフィールと主な活動、好きなものをまとめています。
            </p>
          </div>
          <div>
            <h3>主な活動</h3>
            <p>ivRooom の運営・Discord コミュニティ・メンバーポータル・Minecraft サーバー</p>
          </div>
          <div>
            <h3>コンテンツ</h3>
            <p>最新情報・プロフィール・好きなもの棚・活動記録</p>
          </div>
        </div>
        <p className="of-colophon-legal">
          <span>© いゔる。 OFFICIAL SITE</span>
          <span>当サイトに掲載の文章・構成の無断転載を禁じます。</span>
          <a href="#top">ページトップへ ↑</a>
        </p>
      </section>

      <StructuredData data={createFaqStructuredData(faqEntries)} />
      <FaqChat />
      <AchievementToasts />
      <ShelfTheaterMount />
    </main>
  )
}
