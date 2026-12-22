import { OSHI_LINE, OSHI_STAMP, type GachaResult, type OmikujiResult } from '@/lib/play-draw'

/**
 * The in-place draw performances (round 31 / v7), shared by the
 * shelf theater and the shelf play corner. Until now the play
 * buttons scrolled the page up to the terminal and printed a line
 * of text; now the draw happens where it was pressed:
 *
 *  - gacha: a small capsule machine — the handle turns a quarter,
 *    the chute door rattles, a white-and-blue capsule rolls out,
 *    bounces twice (its shadow shortens only while it lands),
 *    splits at the seam, and the paper with the stars and the
 *    result flies out. About 900ms, silent, and the result stays.
 *  - omikuji: a folded paper opens vertically.
 *  - oshi: a blue stamp comes down and presses its mark.
 *
 * The visuals are aria-hidden; the caller renders the same result
 * string in a status log, so the picture and the log never
 * disagree. The draw itself happens in lib/play-draw, exactly once
 * per accepted press — these components only perform the result
 * they are handed, and re-rendering one never re-rolls.
 */

export function GachaCapsule({ result }: { result: GachaResult }) {
  return (
    <div className="dp-gacha" aria-hidden="true">
      <div className="dp-machine">
        <div className="dp-dome">
          <span className="dp-mini dp-mini-a" />
          <span className="dp-mini dp-mini-b" />
          <span className="dp-mini dp-mini-c" />
        </div>
        <div className="dp-body">
          <span className="dp-handle" />
          <span className="dp-chute" />
        </div>
      </div>
      <div className="dp-drop">
        <span className="dp-shadow" />
        <div className="dp-capsule">
          <span className="dp-cap-top" />
          <span className="dp-cap-bottom" />
        </div>
        <div className="dp-paper">
          <span className="dp-paper-stars">{'★'.repeat(result.stars)}</span>
          <span className="dp-paper-text">{result.label}</span>
        </div>
      </div>
    </div>
  )
}

export function OmikujiPaper({ result }: { result: OmikujiResult }) {
  return (
    <div className="dp-omikuji" aria-hidden="true">
      <div className="dp-fold dp-fold-top">
        <span className="dp-omikuji-grade">{result.grade}</span>
      </div>
      <div className="dp-fold dp-fold-bottom">
        <span className="dp-omikuji-text">{result.text}</span>
      </div>
    </div>
  )
}

export function OshiStamp() {
  return (
    <div className="dp-oshi" aria-hidden="true">
      <div className="dp-stamp-tool">
        <span className="dp-stamp-grip" />
        <span className="dp-stamp-head" />
      </div>
      <div className="dp-stamp-mark">
        <span className="dp-stamp-name">{OSHI_STAMP}</span>
        <span className="dp-stamp-line">{OSHI_LINE}</span>
      </div>
    </div>
  )
}
