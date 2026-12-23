/**
 * Static content for the official-site home (案P: anime / VTuber
 * official-site grammar, Issue #238). The wording follows the
 * approved concept mock (Space an-p-animegong-shi…, round 3 + OP)
 * verbatim where the mock carried copy; anything time-sensitive
 * (news, schedule, socials, works) still comes from
 * getHomeViewModel() and these constants are only the
 * always-true fallback frame — no invented dates, numbers or
 * schedules. The shelf items themselves stay in
 * home-shelf-content.ts, which remains their source of truth.
 */

export const officialGreeting =
  'こんにちは、いゔる。です。ゲームとものづくりが好きで、コミュニティ「ivRooom」を運営しています。推しは原神の綺良々。よろしくお願いします！'

export const officialLead =
  'ゲームとものづくりが好きな開発者、いゔる。の公式サイト。コミュニティ ivRooom の運営を中心に、遊ぶことと作ることを行き来しています。'

/** The LATEST ticker's standing lines, used when the CMS has no
 *  items to show. Every line is a standing fact, not a dated post. */
export const officialTickerFallback: readonly string[] = [
  '［活動］コミュニティ「ivRooom」運営中',
  '［WORKS］メンバーポータルと Minecraft サーバーを運営しています',
  '［推し］原神の推しは綺良々',
  '［棚］「好きなもの棚」に10項目を掲載中',
  '［PROFILE］肩書きは Full Stack Developer',
]

export type OfficialNewsCard = {
  tag: string
  thumb: string
  badge: string
  category: string
  title: string
  body: string
  linkLabel: string
  href: string
}

/** NEWS fallback cards (状態提示型): shown only when the CMS
 *  returns no news, so the section never collapses into an empty
 *  heading. All three describe standing facts with live badges. */
export const officialNewsFallback: readonly OfficialNewsCard[] = [
  {
    tag: '活動',
    thumb: 'ivRooom',
    badge: '運営中',
    category: 'COMMUNITY',
    title: 'コミュニティ「ivRooom」を運営中',
    body: 'Discord コミュニティを軸に、メンバーポータルと Minecraft サーバーを運営するコミュニティです。活動の中心は WORKS で紹介しています。',
    linkLabel: 'WORKS を見る',
    href: '#works',
  },
  {
    tag: '棚',
    thumb: '全10項目',
    badge: '公開中',
    category: 'CONTENTS',
    title: '「好きなもの棚」を公開中',
    body: '原神、崩壊：スターレイル、VALORANT、Minecraft など、好きなものを10項目の棚に並べました。気になる項目を選ぶと紹介文が開きます。',
    linkLabel: '棚を見に行く',
    href: '#contents',
  },
  {
    tag: '紹介',
    thumb: 'PROFILE',
    badge: '掲載中',
    category: 'ABOUT',
    title: 'プロフィールを掲載しています',
    body: '名前「いゔる。」、肩書き Full Stack Developer。推しは原神の綺良々。プロフィール面では挨拶メッセージも読めます。',
    linkLabel: 'プロフィールへ',
    href: '#profile',
  },
]

export type OfficialProfileRow = {
  label: string
  value: string
  note: string
  /** Rendered as a chip instead of plain text (the oshi row). */
  chip?: boolean
}

export const officialProfileRows: readonly OfficialProfileRow[] = [
  { label: '名前', value: 'いゔる。', note: '' },
  {
    label: '肩書き',
    value: 'Full Stack Developer',
    note: 'Web のフロントエンドからバックエンドまで、ものづくり全般を手がける開発者。',
  },
  {
    label: '活動',
    value: 'コミュニティ「ivRooom」の運営',
    note: 'Discord コミュニティを軸に、メンバーポータルと Minecraft サーバーを運営しています。',
  },
  {
    label: '推し',
    value: '綺良々',
    note: '原神のキャラクター。棚の「原神」の項目でも紹介しています。',
    chip: true,
  },
  {
    label: '好きなこと',
    value: 'ゲームと、コミュニティ運営と発信',
    note: '詳しくは下の「好きなもの棚」（全10項目）へ。',
  },
  {
    label: 'よく遊ぶゲーム',
    value: '原神／崩壊：スターレイル／ゼンレスゾーンゼロ／VALORANT／Minecraft',
    note: '棚の「ゲーム」カテゴリに並んでいるタイトルです。',
  },
]

export const officialProfileTags: readonly string[] = [
  '# ゲーム',
  '# ものづくり',
  '# コミュニティ運営',
  '# ivRooom',
  '# Minecraft',
]

export const officialOshiSpotlight = {
  title: '推しスポットライト — 綺良々（原神）',
  body: 'オープンワールドRPG「原神」のキャラクター。探索とキャラクター集めを楽しむ中で出会った、いちばんの推しです。「好きなもの棚」でも先頭に並んでいます。',
}

export type OfficialWorkPillar = {
  index: string
  label: string
  title: string
  body: string
  tags: readonly string[]
}

/** The three pillars of ivRooom, as the mock's WORKS columns.
 *  These describe what the work's own summary already says
 *  (Discord community, member portal, Minecraft server). */
export const officialWorkPillars: readonly OfficialWorkPillar[] = [
  {
    index: '01',
    label: 'DISCORD',
    title: 'Discord コミュニティ',
    body: '活動の中心になる場所。ゲームの話題や日々のやりとりが集まる、コミュニティの軸です。',
    tags: ['活動の中心', '日々の話題'],
  },
  {
    index: '02',
    label: 'PORTAL',
    title: 'メンバーポータル',
    body: 'メンバーのための Web ポータル。コミュニティの情報や仕組みを Web 側から支えています。',
    tags: ['メンバー向け', 'Web の窓口'],
  },
  {
    index: '03',
    label: 'MINECRAFT',
    title: 'Minecraft サーバー',
    body: 'みんなで遊べる Minecraft サーバーを運営。ゲームの中の居場所づくりも活動の一部です。',
    tags: ['みんなで遊べる', 'サーバー運営中'],
  },
]

export type OfficialActivityEntry = {
  when: string
  badge?: string
  title: string
  body: string
  tag: string
}

/** ACTIVITY's standing board: ongoing activities only — no
 *  dates, no invented schedule. CMS schedule items, when they
 *  exist, are prepended by the page with their real dates. */
export const officialActivityStanding: readonly OfficialActivityEntry[] = [
  {
    when: '常時',
    badge: 'ONGOING',
    title: 'ivRooom のコミュニティ運営',
    body: 'Discord コミュニティを軸に、日々の運営と発信を行っています。',
    tag: 'コミュニティ',
  },
  {
    when: '常時',
    badge: 'ONGOING',
    title: 'メンバーポータルの運営・開発',
    body: 'ivRooom のメンバーポータルを Web 側から支える開発と運営。',
    tag: '開発',
  },
  {
    when: '常時',
    badge: 'ONGOING',
    title: 'Minecraft サーバーの運営',
    body: 'みんなで遊べるサーバーの運営も継続中です。',
    tag: 'ゲーム',
  },
  {
    when: '随時',
    badge: 'ANYTIME',
    title: 'ゲームプレイと好きなもの',
    body: '原神、崩壊：スターレイル、ゼンレスゾーンゼロ、VALORANT など。詳しくは「好きなもの棚」へ。',
    tag: 'プレイ',
  },
]

export const officialActivityNote =
  '※ この面は「活動記録」として、現在行っている活動の範囲で掲載しています。個別の日程はコミュニティ側の案内をご確認ください。'

/** Shelf category labels per item title (mock's categories). */
export const officialShelfCategories: Readonly<Record<string, string>> = {
  原神: 'ゲーム',
  '崩壊：スターレイル': 'ゲーム',
  ゼンレスゾーンゼロ: 'ゲーム',
  VALORANT: 'ゲーム',
  Minecraft: 'ゲーム',
  コミュニティ運営と発信: '活動',
  好きな音楽: '音楽',
  'アニメ・マンガ': 'サブカルチャー',
  '配信・動画': '映像',
  'PC・ガジェット': 'デバイス',
}
