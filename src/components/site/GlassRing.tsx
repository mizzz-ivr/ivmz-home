/**
 * The glass ring — the site's three-dimensional logotype (round 22).
 *
 * 「いゔる。」の「。」built as a ring of seven thin optical-glass
 * plates. Pure DOM + CSS 3D: each plate carries an annulus face (SVG)
 * and a perpendicular "cut edge" card; the edge cards hold slices of
 * the ivRooom visual, so when HomeMotion's journey progress turns the
 * ring side-on and spreads the plates along its axis, the slices line
 * up into one clear picture — the window the Works visual is seen
 * through. All motion is driven by HomeMotion through CSS custom
 * properties (--j-*); with no JS the ring simply stands in its poster
 * pose, and under reduced motion HomeMotion never starts the journey.
 *
 * The component is presentational only: no hooks, no listeners. It is
 * aria-hidden — the name beside it is the accessible logotype.
 */

export const RING_PLATE_COUNT = 7

/**
 * The ivRooom visual composition: the formal logotype over a glass
 * fragment. Shared by the Works article and by every ring plate's
 * slice, so the picture the plates compose is pixel-for-pixel the
 * picture the Works section shows. No screenshots, no invented
 * numbers — the brand mark, re-cut by the glass.
 */
export function IvRooomVisual() {
  return (
    <div className="rd-iv-visual">
      {/* One composed picture, drawn to be re-cut: a graded field,
          the period redrawn as a ring and cropped by the frame, a
          second arc cropped by the opposite corner, and the glass
          band sweeping the full width. Every vertical seventh of
          the frame carries its own part of the drawing, so the
          ring's cut edges read as slices of this picture — never
          as bare glass — and the slices settle back into exactly
          this composition at the Works window. Abstract brand
          geometry only: no screens, no figures. */}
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
    </div>
  )
}

/** One plate's annulus face: a glass band (r 192–320 in a 660 box)
 *  with a white rim on the lit edges, the deep cobalt #062C9B only on
 *  the thickest far edge, and one soft specular bloom top-left. The
 *  gradient lives in the ring root's shared defs (#rd-glass-band).
 *  The front plate also carries the sweep arc — the one reflection
 *  that runs halfway around the rim and stops, on load and again,
 *  briefly, whenever a terminal command is confirmed. */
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
      <circle
        cx="330"
        cy="330"
        r="256"
        fill="none"
        stroke="rgba(255,255,255,0.35)"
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
        stroke="rgba(6,44,155,0.3)"
        strokeWidth="7"
        strokeDasharray="260 1751"
        strokeDashoffset="-430"
      />
      {/* The hole's lower inner edge carries a soft shadow, the
          thickness cue that separates the near rim from the far. */}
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
              {/* The cut edge: a card standing perpendicular to the
                  face. Its slice of the ivRooom visual is offset by
                  exactly this plate's strip, so the seven slices tile
                  into one picture when the ring turns side-on. */}
              <div className="rd-plate-edge">
                <div className="rd-plate-slice" style={{ left: `${i * -100}%` }}>
                  <IvRooomVisual />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
