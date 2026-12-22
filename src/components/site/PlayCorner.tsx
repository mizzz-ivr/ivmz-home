'use client'

import { useRef, useState } from 'react'

import { GachaCapsule, OmikujiPaper, OshiStamp } from './DrawPlay'
import { drawGacha, drawOmikuji, type GachaResult, type OmikujiResult } from '@/lib/play-draw'

/**
 * The shelf's play corner (round 31 / v7): the draws now play
 * where they are pressed. The buttons used to dispatch the
 * command to the hero terminal and scroll the page up to it;
 * now gacha drops its capsule here, omikuji opens its paper
 * here, and oshi presses its stamp here — while typing the same
 * commands into the terminal still answers inside the terminal,
 * exactly as before. The draw is shared (lib/play-draw): one
 * press, one draw, and the performed picture and the status log
 * below it carry the same result string. The result stays until
 * the next press.
 */

type PlayState =
  | { kind: 'gacha'; result: GachaResult; run: number }
  | { kind: 'omikuji'; result: OmikujiResult; run: number }
  | { kind: 'oshi'; run: number }
  | null

export function PlayCorner() {
  const [play, setPlay] = useState<PlayState>(null)
  const runRef = useRef(0)

  const run = (kind: 'gacha' | 'omikuji' | 'oshi') => {
    runRef.current += 1
    const run = runRef.current
    if (kind === 'gacha') setPlay({ kind, result: drawGacha(), run })
    else if (kind === 'omikuji') setPlay({ kind, result: drawOmikuji(), run })
    else setPlay({ kind, run })
  }

  return (
    <div className="rd-play" data-reveal>
      <h3>棚の前で、ちょっと遊べます。</h3>
      <p>
        推し引きは、その場でカプセルが開きます。ページ冒頭のターミナルで gacha
        と打っても、同じ抽選が端末の中で返ってきます。
      </p>
      <div className="rd-play-buttons">
        <button type="button" className="terminal-run-button" onClick={() => run('gacha')}>
          $ gacha
        </button>
        <button type="button" className="terminal-run-button" onClick={() => run('omikuji')}>
          $ omikuji
        </button>
        <button type="button" className="terminal-run-button" onClick={() => run('oshi')}>
          $ oshi
        </button>
      </div>
      <div className="rd-play-stage" aria-live="polite">
        {play?.kind === 'gacha' ? (
          <div key={play.run} className="rd-play-result">
            <GachaCapsule result={play.result} />
            <p className="rd-play-log" role="status">
              {play.result.text}
            </p>
          </div>
        ) : play?.kind === 'omikuji' ? (
          <div key={play.run} className="rd-play-result">
            <OmikujiPaper result={play.result} />
            <p className="rd-play-log" role="status">
              {play.result.text}
            </p>
          </div>
        ) : play?.kind === 'oshi' ? (
          <div key={play.run} className="rd-play-result">
            <OshiStamp />
            <p className="rd-play-log" role="status">
              綺良々 ✦ 推しです（原神）。
            </p>
          </div>
        ) : (
          <p className="rd-play-wait">結果はここに出ます。勝手に消えたりはしません。</p>
        )}
      </div>
    </div>
  )
}
