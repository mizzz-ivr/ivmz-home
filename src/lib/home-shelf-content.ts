/**
 * Static content for the "好きなもの棚" (shelf) section and the playful
 * terminal commands. There is no CMS collection for the shelf yet, so the
 * personal shelf starts as curated static data (same pattern as
 * faq-content / about-content). Category shelves intentionally stay at
 * category level — no invented titles or product names.
 */
export type ShelfGame = { title: string; note: string }

export const shelfGames: readonly ShelfGame[] = [
  { title: '原神', note: '推しは綺良々。探索PTにも入れるくらいには本気' },
  { title: '崩壊：スターレイル', note: '編成と数値、データ派' },
  { title: 'ゼンレスゾーンゼロ', note: 'アクションと世界観で摂取' },
  { title: 'VALORANT', note: 'ストアチェックが日課' },
  { title: 'Minecraft', note: '遊ぶ側ではなくサーバー運営側' },
  { title: 'コミュニティ運営と発信', note: '技術で作って、データで攻略する。' },
]

export const shelfCategories: readonly ShelfGame[] = [
  { title: '好きな音楽', note: '棚の1段目。ラインナップはまた今度' },
  { title: 'アニメ・マンガ', note: '棚の2段目。ラインナップはまた今度' },
  { title: '配信・動画', note: '棚の3段目。ラインナップはまた今度' },
  { title: 'PC・ガジェット', note: '棚の4段目。ラインナップはまた今度' },
]

export const gachaPool: readonly string[] = [
  '★★★★★ 綺良々 — 推しが来た。これが本命。',
  '★★★★★ ヘルタ — 人形のほうも強い。',
  '★★★★ VALORANTスキンの夢 — ストアで会えたら買うやつ。',
  '★★★★ Minecraftダイヤ一式 — 運営なのに掘りたくなる。',
  '★★★ デイリー消化 — 今日の分はもう終わらせた気分。',
  '★★★ 樹脂使い切り — 無駄なく回せた日の気持ち。',
  '★★ すり抜け — ……次は来る。たぶん。',
  '★ 天井まであと少し — 課金ではなく、根気のほうで。',
]

export const omikujiPool: readonly string[] = [
  '大吉 — 推しが探索で大活躍する日。',
  '大吉 — ビルドが一発で通る日。',
  '中吉 — デイリーがサクッと終わる日。',
  '小吉 — ストアに欲しいスキンが来るかも。',
  '吉 — 小さく公開すると、いい反応が返る日。',
  '末吉 — すり抜けても、次がある日。',
  '凶 — 今日はセーブを多めに。データは正義。',
]

export const commandNotFoundQuips: readonly string[] = [
  '綺良々が配達中に落としたかも。help で一覧が見られます。',
  'まだ開放されてないエリアみたいです。help で行ける場所を確認してね。',
  '探したこと自体が冒険。でも答えは help の中にあります。',
  '404 ならぬ command not found。help なら 200 で返ります。',
  '隠しコマンドかと思った？残念、違いました。',
]
