/**
 * The glass ring — the site's three-dimensional logotype (round 22;
 * round 24 rework).
 *
 * 「いゔる。」の「。」built as a ring of seven thin optical-glass
 * plates. Pure DOM + CSS 3D: each plate carries an annulus face (SVG)
 * and a perpendicular glass "cut edge" card. The plates carry NO
 * picture: the ivRooom visual exists exactly once, fixed inside the
 * Works frame, and is uncovered there by seven frosted reveal strips
 * (see IvRooomVisual) whose rhythm matches the plates. Earlier rounds
 * let every plate carry a slice of the picture and flew the ring onto
 * the frame; mid-journey that drew the logo twice and dragged it
 * across the Works heading. Now the ring stays glass, fans open
 * beside the player strip, and dissolves while the frame's own
 * strips narrow into light streaks over the single picture.
 *
 * All motion is driven by HomeMotion through CSS custom properties
 * (--j-* on the page, --pl-* per plate); with no JS the ring simply
 * stands in its poster pose and the Works visual stands revealed,
 * and under reduced motion HomeMotion never starts the journey.
 *
 * The component is presentational only: no hooks, no listeners. It is
 * aria-hidden — the name beside it is the accessible logotype.
 */

export const RING_PLATE_COUNT = 7

/**
 * The ivRooom visual composition: the formal logotype over a glass
 * fragment. It lives in exactly one place — the Works article's
 * frame — and is uncovered by the seven frosted reveal strips laid
 * over it, whose narrowing HomeMotion times to the ring's fan.
 * No screenshots, no invented numbers — the brand mark itself.
 */
export function IvRooomVisual() {
  return (
    <div className="rd-iv-visual">
      {/* One composed picture: a graded field, the period redrawn
          as a ring and cropped by the frame, a second arc cropped
          by the opposite corner, and the glass band sweeping the
          full width. Abstract brand geometry only: no screens, no
          figures. */}
      <svg
        className="rd-iv-art"
        viewBox="0 0 600 400"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <linearGradient id="rd-iv-field" x1="0" y1="0" x2="0.7" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.52" stopColor="#e7f1ff" />
            <stop offset="1" stopColor="#c7defc" />
          </linearGradient>
          <linearGradient id="rd-iv-band" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#124bff" />
            <stop offset="0.55" stopColor="#2e6bff" />
            <stop offset="1" stopColor="#38bdf8" />
          </linearGradient>
        </defs>
        <rect width="600" height="400" fill="url(#rd-iv-field)" />
        {/* The editorial diagram (round 29): the three activities
            the work's own description names — Discord, the member
            portal, Minecraft — drawn as one small map of nodes and
            hairlines, so the frame says what the community does,
            not only what it is called. The lines are drawn before
            the band, so where a line runs to the far node it
            passes under the glass band and dims there. Words and
            relations only: no screens, no figures, no counts. */}
        <g stroke="rgba(18,75,255,0.38)" strokeWidth="1.5">
          <line x1="96" y1="88" x2="60" y2="222" />
          <line x1="60" y1="222" x2="486" y2="268" />
          <line x1="96" y1="88" x2="486" y2="268" />
        </g>
        <g fontFamily="sans-serif" fontSize="14" fontWeight="600" fill="#22355a">
          <circle cx="96" cy="88" r="6" fill="#124bff" stroke="#ffffff" strokeWidth="2" />
          <text x="114" y="93">
            Discord
          </text>
          <circle cx="60" cy="222" r="6" fill="#124bff" stroke="#ffffff" strokeWidth="2" />
          <text x="78" y="227">
            メンバーポータル
          </text>
          <circle cx="486" cy="268" r="6" fill="#124bff" stroke="#ffffff" strokeWidth="2" />
          <text x="474" y="254" textAnchor="end">
            Minecraft
          </text>
        </g>
        <circle
          cx="26"
          cy="392"
          r="128"
          fill="none"
          stroke="#7fb2ef"
          strokeOpacity="0.55"
          strokeWidth="20"
        />
        <path
          d="M-20 306 C150 252 330 158 620 66 L620 158 C350 240 180 326 -20 392 Z"
          fill="url(#rd-iv-band)"
          opacity="0.88"
        />
        <path
          d="M-20 306 C150 252 330 158 620 66"
          fill="none"
          stroke="#ffffff"
          strokeWidth="3"
          strokeOpacity="0.8"
        />
        {/* The handover sheen (round 29): as the ring's last arc
            dies at the top-right of the frame, this reflection
            enters along the same band edge — same colours, same
            direction — and runs down to the lower-left, gone by
            the arrival. HomeMotion drives --j-sheen on the
            reveal's yardstick; the CSS default (0) keeps it
            invisible without JS or under reduced motion. The path
            is the band's top edge, reversed. */}
        <path
          className="rd-iv-sheen-under"
          d="M620 66 C330 158 150 252 -20 306"
          fill="none"
          stroke="#124bff"
          strokeWidth="10"
          strokeLinecap="round"
          pathLength={100}
        />
        <path
          className="rd-iv-sheen"
          d="M620 66 C330 158 150 252 -20 306"
          fill="none"
          stroke="#ffffff"
          strokeWidth="4.5"
          strokeLinecap="round"
          pathLength={100}
        />
        <circle
          cx="505"
          cy="92"
          r="84"
          fill="none"
          stroke="#062c9b"
          strokeOpacity="0.28"
          strokeWidth="15"
        />
        <circle
          cx="505"
          cy="92"
          r="84"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.75"
          strokeWidth="3"
        />
        <circle cx="505" cy="92" r="9" fill="#124bff" />
      </svg>
      <span className="rd-iv-logo">ivRooom</span>
      {/* The reveal: seven frosted strips stand over the picture,
          one per ring plate. HomeMotion's --j-reveal narrows them
          in sequence into thin light streaks and then lets them
          fade, so the one picture is uncovered inside its own
          frame — never carried, copied or cross-faded. The CSS
          default (--j-reveal: 1) leaves the picture fully visible
          when JS is off or motion is reduced. */}
      <div className="rd-reveal" aria-hidden="true">
        {Array.from({ length: RING_PLATE_COUNT }, (_, i) => (
          <span className="rd-reveal-strip" key={i} style={{ '--i': i } as React.CSSProperties} />
        ))}
      </div>
    </div>
  )
}

/** One plate's annulus face: a glass band (r 192–320 in a 660 box)
 *  lit in three tiers — a wide transparent ice face, one short
 *  cobalt arc where the light gathers at the lower left, and a thin
 *  pure-white reflection along the top-left rim. The ring is never
 *  lit evenly all the way round. The deep cobalt #062C9B stays on
 *  short arcs only, so no dark glass ever sits behind copy for long.
 *  The gradient lives in the ring root's shared defs (#rd-glass-band).
 *  A second, softer bloom (.rd-plate-hl) is driven per plate by
 *  HomeMotion (--pl-hl), so as the plates tilt in sequence the
 *  reflection walks from plate to plate instead of every plate
 *  wearing the same highlight. The front plate also carries the
 *  sweep arc — the one reflection that runs halfway around the rim
 *  and stops, on load and again, briefly, whenever a terminal
 *  command is confirmed. */
function PlateFace({ sweep = false, alt = false }: { sweep?: boolean; alt?: boolean }) {
  return (
    <svg className="rd-plate-face" viewBox="0 0 660 660" focusable="false">
      <circle
        cx="330"
        cy="330"
        r="256"
        fill="none"
        stroke={alt ? 'url(#rd-glass-band-alt)' : 'url(#rd-glass-band)'}
        strokeWidth="128"
        opacity="0.92"
      />
      {/* Tier 2: the cobalt concentration — a short, deep arc low
          on the left where the studio light gathers in the glass. */}
      <circle
        cx="330"
        cy="330"
        r="256"
        fill="none"
        stroke="rgba(6,44,155,0.3)"
        strokeWidth="128"
        strokeDasharray="250 1358"
        strokeDashoffset="-500"
      />
      <circle
        cx="330"
        cy="330"
        r="256"
        fill="none"
        stroke="rgba(255,255,255,0.5)"
        strokeWidth="128"
        strokeDasharray="620 988"
        strokeDashoffset="-140"
      />
      <circle
        cx="330"
        cy="330"
        r="320"
        fill="none"
        stroke="rgba(255,255,255,0.9)"
        strokeWidth="3"
      />
      <circle
        cx="330"
        cy="330"
        r="192"
        fill="none"
        stroke="rgba(255,255,255,0.8)"
        strokeWidth="3"
      />
      <circle
        cx="330"
        cy="330"
        r="320"
        fill="none"
        stroke="rgba(6,44,155,0.42)"
        strokeWidth="7"
        strokeDasharray="260 1751"
        strokeDashoffset="-430"
      />
      {/* The hole's inner wall: a soft shadow low on the far side
          and a lit lip at the top, the thickness cue that separates
          the near rim from the far. */}
      <circle
        cx="330"
        cy="330"
        r="196"
        fill="none"
        stroke="rgba(18,75,255,0.12)"
        strokeWidth="12"
        strokeDasharray="420 812"
        strokeDashoffset="-405"
      />
      <circle
        cx="330"
        cy="330"
        r="196"
        fill="none"
        stroke="rgba(255,255,255,0.55)"
        strokeWidth="10"
        strokeDasharray="300 932"
        strokeDashoffset="-849"
      />
      <circle
        cx="330"
        cy="330"
        r="192"
        fill="none"
        stroke="rgba(6,44,155,0.24)"
        strokeWidth="7"
        strokeDasharray="300 906"
        strokeDashoffset="-320"
      />
      <ellipse
        cx="240"
        cy="148"
        rx="120"
        ry="38"
        fill="rgba(255,255,255,0.32)"
        transform="rotate(-32 240 148)"
      />
      <ellipse
        className="rd-plate-hl"
        cx="252"
        cy="160"
        rx="150"
        ry="52"
        fill="rgba(255,255,255,0.85)"
        transform="rotate(-32 252 160)"
      />
      {sweep ? (
        <circle
          className="rd-sweep-arc"
          cx="330"
          cy="330"
          r="320"
          fill="none"
          stroke="#ffffff"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="520 1491"
        />
      ) : null}
    </svg>
  )
}

export function GlassRing() {
  return (
    <>
      <GlassRingBody />
      {/* The last rim (round 26): a single deep-cobalt edge that
          outlives the plates as they dissolve. It rides the same
          travel and group rotation as the ring (same CSS vars,
          its own element so the ring's fade never takes it early)
          and HomeMotion's --j-rim shows it only in the handover
          window, so the eye passes from the ring's rim to the
          Works frame's opening strips along one line of light. */}
      <div className="rd-ring-rim" aria-hidden="true">
        <div className="rd-ring-scene">
          <div className="rd-ring-group">
            <div className="rd-rim-plate">
              <svg className="rd-plate-face" viewBox="0 0 660 660" focusable="false">
                {/* Round 29: the rim is drawn as an arc, not the
                    full ellipse. HomeMotion's --j-rim-arc shrinks
                    the drawn fraction toward a short slash centred
                    on the upper right as the handover completes,
                    and --j-rim-tilt (on the plate) settles it to
                    the Works band's own angle, so the ring's last
                    line and the picture's band read as one line of
                    light changing hands. The dash geometry lives
                    in home-redesign.css. */}
                <circle
                  className="rd-rim-arc-320"
                  cx="330"
                  cy="330"
                  r="320"
                  fill="none"
                  stroke="#062c9b"
                  strokeWidth="8"
                  opacity="0.85"
                />
                <circle
                  className="rd-rim-arc-320"
                  cx="330"
                  cy="330"
                  r="320"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="2.5"
                  opacity="0.65"
                />
                <circle
                  className="rd-rim-arc-192"
                  cx="330"
                  cy="330"
                  r="192"
                  fill="none"
                  stroke="#124bff"
                  strokeWidth="5"
                  opacity="0.5"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

function GlassRingBody() {
  return (
    <div className="rd-ring" aria-hidden="true">
      {/* Shared gradient defs for every plate face. */}
      <svg className="rd-ring-defs" width="0" height="0" focusable="false">
        <defs>
          <linearGradient id="rd-glass-band" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f2f9ff" />
            <stop offset="0.3" stopColor="#d7e9fd" />
            <stop offset="0.55" stopColor="#e9f5ff" />
            <stop offset="0.8" stopColor="#c9e0fa" />
            <stop offset="1" stopColor="#d6ebff" />
          </linearGradient>
          {/* Alternate plates run a shade deeper, so the stack of
              seven reads as layers instead of one flat donut. Both
              ramps stay light (round 23): the band's lower-left
              sweep passes behind the terminal's heading copy, and
              no stop may darken that field. */}
          <linearGradient id="rd-glass-band-alt" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#e3f1ff" />
            <stop offset="0.3" stopColor="#c0dbfa" />
            <stop offset="0.55" stopColor="#d5eaff" />
            <stop offset="0.8" stopColor="#aed2f7" />
            <stop offset="1" stopColor="#c2ddfb" />
          </linearGradient>
        </defs>
      </svg>
      <div className="rd-ring-floor" />
      <div className="rd-ring-scene">
        <div className="rd-ring-group">
          {Array.from({ length: RING_PLATE_COUNT }, (_, i) => (
            <div className="rd-plate" key={i} style={{ '--i': i } as React.CSSProperties}>
              <PlateFace sweep={i === RING_PLATE_COUNT - 1} alt={i % 2 === 1} />
              {/* The cut edge: a card of plain glass standing
                  perpendicular to the face. It carries no picture —
                  only a bright streak (.rd-plate-streak) whose turn
                  comes as the fan opens, handing the light over to
                  the Works frame's reveal strips. */}
              <div className="rd-plate-edge">
                <span className="rd-plate-streak" aria-hidden="true" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
