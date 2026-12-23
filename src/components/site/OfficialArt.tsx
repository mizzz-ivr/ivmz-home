/**
 * The KV's character art (案P, Issue #238): an original geometric
 * silhouette in the site's white-and-blue palette — long hair with
 * a shine streak, a star hairpin, a small star companion, a ribbon
 * and a pleated dress, standing on a pedestal ring while an orbit
 * ring turns slowly around her. Abstract brand geometry only: no
 * existing character, no likeness, no screenshots. Presentational
 * (aria-hidden); the name beside it is the accessible logotype.
 */
export function OfficialArt() {
  return (
    <div className="of-art" aria-hidden="true">
      <svg className="of-art-orbit" viewBox="0 0 320 380" focusable="false">
        <ellipse
          cx="160"
          cy="200"
          rx="150"
          ry="58"
          fill="none"
          stroke="#b7d2f5"
          strokeWidth="1.5"
          strokeDasharray="3 9"
          transform="rotate(-16 160 200)"
        />
        <circle cx="34" cy="146" r="5" fill="#124bff" />
        <circle cx="292" cy="238" r="4" fill="#ffffff" stroke="#124bff" strokeWidth="1.5" />
      </svg>
      <svg className="of-art-figure" viewBox="0 0 320 380" focusable="false">
        <defs>
          <linearGradient id="of-hair" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2e6bff" />
            <stop offset="1" stopColor="#062c9b" />
          </linearGradient>
          <linearGradient id="of-dress" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#dbeafe" />
          </linearGradient>
        </defs>

        {/* pedestal ring */}
        <ellipse
          cx="160"
          cy="346"
          rx="112"
          ry="15"
          fill="none"
          stroke="#124bff"
          strokeWidth="2.5"
        />
        <ellipse cx="160" cy="346" rx="82" ry="9" fill="none" stroke="#b7d2f5" strokeWidth="1.5" />

        {/* hair, one flowing silhouette behind everything */}
        <path
          d="M160 34 C104 34 84 82 88 128 C90 158 84 196 74 226 C70 240 82 246 92 236 C100 228 104 214 106 200 L106 268 C106 282 120 288 128 278 L132 236 L188 236 L192 278 C200 288 214 282 214 268 L214 200 C216 214 220 228 228 236 C238 246 250 240 246 226 C236 196 230 158 232 128 C236 82 216 34 160 34 Z"
          fill="url(#of-hair)"
        />
        {/* hair shine */}
        <path
          d="M118 62 C104 82 100 104 102 126"
          fill="none"
          stroke="#ffffff"
          strokeWidth="7"
          strokeLinecap="round"
          opacity="0.75"
        />
        <path
          d="M104 148 C102 168 100 186 96 202"
          fill="none"
          stroke="#ffffff"
          strokeWidth="5"
          strokeLinecap="round"
          opacity="0.45"
        />

        {/* face */}
        <circle cx="160" cy="104" r="40" fill="#eff6ff" />
        {/* fringe */}
        <path
          d="M120 100 C122 70 140 58 160 58 C180 58 198 70 200 100 C188 82 172 76 160 76 C148 76 132 82 120 100 Z"
          fill="url(#of-hair)"
        />
        {/* eyes and mouth — a calm, small expression */}
        <circle cx="146" cy="108" r="3.4" fill="#062c9b" />
        <circle cx="174" cy="108" r="3.4" fill="#062c9b" />
        <path
          d="M154 122 Q160 126 166 122"
          fill="none"
          stroke="#062c9b"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="132" cy="118" r="4.5" fill="#b7d2f5" opacity="0.8" />
        <circle cx="188" cy="118" r="4.5" fill="#b7d2f5" opacity="0.8" />

        {/* star hairpin */}
        <path
          d="M204 44 L208.5 56 L221 56.5 L211 64 L214.5 76.5 L204 69.5 L193.5 76.5 L197 64 L187 56.5 L199.5 56 Z"
          fill="#ffffff"
          stroke="#124bff"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* torso and pleated dress */}
        <path
          d="M138 148 L182 148 L190 208 L130 208 Z"
          fill="url(#of-dress)"
          stroke="#124bff"
          strokeWidth="2"
        />
        <path
          d="M130 208 L104 330 C102 342 112 348 124 347 L196 347 C208 348 218 342 216 330 L190 208 Z"
          fill="url(#of-dress)"
          stroke="#124bff"
          strokeWidth="2"
        />
        {[-56, -28, 0, 28, 56].map((dx) => (
          <line
            key={dx}
            x1={160 + dx * 0.36}
            y1="216"
            x2={160 + dx}
            y2="338"
            stroke="#b7d2f5"
            strokeWidth="2"
          />
        ))}
        <line x1="106" y1="330" x2="214" y2="330" stroke="#124bff" strokeWidth="2" />

        {/* ribbon at the collar */}
        <path d="M160 152 L138 140 L140 162 Z" fill="#124bff" />
        <path d="M160 152 L182 140 L180 162 Z" fill="#124bff" />
        <circle cx="160" cy="152" r="6" fill="#062c9b" />

        {/* arms */}
        <path
          d="M138 156 C122 178 114 204 112 228"
          fill="none"
          stroke="#124bff"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <path
          d="M182 156 C198 178 206 204 208 228"
          fill="none"
          stroke="#124bff"
          strokeWidth="7"
          strokeLinecap="round"
        />

        {/* the star companion, floating at her side */}
        <g className="of-art-mini">
          <path
            d="M52 148 L57 161 L71 161.5 L60 169.5 L63.8 183 L52 175.8 L40.2 183 L44 169.5 L33 161.5 L47 161 Z"
            fill="#ffffff"
            stroke="#124bff"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="48" cy="168" r="1.8" fill="#062c9b" />
          <circle cx="56" cy="168" r="1.8" fill="#062c9b" />
        </g>
      </svg>
      <span className="of-art-side">IVMZ OFFICIAL SITE</span>
    </div>
  )
}
