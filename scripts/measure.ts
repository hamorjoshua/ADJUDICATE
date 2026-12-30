import { initial, legal, play, ranked, ruling, score, seatable, verdict, type Move } from '../src/game.ts'
import type { Table } from '../src/cards.ts'

export function sample(t: Table, path: Move[], limit: number, ops: Record<string, number> = {}) {
  let s = initial(t),
    peak = 0
  const count = (k: string) => (ops[k] = (ops[k] ?? 0) + 1)
  for (const m of path) {
    if (score(t, s) >= limit) break
    count(m[0])
    if (ranked(t)) {
      const after = play(t, s, m)
      if (m[0] === 'rule') {
        // Rank settled a call in which both beasts had a right.
        if (ruling(t, s).contested) count('outranked')
        // Where the new right goes decides who takes a seat still in view.
        if (m[3] >= 0) {
          const later = Array.from({ length: s.code.length + 1 }, (_, rank) => {
            const next = play(t, s, ['rule', m[1], m[2], rank])
            return [0, 1].map((pair) => verdict(t, next, pair)?.id).join()
          })
          if (new Set(later).size > 1) count('ordered')
        }
      } else if (after.docket.length > 1 && seatable(t, after).join() !== seatable(t, s).join()) count('turned')
    }
    if (m[0] === 'rule') {
      const r = ruling(t, s)
      const sides = new Set(
        legal(t, s)
          .filter((move) => move[0] === 'rule')
          .map((move) => move[1])
      )
      if (sides.size === 1) count('forced')
      if (m[3] >= 0) {
        count('written')
        if (r.claims.some((c) => c.side !== m[1])) {
          count('against')
          if (!r.contested) count('againstSingleSide')
        }
      }
      if (r.contested && !r.preferred) count('disputes')
      if (r.preferred) {
        count('binding')
        if (r.contested) count('bindingConflict')
        if (r.claims[0]!.side !== r.preferred.side) count('reversed')
      }
    }
    s = play(t, s, m)

    peak = Math.max(peak, score(t, s))
  }
  return peak
}
export function stripped(t: Table): Table {
  return { ...t, deck: t.deck.map((c) => ({ ...c, printKey: undefined, power: null, extra: [] })) }
}
export function qualifies(t: Table, path: Move[], low: number) {
  const blank = stripped(t)
  let s = initial(blank)
  for (const m of path) {
    if (!legal(blank, s).some((x) => x.join() === m.join())) break
    s = play(blank, s, m)

    if (score(blank, s) >= low) return false
  }
  return true
}
