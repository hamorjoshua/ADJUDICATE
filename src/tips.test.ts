import assert from 'node:assert/strict'
import { test } from 'node:test'
import { initial, legal, play } from './game.ts'
import { orders, ordersFor, printed } from './print.ts'
import { boardTips } from './tips.ts'
import { automatic, progress } from './tour.ts'

test('tips are opt-in for existing saves and tolerate corrupt preferences', () => {
  assert.deepEqual(progress(null, false), { off: false, seen: [] })
  for (const raw of [null, 'broken', '{}', '{"off":false,"seen":[1]}'])
    assert.deepEqual(progress(raw, true), { off: true, seen: [] })
  const saved = { off: false, seen: ['goal'] }
  assert.deepEqual(progress(JSON.stringify(saved), true), saved)
  const t = printed(0, 0),
    s = initial(t)
  const tips = boardTips(t, s, legal(t, s), '')
  assert.deepEqual(automatic(tips, saved), tips.slice(1))
  assert.deepEqual(automatic(tips, { ...saved, off: true }), [])
})

test('every opening teaches three steps, later tips appear singly and leave the deal alone', () => {
  for (const [i, order] of orders.entries()) {
    const t = printed(i, 7)
    const prefs = progress(null, false)
    let s = initial(t)
    for (const [n, next] of order.guide.entries()) {
      const before = JSON.stringify(s)
      const all = boardTips(t, s, legal(t, s), '')
      assert.equal(JSON.stringify(s), before)
      assert.doesNotMatch(JSON.stringify(all), /undefined|NaN|key="-1"/)
      assert.equal(new Set(all.map((t) => t.id)).size, all.length)
      const tips = automatic(all, prefs)
      if (!n) {
        assert.equal(tips.length, 3)
        assert.ok(tips[0]!.text.includes(String(t.target)))
      } else assert.ok(tips.length <= 1)
      for (const tip of tips) {
        assert.ok(!prefs.seen.includes(tip.id))
        prefs.seen.push(tip.id)
      }
      s = play(t, s, next)
    }
    const end = boardTips(t, s, legal(t, s), '')
    assert.deepEqual(
      end.map((t) => t.id),
      ['end']
    )
    assert.deepEqual(automatic(end, prefs), [])
  }
})

function tips(n: number, selection = '') {
  // This example tests known positions from the archived Scythe opening.
  const t = printed(0, 7, 'oak-1')
  const s = ordersFor('oak-1')[0]!.guide.slice(0, n).reduce((state, move) => play(t, state, move), initial(t))
  return boardTips(t, s, legal(t, s), selection)
}

test('the grant example uses an actual choice and free seats teach the exception', () => {
  for (const i of orders.keys()) {
    const t = printed(i, 0),
      s = initial(t),
      moves = legal(t, s)
    const steps = boardTips(t, s, moves, '')
    const last = steps.at(-1)!
    if (moves[0]![2] === null) {
      assert.equal(last.id, 'free')
      assert.doesNotMatch(last.text, /Grant/)
    } else {
      const move = moves[Number(last.target.match(/data-key="(\d+)"/)?.[1])]
      assert.equal(move?.[0], 'rule')
      assert.equal(last.id, 'grant')
    }
  }
})

test('lessons match the current dispute and active drawer', () => {
  assert.match(tips(0)[2]!.text, /Guides.*Scythe.*9 voices \(6 base \+ 3 bonus\).*Sister Ash/)
  assert.match(tips(1).find((t) => t.id === 'rights')!.text, /Guides rank first/)
  assert.match(tips(1, 'rank-0-Leaf')[0]!.text, /Drag Foragers.*First brings −1 Voice and Last brings \+2 Voices/)
  assert.equal(tips(4)[1]!.id, 'conflict')
  assert.match(tips(17)[1]!.text, /Woodkin.*Clove/)
  assert.equal(tips(18)[1]!.id, 'waived')
  assert.equal(tips(22, 'interventions')[0]!.id, 'actors')
})
