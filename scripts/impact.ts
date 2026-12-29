// Remove just one talent. Keep this beast's pledge, all other rules, and the
// original line of play. An illegal move or a shortfall breaks that line.
import { initial, legal, outcome, play, type Move } from '../src/game.ts'
import type { Table } from '../src/cards.ts'
import { ordersFor, printed, print, setID } from '../src/print.ts'
import { same } from '../src/session.ts'

function wins(t: Table, guide: Move[]) {
  let state = initial(t)
  for (const move of guide) {
    if (outcome(t, state) !== 'playing') break
    if (!legal(t, state).some((option) => same(option, move))) return false
    state = play(t, state, move)
  }
  return outcome(t, state) === 'won'
}

for (const set of ['oak-1', 'oak-2', setID] as const) {
  const report: Record<string, { appearances: number; broken: number }> = {}
  for (const [i, row] of ordersFor(set).entries()) {
    const t = printed(i, 7, set)
    if (!wins(t, row.guide)) throw Error('Invalid guide ' + i)
    for (const card of t.deck) {
      const name = print[card.power!].name
      const counts = report[name] ??= { appearances: 0, broken: 0 }
      counts.appearances++
      const deck = [...t.deck]
      deck[card.id] = { ...card, power: null }
      if (!wins({ ...t, deck }, row.guide)) counts.broken++
    }
  }
  console.log(set)
  console.table(report)
}
