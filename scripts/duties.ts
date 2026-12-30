// node scripts/duties.ts [oak-2|oak-4]
// Measure a winning route separately from the effect of choosing its first right.
import type { Table, Trait } from '../src/cards.ts'
import { initial, legal, play, score, type Move } from '../src/game.ts'
import { choose } from '../src/planner.ts'
import { pledgeBonus } from '../src/pledges.ts'
import { visible } from '../src/previous.ts'
import { ordersFor, printed, setID, trait } from '../src/print.ts'
import { random } from '../src/stock.ts'

const set = process.argv[2] ?? setID
if (set !== 'oak-2' && set !== setID) throw Error('Expected oak-2 or ' + setID)
const homes: Record<string, { seated: number; met: number; voices: number }> = {}
const duties: Record<string, { dealt: number; seated: number; present: number; inherited: number; majority: number }> = {}
const comparison: Record<string, { pairs: number; better: number; tied: number; worse: number; delta: number; changed: number }> = {}

// Each pair starts with the same winner and opponent. The planner sees only the
// public cards and uses the same random seed on both sides of the comparison.
function opening(t: Table, first: Move, seed: number) {
  const roll = random(seed)
  let state = play(t, initial(t), first)
  let peak = score(t, state)
  const seats: number[] = []
  for (let i = 0; state.docket.length >= 2; i++) {
    if (i > 240) throw Error('Unresolved opening')
    const m = choose(visible(t, state), state, roll)
    if (m[0] === 'rule') seats.push(state.docket[m[1]]!)
    state = play(t, state, m)
    peak = Math.max(peak, score(t, state))
  }
  return { peak, seats: seats.join() }
}

for (const [i, row] of ordersFor(set).entries()) {
  const t = { ...printed(i, 7, set), target: Infinity }
  let s = initial(t)
  const seen = new Set<number>()
  const gifts = new Set<number>()
  for (const m of row.guide) {
    const before = s
    s = play(t, s, m)
    for (const id of s.chambers) seen.add(id)
    if (Object.keys(s.estates).length > Object.keys(before.estates).length) gifts.add(m[1])
  }
  for (const c of t.deck) {
    const d = duties[trait(c.emblem)] ??= { dealt: 0, seated: 0, present: 0, inherited: 0, majority: 0 }
    d.dealt++
    if (seen.has(c.id)) d.seated++
    if (gifts.has(c.id)) d.inherited++
    if (!s.chambers.includes(c.id)) continue
    d.present++
    const h = homes[trait(c.color)] ??= { seated: 0, met: 0, voices: 0 }
    h.seated++
    const points = pledgeBonus(t, s, c)
    h.voices += points
    if (points) h.met++
  }
  for (const duty of new Set(t.deck.map((c) => c.emblem))) {
    const count = s.chambers.filter((id) => t.deck[id]!.emblem === duty).length
    if (count * 2 > s.chambers.length) duties[trait(duty)]!.majority++
  }
  const moves = legal(t, initial(t))
  for (const [side, c] of t.deck.slice(0, 2).entries()) {
    const grant = (k: Trait) => moves.find((m) => m[0] === 'rule' && m[1] === side && m[2] === k)
    const home = grant(c.color), duty = grant(c.emblem)
    if (!home || !duty) continue
    const seed = 838129 + i * 173 + side
    const a = opening(t, home, seed), b = opening(t, duty, seed)
    const diff = b.peak - a.peak
    const r = comparison[trait(c.emblem)] ??= { pairs: 0, better: 0, tied: 0, worse: 0, delta: 0, changed: 0 }
    r.pairs++
    r.delta += diff
    if (a.seats !== b.seats) r.changed++
    if (diff > 0) r.better++
    else if (diff < 0) r.worse++
    else r.tied++
  }
}
console.log(JSON.stringify({ set, homes, duties, comparison }, null, 2))
