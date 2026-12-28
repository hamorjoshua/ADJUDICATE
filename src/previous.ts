import { ruling, initial, play, score, outcome, legal, type Move, type State } from './game.ts'
import type { Table } from './cards.ts'
import { random } from './stock.ts'
// The decision function only receives a projection of the public board.
// The engine alone advances the actual stack when a move reveals cards.
export function previous(t: Table, policy: number) {
  const r = random(policy)
  const moves: Move[] = []
  let s = initial(t),
    peak = 0
  while (outcome(t, s) === 'playing') {
    const open = visible(t, s)
    const choices = legal(open, s)
    let best = -Infinity,
      winner: Move | undefined
    for (const m of choices) {
      const v = priority(open, s, m) + noise * (r() + r() - 1)
      if (v > best) {
        best = v
        winner = m
      }
    }
    if (!winner || moves.length > 240) throw Error('Unresolved decision')
    moves.push(winner)
    s = play(t, s, winner)
    peak = Math.max(peak, score(t, s))
  }
  return { moves, peak }
}
export function visible(t: Table, s: State): Table {
  const known = new Set([
    ...s.docket.slice(0, 6),
    ...s.chambers,
    ...s.dust,
    ...s.stayed.map((c) => c.id),
    ...Object.values(s.files).flat(),
  ])
  const deck: Table['deck'] = []
  for (const id of known) deck[id] = t.deck[id]!
  return { ...t, deck }
}
// Look through the public hearings only. Estimate the next two winners
// using their face values, without simulating additional interventions.
function forecast(t: Table, s: State, offset: number) {
  const pair = s.docket.slice(offset, offset + 2)
  if (pair.length < 2 || pair.some((id) => !t.deck[id])) return 0
  const { options } = ruling(t, { ...s, docket: pair, skipped: offset === 0 ? s.skipped : null })
  return Math.max(...(options.length ? options.map((c) => pair[c.side]!) : pair).map((i) => t.deck[i]!.value))
}
function priority(t: Table, s: State, m: Move) {
  const n = play(t, s, m)
  let v = score(t, n) - score(t, s)
  if (m[0] === 'rule') return v + 0.63 * forecast(t, n, 0) + 0.32 * forecast(t, n, 2)
  v += forecast(t, n, 0) + 0.63 * forecast(t, n, 2) + 0.32 * forecast(t, n, 4)
  if (m[0] === 'plead') return v + t.deck[m[1]]!.value * 0.92 - 1
  if (m[0] === 'repeal' || m[0] === 'keep')
    return v + Math.min(4, (n.docket.length - s.docket.length) * 1.1) - 1.4
  return v - 1.65
}
const noise = 1.6
