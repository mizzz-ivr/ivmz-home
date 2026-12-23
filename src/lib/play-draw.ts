import { gachaPool, omikujiPool } from '@/lib/home-shelf-content'

/**
 * The shared draw (round 31 / v7). The terminal's `gacha` and
 * `omikuji` commands, the shelf play corner and the shelf theater
 * all draw from the same pools through these functions, so one
 * accepted action is always exactly one draw and the picture (the
 * capsule's paper, the opened omikuji) and the log line can show
 * the very same result string and star count. Nothing here is
 * re-rolled by a re-render: callers draw once per accepted action
 * and keep the result in state.
 */

export type GachaResult = {
  /** The pool line verbatim, leading stars included. */
  text: string
  /** Star count parsed from the line's leading ★ run. */
  stars: number
  /** The line with its leading stars and spacing removed. */
  label: string
}

export type OmikujiResult = {
  text: string
  /** The fortune word before the dash (大吉 / 中吉 / …). */
  grade: string
}

function pick<T>(pool: readonly T[]): T {
  return pool[Math.floor(Math.random() * pool.length)]
}

export function drawGacha(): GachaResult {
  const text = pick(gachaPool)
  const stars = text.match(/^★+/)?.[0].length ?? 0
  const label = text.replace(/^★+\s*/, '')
  return { text, stars, label }
}

export function drawOmikuji(): OmikujiResult {
  const text = pick(omikujiPool)
  const grade = text.split(' — ')[0] ?? text
  return { text, grade }
}

/** The oshi stamp's wording: the terminal's `oshi` answer, condensed
 * to what a stamp can carry. Same facts, no new claims. */
export const OSHI_STAMP = '綺良々'
export const OSHI_LINE = '綺良々 ✦ 推しです（原神）'
