/**
 * The shelf theater's ten pictures (round 31 / v7) — one original
 * white-and-blue illustration per shelf item, drawn for this site
 * in the redesign's own palette (white, ice #EDF6FF, the lead blue
 * #124BFF, cobalt #062C9B, ink #071733 and the line blues between).
 * No stock icons, no emoji, no borrowed artwork, and no invented
 * facts: each picture shows only what the item's own registered
 * words already say.
 *
 * Every picture is built in three layers (background / subject /
 * foreground) that the theater shifts by a few pixels against each
 * other for a small depth, and each carries one element marked
 * .th-art-react that answers a tap with a single, item-specific
 * reaction (CSS keyframes, fired once per tap by the theater).
 *
 * The order matches the shelf itself: the six game-shelf items,
 * then the four category-shelf items — the same flat order
 * ShelfLists and the theater share.
 */

const INK = '#22355a'
const FAINT = 'rgba(34, 53, 90, 0.35)'
const ACCENT = '#124bff'
const COBALT = '#062c9b'
const ICE = '#edf6ff'
const LINE = '#b7d2f5'
const SKY = '#7fb2ef'

function Backdrop({ children }: { children?: React.ReactNode }) {
  return (
    <>
      <rect width="320" height="240" fill="#ffffff" />
      <rect y="168" width="320" height="72" fill={ICE} />
      {children}
    </>
  )
}

/** 0 — 原神: the courier's box with its cat-ear hood (the oshi's
 * trade mark, from the site's own words). Tap: the lid pops and a
 * star jumps out. */
function ArtGenshin() {
  return (
    <svg viewBox="0 0 320 240" className="th-art-svg" aria-hidden="true" focusable="false">
      <g className="th-art-l th-art-bg">
        <Backdrop>
          <circle cx="262" cy="52" r="26" fill="none" stroke={LINE} strokeWidth="10" />
          <circle cx="52" cy="70" r="14" fill="none" stroke={LINE} strokeWidth="7" />
        </Backdrop>
      </g>
      <g className="th-art-l th-art-mid">
        <path
          d="M96 108 q64 -26 128 0 l0 74 l-128 0 Z"
          fill="#ffffff"
          stroke={INK}
          strokeWidth="3"
        />
        <path d="M96 108 q64 -26 128 0" fill="none" stroke={ACCENT} strokeWidth="5" />
        <path d="M160 95 l0 87" stroke={FAINT} strokeWidth="3" />
        <rect
          x="146"
          y="128"
          width="28"
          height="20"
          rx="4"
          fill={ICE}
          stroke={ACCENT}
          strokeWidth="2.5"
        />
        <circle cx="160" cy="138" r="4" fill={ACCENT} />
        <path
          d="M224 150 q34 6 30 30 q-2 14 -16 16"
          fill="none"
          stroke={INK}
          strokeWidth="4"
          strokeLinecap="round"
        />
      </g>
      <g className="th-art-l th-art-fg">
        <g className="th-art-react">
          <path
            d="M104 104 l-14 -30 q-2 -6 5 -5 l26 8 Z"
            fill="#ffffff"
            stroke={INK}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M216 104 l14 -30 q2 -6 -5 -5 l-26 8 Z"
            fill="#ffffff"
            stroke={INK}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M160 44 l4.4 9.8 10.7 1.2 -7.9 7.3 2.1 10.5 -9.3 -5.2 -9.3 5.2 2.1 -10.5 -7.9 -7.3 10.7 -1.2 Z"
            fill={ACCENT}
          />
        </g>
        <circle cx="70" cy="196" r="5" fill={SKY} />
        <circle cx="252" cy="200" r="4" fill={ACCENT} />
      </g>
    </svg>
  )
}

/** 1 — 崩壊：スターレイル: a rail arc over a ringed planet. Tap:
 * the little train runs the arc once. */
function ArtStarRail() {
  return (
    <svg viewBox="0 0 320 240" className="th-art-svg" aria-hidden="true" focusable="false">
      <g className="th-art-l th-art-bg">
        <Backdrop>
          <circle cx="56" cy="56" r="4" fill={SKY} />
          <circle cx="96" cy="34" r="3" fill={ACCENT} />
          <circle cx="282" cy="96" r="3" fill={SKY} />
          <circle cx="252" cy="30" r="22" fill="none" stroke={LINE} strokeWidth="8" />
          <ellipse
            cx="252"
            cy="30"
            rx="38"
            ry="10"
            fill="none"
            stroke={SKY}
            strokeWidth="3"
            transform="rotate(-14 252 30)"
          />
        </Backdrop>
      </g>
      <g className="th-art-l th-art-mid">
        <path d="M-10 190 Q160 96 330 178" fill="none" stroke={INK} strokeWidth="4" />
        <path d="M-10 202 Q160 108 330 190" fill="none" stroke={FAINT} strokeWidth="3" />
        {[36, 92, 148, 204, 260].map((x, i) => (
          <line
            key={x}
            x1={x}
            y1={178 - i * 6}
            x2={x + 6}
            y2={192 - i * 6}
            stroke={FAINT}
            strokeWidth="3"
          />
        ))}
      </g>
      <g className="th-art-l th-art-fg">
        <g className="th-art-react">
          <rect
            x="118"
            y="104"
            width="86"
            height="34"
            rx="14"
            fill="#ffffff"
            stroke={INK}
            strokeWidth="3"
          />
          <rect x="130" y="114" width="14" height="12" rx="3" fill={ACCENT} />
          <rect x="150" y="114" width="14" height="12" rx="3" fill={SKY} />
          <rect x="170" y="114" width="14" height="12" rx="3" fill={SKY} />
          <path d="M118 122 q-14 2 -16 12 l16 2 Z" fill={ICE} stroke={INK} strokeWidth="2.5" />
          <circle cx="138" cy="142" r="6" fill={INK} />
          <circle cx="184" cy="142" r="6" fill={INK} />
        </g>
      </g>
    </svg>
  )
}

/** 2 — ゼンレスゾーンゼロ: a hollow ring over the skyline, signal
 * bars in front. Tap: the bars bounce up in sequence. */
function ArtZZZ() {
  return (
    <svg viewBox="0 0 320 240" className="th-art-svg" aria-hidden="true" focusable="false">
      <g className="th-art-l th-art-bg">
        <Backdrop>
          <g fill={ICE} stroke={LINE} strokeWidth="2">
            <rect x="18" y="96" width="34" height="72" />
            <rect x="58" y="76" width="28" height="92" />
            <rect x="238" y="84" width="30" height="84" />
            <rect x="274" y="104" width="30" height="64" />
          </g>
        </Backdrop>
      </g>
      <g className="th-art-l th-art-mid">
        <circle cx="160" cy="112" r="56" fill="none" stroke={INK} strokeWidth="10" />
        <circle
          cx="160"
          cy="112"
          r="56"
          fill="none"
          stroke={ACCENT}
          strokeWidth="10"
          strokeDasharray="120 232"
          strokeLinecap="round"
          transform="rotate(-40 160 112)"
        />
        <circle cx="160" cy="112" r="38" fill="none" stroke={LINE} strokeWidth="3" />
      </g>
      <g className="th-art-l th-art-fg">
        <g className="th-art-react">
          <rect x="118" y="176" width="14" height="22" rx="3" fill={SKY} />
          <rect x="140" y="166" width="14" height="32" rx="3" fill={ACCENT} />
          <rect x="162" y="156" width="14" height="42" rx="3" fill={COBALT} />
          <rect x="184" y="146" width="14" height="52" rx="3" fill={ACCENT} />
        </g>
      </g>
    </svg>
  )
}

/** 3 — VALORANT: a store tag under a crosshair (the daily store
 * check). Tap: the crosshair locks on. */
function ArtValorant() {
  return (
    <svg viewBox="0 0 320 240" className="th-art-svg" aria-hidden="true" focusable="false">
      <g className="th-art-l th-art-bg">
        <Backdrop>
          <circle cx="52" cy="52" r="18" fill="none" stroke={LINE} strokeWidth="7" />
          <circle cx="276" cy="66" r="10" fill="none" stroke={LINE} strokeWidth="5" />
        </Backdrop>
      </g>
      <g className="th-art-l th-art-mid">
        <path
          d="M96 78 l62 -14 l14 62 l-92 62 l-40 -40 Z"
          fill="#ffffff"
          stroke={INK}
          strokeWidth="3"
          strokeLinejoin="round"
          transform="rotate(8 130 110)"
        />
        <circle cx="112" cy="98" r="7" fill="none" stroke={ACCENT} strokeWidth="3" />
        <rect
          x="128"
          y="118"
          width="52"
          height="8"
          rx="4"
          fill={FAINT}
          transform="rotate(8 130 110)"
        />
        <rect
          x="122"
          y="136"
          width="38"
          height="8"
          rx="4"
          fill={FAINT}
          transform="rotate(8 130 110)"
        />
      </g>
      <g className="th-art-l th-art-fg">
        <g className="th-art-react">
          <circle cx="216" cy="140" r="34" fill="none" stroke={ACCENT} strokeWidth="4" />
          <line
            x1="216"
            y1="92"
            x2="216"
            y2="116"
            stroke={ACCENT}
            strokeWidth="4"
            strokeLinecap="round"
          />
          <line
            x1="216"
            y1="164"
            x2="216"
            y2="188"
            stroke={ACCENT}
            strokeWidth="4"
            strokeLinecap="round"
          />
          <line
            x1="168"
            y1="140"
            x2="192"
            y2="140"
            stroke={ACCENT}
            strokeWidth="4"
            strokeLinecap="round"
          />
          <line
            x1="240"
            y1="140"
            x2="264"
            y2="140"
            stroke={ACCENT}
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle cx="216" cy="140" r="4.5" fill={COBALT} />
        </g>
      </g>
    </svg>
  )
}

/** 4 — Minecraft: stacked cubes, played from the operator's side.
 * Tap: the top cube drops in and settles. */
function ArtMinecraft() {
  return (
    <svg viewBox="0 0 320 240" className="th-art-svg" aria-hidden="true" focusable="false">
      <g className="th-art-l th-art-bg">
        <Backdrop>
          <path
            d="M28 60 q14 -16 30 -6 q20 -12 30 4 q14 2 10 14 l-72 0 q-10 -6 2 -12"
            fill={ICE}
            stroke={LINE}
            strokeWidth="2"
          />
          <path
            d="M228 44 q12 -13 25 -5 q16 -10 25 3 q11 2 8 11 l-59 0 q-8 -5 1 -9"
            fill={ICE}
            stroke={LINE}
            strokeWidth="2"
          />
        </Backdrop>
      </g>
      <g className="th-art-l th-art-mid">
        <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
          <path d="M104 168 l42 -22 l42 22 l-42 22 Z" fill="#ffffff" />
          <path d="M104 168 l0 34 l42 22 l0 -34 Z" fill={ICE} />
          <path d="M188 168 l0 34 l-42 22 l0 -34 Z" fill="#dceeff" />
          <path
            d="M188 168 l42 -22 l42 22 l-42 22 Z"
            fill="#ffffff"
            transform="translate(-42 26)"
          />
          <path d="M146 194 l0 34 l42 22 l0 -34 Z" fill={ICE} transform="translate(-42 26)" />
          <path d="M230 194 l0 34 l-42 22 l0 -34 Z" fill="#dceeff" transform="translate(-42 26)" />
        </g>
        <circle cx="146" cy="179" r="4" fill={ACCENT} />
        <circle cx="230" cy="205" r="4" fill={SKY} />
      </g>
      <g className="th-art-l th-art-fg">
        <g className="th-art-react">
          <path
            d="M139 74 l42 -22 l42 22 l-42 22 Z"
            fill="#ffffff"
            stroke={INK}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M139 74 l0 30 l42 22 l0 -30 Z"
            fill={ICE}
            stroke={INK}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M223 74 l0 30 l-42 22 l0 -30 Z"
            fill="#dceeff"
            stroke={INK}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle cx="181" cy="85" r="5" fill={ACCENT} />
        </g>
      </g>
    </svg>
  )
}

/** 5 — コミュニティ運営と発信: little servers standing on a cloud,
 * their lamps blinking. Tap: the period hops across the lamps. */
function ArtCommunity() {
  return (
    <svg viewBox="0 0 320 240" className="th-art-svg" aria-hidden="true" focusable="false">
      <g className="th-art-l th-art-bg">
        <Backdrop>
          <circle cx="46" cy="48" r="4" fill={SKY} />
          <circle cx="282" cy="42" r="4" fill={ACCENT} />
        </Backdrop>
      </g>
      <g className="th-art-l th-art-mid">
        <g stroke={INK} strokeWidth="3">
          <rect x="66" y="84" width="52" height="86" rx="8" fill="#ffffff" />
          <rect x="134" y="64" width="52" height="106" rx="8" fill="#ffffff" />
          <rect x="202" y="92" width="52" height="78" rx="8" fill="#ffffff" />
        </g>
        <g fill={ICE}>
          <rect x="76" y="96" width="32" height="10" rx="3" />
          <rect x="76" y="116" width="32" height="10" rx="3" />
          <rect x="144" y="76" width="32" height="10" rx="3" />
          <rect x="144" y="96" width="32" height="10" rx="3" />
          <rect x="144" y="116" width="32" height="10" rx="3" />
          <rect x="212" y="104" width="32" height="10" rx="3" />
          <rect x="212" y="124" width="32" height="10" rx="3" />
        </g>
        <circle className="th-lamp" cx="98" cy="146" r="4.5" fill={ACCENT} />
        <circle className="th-lamp th-lamp-b" cx="166" cy="140" r="4.5" fill={ACCENT} />
        <circle className="th-lamp th-lamp-c" cx="234" cy="148" r="4.5" fill={SKY} />
        <path
          d="M40 196 q30 -22 58 -8 q14 -20 40 -12 q24 -14 44 0 q26 -10 42 8 q30 -8 44 12 q14 4 8 14 l-244 0 q-8 -8 8 -14"
          fill={ICE}
          stroke={LINE}
          strokeWidth="2"
        />
      </g>
      <g className="th-art-l th-art-fg">
        <circle
          className="th-art-react"
          cx="92"
          cy="52"
          r="11"
          fill="none"
          stroke={ACCENT}
          strokeWidth="6"
        />
      </g>
    </svg>
  )
}

/** 6 — 好きな音楽: a clear record, the period running in its
 * groove. Tap: the record turns once. */
function ArtMusic() {
  return (
    <svg viewBox="0 0 320 240" className="th-art-svg" aria-hidden="true" focusable="false">
      <g className="th-art-l th-art-bg">
        <Backdrop>
          <path
            d="M36 52 q6 10 0 20 M52 46 q8 14 0 26"
            stroke={LINE}
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
          />
        </Backdrop>
      </g>
      <g className="th-art-l th-art-mid">
        <g className="th-art-react">
          <circle cx="150" cy="122" r="76" fill="#f4faff" stroke={INK} strokeWidth="3" />
          <circle cx="150" cy="122" r="62" fill="none" stroke={LINE} strokeWidth="2" />
          <circle cx="150" cy="122" r="50" fill="none" stroke={LINE} strokeWidth="2" />
          <circle cx="150" cy="122" r="38" fill="none" stroke={LINE} strokeWidth="2" />
          <circle cx="150" cy="122" r="24" fill={ICE} stroke={ACCENT} strokeWidth="2.5" />
          <circle cx="150" cy="122" r="4" fill={COBALT} />
          <circle cx="188" cy="88" r="8" fill="none" stroke={ACCENT} strokeWidth="5" />
        </g>
      </g>
      <g className="th-art-l th-art-fg">
        <path
          d="M252 40 l0 66 q0 10 -10 12"
          fill="none"
          stroke={INK}
          strokeWidth="5"
          strokeLinecap="round"
        />
        <circle cx="252" cy="40" r="9" fill="#ffffff" stroke={INK} strokeWidth="3" />
        <path d="M240 116 l14 20" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      </g>
    </svg>
  )
}

/** 7 — アニメ・マンガ: two manga panels and a speech balloon.
 * Tap: the page corner turns. */
function ArtAnime() {
  return (
    <svg viewBox="0 0 320 240" className="th-art-svg" aria-hidden="true" focusable="false">
      <g className="th-art-l th-art-bg">
        <Backdrop>
          <circle cx="278" cy="48" r="16" fill="none" stroke={LINE} strokeWidth="6" />
        </Backdrop>
      </g>
      <g className="th-art-l th-art-mid">
        <g fill="#ffffff" stroke={INK} strokeWidth="3">
          <rect x="52" y="52" width="96" height="128" rx="6" />
          <rect x="160" y="52" width="108" height="60" rx="6" />
          <rect x="160" y="122" width="108" height="58" rx="6" />
        </g>
        <circle cx="100" cy="104" r="22" fill="none" stroke={ACCENT} strokeWidth="7" />
        <path
          d="M66 156 q34 -18 68 0"
          fill="none"
          stroke={SKY}
          strokeWidth="4"
          strokeLinecap="round"
        />
        <rect x="176" y="70" width="60" height="7" rx="3.5" fill={FAINT} />
        <rect x="176" y="84" width="44" height="7" rx="3.5" fill={FAINT} />
        <path
          d="M182 152 l14 -14 l10 10 l16 -18"
          fill="none"
          stroke={ACCENT}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <g className="th-art-l th-art-fg">
        <g className="th-art-react">
          <path
            d="M226 196 l34 0 l0 30 q-20 -6 -34 -16 Z"
            fill={ICE}
            stroke={INK}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M226 196 q14 10 34 16" fill="none" stroke={FAINT} strokeWidth="2" />
        </g>
        <path
          d="M64 30 q26 -12 44 2 q-4 16 -22 18 q-18 2 -22 -20"
          fill="#ffffff"
          stroke={INK}
          strokeWidth="2.5"
        />
        <circle cx="86" cy="38" r="4" fill="none" stroke={ACCENT} strokeWidth="3" />
      </g>
    </svg>
  )
}

/** 8 — 配信・動画: a small screen, its play mark and chat lines.
 * Tap: the play mark pulses and a chat line slides in. */
function ArtStream() {
  return (
    <svg viewBox="0 0 320 240" className="th-art-svg" aria-hidden="true" focusable="false">
      <g className="th-art-l th-art-bg">
        <Backdrop>
          <circle cx="42" cy="46" r="4" fill={ACCENT} />
          <circle cx="66" cy="30" r="3" fill={SKY} />
        </Backdrop>
      </g>
      <g className="th-art-l th-art-mid">
        <rect
          x="42"
          y="56"
          width="180"
          height="118"
          rx="12"
          fill="#ffffff"
          stroke={INK}
          strokeWidth="3"
        />
        <rect
          x="42"
          y="56"
          width="180"
          height="118"
          rx="12"
          fill="none"
          stroke={LINE}
          strokeWidth="1.5"
        />
        <circle cx="132" cy="115" r="30" fill={ICE} stroke={ACCENT} strokeWidth="3" />
        <path
          className="th-art-react"
          d="M122 96 l28 19 l-28 19 Z"
          fill={ACCENT}
          strokeLinejoin="round"
        />
        <rect x="58" y="188" width="146" height="7" rx="3.5" fill={LINE} />
        <rect x="58" y="188" width="58" height="7" rx="3.5" fill={ACCENT} />
      </g>
      <g className="th-art-l th-art-fg">
        <g className="th-chat-lines">
          <rect
            x="238"
            y="66"
            width="58"
            height="12"
            rx="6"
            fill={ICE}
            stroke={LINE}
            strokeWidth="1.5"
          />
          <rect
            x="248"
            y="88"
            width="48"
            height="12"
            rx="6"
            fill={ICE}
            stroke={LINE}
            strokeWidth="1.5"
          />
          <rect
            className="th-chat-new"
            x="238"
            y="110"
            width="58"
            height="12"
            rx="6"
            fill="#ffffff"
            stroke={ACCENT}
            strokeWidth="2"
          />
          <rect
            x="238"
            y="132"
            width="40"
            height="12"
            rx="6"
            fill={ICE}
            stroke={LINE}
            strokeWidth="1.5"
          />
        </g>
      </g>
    </svg>
  )
}

/** 9 — PC・ガジェット: a row of keycaps. Tap: the blue key sinks
 * and springs back. */
function ArtGear() {
  return (
    <svg viewBox="0 0 320 240" className="th-art-svg" aria-hidden="true" focusable="false">
      <g className="th-art-l th-art-bg">
        <Backdrop>
          <rect
            x="238"
            y="36"
            width="46"
            height="32"
            rx="6"
            fill="none"
            stroke={LINE}
            strokeWidth="3"
          />
          <line x1="248" y1="48" x2="274" y2="48" stroke={LINE} strokeWidth="3" />
          <line x1="248" y1="57" x2="266" y2="57" stroke={LINE} strokeWidth="3" />
        </Backdrop>
      </g>
      <g className="th-art-l th-art-mid">
        <rect
          x="36"
          y="150"
          width="248"
          height="34"
          rx="10"
          fill={ICE}
          stroke={LINE}
          strokeWidth="2"
        />
        <g stroke={INK} strokeWidth="3">
          <rect x="52" y="92" width="56" height="52" rx="10" fill="#ffffff" />
          <rect x="214" y="92" width="56" height="52" rx="10" fill="#ffffff" />
        </g>
        <rect x="66" y="106" width="28" height="7" rx="3.5" fill={FAINT} />
        <rect x="228" y="106" width="28" height="7" rx="3.5" fill={FAINT} />
        <rect x="66" y="120" width="18" height="7" rx="3.5" fill={FAINT} />
        <rect x="228" y="120" width="18" height="7" rx="3.5" fill={FAINT} />
      </g>
      <g className="th-art-l th-art-fg">
        <g className="th-art-react">
          <rect
            x="133"
            y="86"
            width="56"
            height="52"
            rx="10"
            fill={ACCENT}
            stroke={COBALT}
            strokeWidth="3"
          />
          <circle cx="161" cy="112" r="9" fill="none" stroke="#ffffff" strokeWidth="4.5" />
        </g>
        <path
          d="M96 196 q64 12 128 0"
          fill="none"
          stroke={FAINT}
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>
    </svg>
  )
}

const ARTWORKS: ReadonlyArray<() => React.JSX.Element> = [
  ArtGenshin,
  ArtStarRail,
  ArtZZZ,
  ArtValorant,
  ArtMinecraft,
  ArtCommunity,
  ArtMusic,
  ArtAnime,
  ArtStream,
  ArtGear,
]

/** Stable keys per picture, for the reaction keyframes. */
export const ART_KEYS = [
  'genshin',
  'starrail',
  'zzz',
  'valorant',
  'minecraft',
  'community',
  'music',
  'anime',
  'stream',
  'gear',
] as const

export function ShelfArtwork({ index }: { index: number }) {
  const Art = ARTWORKS[index] ?? ARTWORKS[0]
  return (
    <div className={`th-art th-art-${ART_KEYS[index] ?? 'genshin'}`}>
      <Art />
    </div>
  )
}
