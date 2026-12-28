import { initial, play, legal, score, outcome, type Move, type State, value } from './game.ts'
import type { Table } from './cards.ts'
import { random } from './stock.ts'
import { visible } from './previous.ts'

// Only this loop has the unexposed cards. The policy gets a fresh projection
// on each decision. It does not receive the seed, guide or target.
export function plan(t: Table, policy: number | null) {
  // A null policy removes all random variation for the deterministic check.
  const r = policy === null ? () => 0.5 : random(policy)
  let state = initial(t),
    peak = 0
  const moves: Move[] = []
  while (outcome(t, state) === 'playing') {
    const open = visible(t, state)
    const m = choose({ ...open, target: Infinity }, state, r)
    if (!m || moves.length > 240) throw Error('Unresolved decision')
    state = play(t, state, m)
    moves.push(m)
    peak = Math.max(peak, score(t, state))
  }
  return { moves, peak }
}
// Evaluate verdicts after one intervention as well as direct verdicts.
// Value a loan only if another hearing can actually bring it back.
function held(t: Table, s: State) {
  const left = Math.floor(s.docket.length / 2)
  let v = score(t, s) + 3.6 * left
  for (const { id, due } of s.stayed) if (s.heard + left >= due) v += value(t, s, id) * 0.91
  return v
}
function decisions(t: Table, s: State, deep: boolean) {
  const rows: { m: Move; next: State; v: number }[] = []
  const actions = legal(t, s)
  function verdicts(start: State, choices: Move[], first?: Move) {
    for (const v of choices) {
      if (v[0] !== 'rule') continue
      const next = play(t, start, v)
      rows.push({ m: first ?? v, next, v: held(t, next) })
    }
  }
  verdicts(s, actions)
  for (const m of actions) {
    if (m[0] === 'rule' || (!deep && m[0] !== 'plead')) continue
    if (m[0] === 'exchange' && !t.deck[s.docket[m[2] + 2]!]) continue
    const n = play(t, s, m)
    verdicts(n, legal(t, n), m)
  }
  return rows
}
export function choose(t: Table, s: State, r: () => number) {
  const rows = decisions(t, s, true)
  for (const row of rows) row.v += 0.85 * (r() - r())
  rows.sort((a, b) => b.v - a.v)
  let best = -Infinity,
    winner = rows[0]!.m
  for (const row of rows.slice(0, 4)) {
    let v = row.v
    const next = row.next
    if (next.docket.length >= 2 && t.deck[next.docket[0]!] && t.deck[next.docket[1]!]) {
      const replies = decisions(t, next, false)
      v += 0.83 * (Math.max(...replies.map((x) => x.v)) - held(t, next))
    }
    if (v > best) {
      best = v
      winner = row.m
    }
  }
  return winner
}
