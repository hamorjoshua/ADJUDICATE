import assert from 'node:assert/strict'
import { test } from 'node:test'
import { directory } from './faces.ts'
import { outcome } from './game.ts'
import { pledge } from './pledges.ts'
import { ordersFor, person, rosterFor } from './print.ts'
import { challenge, guideFor, offers, replay, restore, tableFor, type Fresh } from './session.ts'

test('all first-print guides still win on their original cards and targets', () => {
  const rows = ordersFor('oak-1')
  assert.equal(rows.length, 192)
  for (const [i, row] of rows.entries()) {
    assert.equal(rosterFor(i, 'oak-1')?.key, row.roster)
    for (const [rank, target] of row.targets.entries()) {
      const mode: Fresh = { ...challenge(i, rank), set: 'oak-1' }
      const t = tableFor(mode)
      assert.equal(t.target, target)
      if (!rank) assert.ok(t.deck.every((c) => !pledge(c)))
      assert.equal(outcome(t, replay(t, guideFor(mode)).at(-1)!), 'won')
    }
  }
})

test('a saved first-print journey keeps its ribbon choices, card text and moves', () => {
  const mode: Fresh = {
    kind: 'journey', edition: 3, set: 'oak-1', order: [0, 6, 21], rank: 3, picks: [1, 2],
  }
  const save = {
    mode,
    moves: [
      ['rule', 0, 'Violet', 0],
      ['rule', 0, 'Violet', -1],
      ['rule', 0, 'Star', 0],
      ['rule', 1, 'Blue', 1],
      ['reopen', 4, 'Blue'],
    ],
  }
  assert.deepEqual(restore(JSON.stringify(save)), save)
  assert.deepEqual(offers(mode, 0), [[0, 'Advocate'], [5, 'Bloc'], [4, 'Writ']])
  assert.deepEqual(offers(mode, 1), [[2, 'Bloc'], [3, 'Registry'], [4, 'Writ']])
  const t = tableFor(mode)
  assert.equal(t.target, 97)
  assert.deepEqual(t.deck[4]!.extra, ['Writ'])
  assert.deepEqual(t.deck[5]!.extra, ['Bloc'])
  const reeve = person(t.deck[0]!)
  assert.equal(reeve.power, 'Registry')
  assert.match(reeve.story, /join his own queue/)
  const firstCast = directory(mode.set)
  assert.ok(firstCast.includes(reeve.design))
  assert.doesNotMatch(firstCast, /pledge|permanently on the first return/)
  assert.match(rosterFor(21, mode.set)!.premise, /The Reeve wants refusals/)
  assert.equal(outcome(t, replay(t, guideFor(mode)).at(-1)!), 'won')
  assert.equal(restore(JSON.stringify({ ...save, mode: { ...mode, edition: 2 } })), null)
})

test('all second-print guides, targets and saves keep their original cast', () => {
  const rows = ordersFor('oak-2')
  assert.equal(rows.length, 192)
  for (const [i, row] of rows.entries()) {
    assert.equal(rosterFor(i, 'oak-2')?.key, row.roster)
    for (const [rank, target] of row.targets.entries()) {
      const mode: Fresh = { ...challenge(i, rank), set: 'oak-2' }
      const t = tableFor(mode)
      const moves = guideFor(mode)
      assert.equal(t.target, target)
      assert.equal(outcome(t, replay(t, moves).at(-1)!), 'won')
      if (rank === 7) assert.deepEqual(restore(JSON.stringify({ mode, moves })), { mode, moves })
    }
  }
  const book = directory('oak-2')
  assert.match(book, /Warden Pike/)
  assert.match(book, /Night schoolmistress/)
  assert.doesNotMatch(book, /Sixpence|Steward badge|data-mark="Herald"/)
  assert.match(directory('oak-1'), /Warden Pike/)
})

test('a second-print run keeps its deals, offers and earned abilities across an update', () => {
  const mode: Fresh = {
    kind: 'journey', edition: 3, set: 'oak-2', order: [0, 6, 21], rank: 3, picks: [1, 2],
  }
  const save = {
    mode,
    moves: [
      ['rule', 0, 'Green', 0], ['rule', 1, null, -1], ['rule', 1, 'Blue', 1],
      ['delay', 5, 0], ['rule', 1, 'Gold', 1], ['plead', 5, 'Blue'],
    ],
  }
  assert.deepEqual(restore(JSON.stringify(save)), save)
  assert.deepEqual(offers(mode, 0), [[0, 'Advocate'], [5, 'Bloc'], [4, 'Mandate']])
  assert.deepEqual(offers(mode, 1), [[2, 'Bloc'], [3, 'Registry'], [4, 'Writ']])
  const t = tableFor(mode)
  assert.equal(t.target, 132)
  assert.deepEqual(t.deck[4]!.extra, ['Writ'])
  assert.deepEqual(t.deck[5]!.extra, ['Bloc'])
  assert.equal(outcome(t, replay(t, guideFor(mode)).at(-1)!), 'won')
})
