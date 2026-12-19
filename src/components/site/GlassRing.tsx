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
      <span className="rd-iv-logo">ivRooom</span>
      <svg
        className="rd-iv-frag"
        viewBox="0 0 600 200"
        preserveAspectRatio="xMidYMax slice"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <linearGradient id="rd-iv-band" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#8fb8ff" stopOpacity="0.55" />
            <stop offset="0.55" stopColor="#2e6bff" stopOpacity="0.5" />
            <stop offset="1" stopColor="#a9d6ff" stopOpacity="0.45" />
          </linearGradient>
        </defs>
        <path
          d="M-20 150 C150 90 300 55 620 15 L620 85 C320 118 170 158 -20 212 Z"
          fill="url(#rd-iv-band)"
        />
        <path
          d="M-20 150 C150 90 300 55 620 15"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2"
          strokeOpacity="0.6"
        />
      </svg>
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
        stroke="rgba(6,44,155,0.5)"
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
        stroke="rgba(6,44,155,0.38)"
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
            <stop offset="0.3" stopColor="#c4defc" />
            <stop offset="0.55" stopColor="#e9f5ff" />
            <stop offset="0.8" stopColor="#a8ccf6" />
            <stop offset="1" stopColor="#d6ebff" />
          </linearGradient>
          {/* Alternate plates run a shade deeper, so the stack of
              seven reads as layers instead of one flat donut. */}
          <linearGradient id="rd-glass-band-alt" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#e3f1ff" />
            <stop offset="0.3" stopColor="#9ec2f4" />
            <stop offset="0.55" stopColor="#d5eaff" />
            <stop offset="0.8" stopColor="#7fb2ef" />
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
