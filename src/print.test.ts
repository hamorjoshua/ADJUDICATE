import { qualifies, stripped } from '../scripts/measure.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { powers } from './cards.ts'
import { initial, legal, outcome, play } from './game.ts'
import { cast, castFor, orders, person, print, rosters, setID } from './print.ts'
import { challenge, guideFor, replay, restore, same, tableFor, type Fresh } from './session.ts'
import { scene, explain } from './stage.ts'
import { directory } from './faces.ts'

test('all 48 beasts have distinct illustrations and pledges, with no near twins', () => {
  assert.equal(cast.length, 48)
  assert.equal(new Set(cast.map((c) => c.key)).size, cast.length)
  assert.equal(new Set(cast.map((c) => c.name)).size, cast.length)
  assert.equal(new Set(cast.map((c) => c.portrait.join())).size, cast.length)
  assert.deepEqual(Object.keys(print).sort(), [...powers].sort())
  const book = directory()
  for (const c of cast) {
    assert.ok(book.includes(c.name) && book.includes(print[c.power].text))
    const [sheet, x, y, h] = c.portrait as [number, number, number, number]
    assert.ok(existsSync('public/art/' + sheet + '.webp') && x >= 0 && x < 3 && y >= 0 && y < h)
    assert.ok(orders.some((r) => r.order.includes(c.key)))
    assert.equal(cast.filter((d) => d.color === c.color && d.pledge === c.pledge).length, 1)
    const old = castFor('oak-2').find((d) => d.key === c.key)!
    assert.deepEqual([c.subject, c.color, c.portrait], [old.subject, old.color, old.portrait])
    for (const d of cast) {
      // Talents now imply the duty. Compare near twins within one home.
      if (d === c || d.power !== c.power || c.color !== d.color) continue
      assert.ok(Math.abs(c.value - d.value) >= 2, c.name + ' and ' + d.name)
    }
  }
  assert.deepEqual(new Set(cast.map((c) => c.power)), new Set(powers))
  for (const home of new Set(cast.map((c) => c.color))) {
    assert.deepEqual(new Set(cast.filter((c) => c.color === home).map((c) => c.emblem)), new Set(['Star', 'Herald', 'Warden', 'Steward', 'Key']))
  }
})

test('each duty owns its talents, and both directories show every beast once', () => {
  const duties = {
    Star: ['Mandate', 'Writ', 'Exchange'],
    Herald: ['Advocate', 'Equity'],
    Warden: ['Priority', 'Headnote', 'Registry'],
    Steward: ['Redress', 'Amnesty'],
    Key: ['Appeal', 'Bloc'],
  }
  assert.equal(new Set(Object.values(duties).flat()).size, powers.length)
  for (const [emblem, abilities] of Object.entries(duties)) {
    const cards = cast.filter((c) => c.emblem === emblem)
    assert.equal(cards.length, ['Herald', 'Steward'].includes(emblem) ? 9 : 10)
    assert.deepEqual(new Set(cards.map((c) => c.power)), new Set(abilities))
  }
  for (const group of ['color', 'emblem'] as const) {
    const book = directory(setID, group)
    assert.equal(book.split('<h3>').length - 1, 5)
    assert.equal(book.split('<details>').length - 1, 48)
    for (const c of cast) assert.equal(book.split('<strong>' + c.name + '</strong>').length - 1, 1)
    assert.doesNotMatch(book, /Warden Pike|Watchers?|Foragers?|\bGuards?\b|undefined/)
  }
})

test('each story gets 24 distinct casts drawn from the whole pack', () => {
  assert.equal(rosters.length, 8)
  assert.equal(orders.length, 192)
  assert.equal(new Set(orders.map((r) => [...r.order].sort().join())).size, orders.length)
  for (const r of rosters) {
    const deals = orders.filter((o) => o.roster === r.key)
    assert.equal(deals.length, 24)
    assert.equal(new Set(deals.flatMap((o) => o.order)).size, cast.length)
    for (const { order } of deals) {
      assert.equal(order.length, 24)
      assert.equal(new Set(order).size, 24)
      const cards = cast.filter((c) => order.includes(c.key))
      assert.equal(cards.length, 24)
      if (r.focus.includes('Steward')) assert.ok(cards.filter((c) => c.emblem === 'Steward').length >= 6)
      for (const c of cards) {
        const peers = cards.filter((d) => d.color === c.pledge || d.emblem === c.pledge)
        assert.ok(peers.some((d) => d !== c), c.name)
        if (c.color === 'Gold') assert.ok(peers.length >= 2, c.name)
      }
      assert.ok(cards.filter((c) => r.focus.includes(c.color) || r.focus.includes(c.emblem)).length >= r.minimum)
    }
  }
})

test('all 192 orders use unchanged cards and all eight ranked guides win', () => {
  for (const [i, row] of orders.entries()) {
    assert.equal(row.targets.length, 8)
    for (const [rank, target] of row.targets.entries()) {
      if (rank) assert.ok(target >= row.targets[rank - 1]! + 3)
      const m = challenge(i, rank)
      const t = tableFor(m)
      assert.equal(t.set, setID)
      assert.equal(t.target, target)
      if (rank === 0) {
        for (const c of t.deck) {
          const { key, color, emblem, value, power } = person(c)
          assert.equal(row.order[c.id], key)
          assert.deepEqual(c, { id: c.id, printKey: key, color, emblem, value, power })
        }
      }
      const moves = guideFor(m)
      const end = replay(t, moves).at(-1)!
      assert.equal(outcome(t, end), 'won')
    }
  }
})

test('every top-rank guide can be played through visible controls with unique card positions', () => {
  for (const [i] of orders.entries()) {
    const mode = challenge(i, 7)
    const t = tableFor(mode)
    const blank = stripped(t)
    const guide = guideFor(mode)
    assert.ok(qualifies(t, guide, orders[i]!.targets[0]!))
    let needsPrint = false
    let s = initial(t)
    for (const move of guide) {
      if (!legal(blank, s).some((m) => same(m, move))) needsPrint = true
      const moves = legal(t, s)
      const key = moves.findIndex((m) => same(m, move))
      const route = `data-action="move" data-key="${key}"`
      const view = scene(t, s, moves, '')
      const ids = [...view.body.matchAll(/data-piece="(c\d+)"/g)].map((m) => m[1])
      assert.equal(new Set(ids).size, ids.length)
      if (!(view.body + (view.dock ?? '')).includes(route)) {
        const sel = move[0] === 'rule' ? 'rank-' + move[1] + '-' + move[2] : 'c' + move[1]
        assert.ok(
          (view.body + (view.dock ?? '')).includes(`data-action="select" data-key="${sel}"`),
          `Missing ${sel} in ${i}`
        )
        const opened = scene(t, s, moves, sel)
        assert.ok(
          opened.dock?.includes(route) || opened.body.includes(`"move":${key},`),
          `Missing ${move} in ${i}`
        )
      }
      assert.doesNotMatch(explain(t, s, move), /undefined|NaN/)
      s = play(t, s, move)
    }
    assert.ok(needsPrint)
    scene(t, s, [], '')
  }
})

test('saves distinguish the print from older deals at the same rules edition', () => {
  const mode = challenge(0)
  const old = challenge(0, 0, mode.edition)
  for (const m of [mode, old]) {
    const save = { mode: m, moves: guideFor(m).slice(0, 3) }
    assert.deepEqual(restore(JSON.stringify(save)), save)
    assert.equal(
      tableFor(m).deck.every((c) => !!c.printKey),
      m === mode
    )
  }
  assert.equal(restore(JSON.stringify({ mode: { ...mode, set: 'bad' }, moves: [] })), null)
})

test('ribbons follow position and never replace a character’s usual talent', () => {
  for (const [i] of orders.entries())
    for (const a of [0, 1, 2])
      for (const b of [0, 1, 2]) {
        const m: Fresh = {
          ...challenge(0, 3),
          kind: 'journey',
          order: [(i + 1) % orders.length, (i + 2) % orders.length, i],
          picks: [a, b],
        }
        const t = tableFor(m)
        assert.equal(t.deck.filter((c) => c.extra).length, 2)
        for (const c of t.deck) {
          assert.equal(c.power, person(c).power)
          assert.ok(!c.extra?.includes(c.power!))
        }
        assert.equal(outcome(t, replay(t, guideFor(m)).at(-1)!), 'won')
      }
})
