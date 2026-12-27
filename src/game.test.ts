import { test } from 'node:test'
import assert from 'node:assert/strict'
import { initial, legal, play, ruling, score, outcome } from './game.ts'
import { tableFor, blank, guideFor, replay } from './session.ts'

test('the same winner creates different obligations over the following hearings', () => {
  const t = tableFor(blank())
  for (const law of ['Red', 'Moon'] as const) {
    let s = play(t, initial(t), ['rule', 0, law, 0])
    assert.equal(score(t, s), 8)
    for (let n = 0; n < 2; n++) s = play(t, s, legal(t, s)[0]!)
    assert.equal(score(t, s), law === 'Red' ? 16 : 20)
    assert.deepEqual(s.files[law], law === 'Red' ? [1, 2, 5] : [1, 3, 4])
  }
})
test('a successful plea with no lower law gives a free verdict and closes the chamber', () => {
  const t = tableFor(blank())
  const s = replay(t, [
    ['rule', 0, 'Moon', 0],
    ['plead', 0, 'Moon'],
  ]).at(-1)!
  assert.equal(s.docket.at(-1), 0)
  assert.deepEqual(legal(t, s), [
    ['rule', 0, null, -1],
    ['rule', 1, null, -1],
  ])
  const next = play(t, s, ['rule', 0, null, -1])
  assert.deepEqual(next.code, ['Moon'])
  assert.deepEqual(next.dust, [3])
  assert.equal(next.skipped, null)
})
test('the seventh hearing releases the Moon file in filing order', () => {
  const t = tableFor(blank())
  const states = replay(t, guideFor(blank()).slice(0, 7))
  const before = states[6]!,
    after = states[7]!
  assert.equal(score(t, before), 34)
  assert.equal(score(t, after), 31)
  assert.deepEqual(after.docket.slice(-3), [1, 3, 4])
  assert.ok(after.dust.includes(5))
  assert.equal(ruling(t, after).law, 'Green')
  assert.ok(!legal(t, after).some((m) => m[0] === 'repeal'))
})
test('a rank change can win immediately and spends Priority once', () => {
  const t = tableFor({ kind: 'single', index: 0, enabled: ['Priority', 'Registry', 'Headnote'] })
  const s = replay(t, [
    ['rule', 0, 'Moon', 0],
    ['rule', 0, 'Moon', -1],
    ['rule', 1, 'Moon', -1],
    ['rule', 0, 'Green', 0],
  ]).at(-1)!
  assert.equal(score(t, s), 27)
  t.target = 30
  const next = play(t, s, ['priority', 2, 1])
  assert.equal(outcome(t, next), 'won')
  assert.deepEqual(next.used, [2])
  assert.equal(score(t, next), 30)
})
test('without pleas or repeals only the first blank docket is winnable', () => {
  // With no interventions or inscriptions, the code and the front serial
  // fully determine future choices. Leave the target open to find the ceiling.
  const best = Array.from({ length: 8 }, (_, index) => {
    const t = tableFor(blank(index))
    t.target = Infinity
    const cache = new Map<string, number>()
    function remaining(s: ReturnType<typeof initial>): number {
      if (s.docket.length < 2) return 0
      const key = [s.docket[0], ...s.code].join('/')
      const known = cache.get(key)
      if (known !== undefined) return known
      let max = 0
      for (const m of legal(t, s))
        if (m[0] === 'rule') max = Math.max(max, t.deck[s.docket[m[1]]!]!.value + remaining(play(t, s, m)))
      cache.set(key, max)
      return max
    }
    return remaining(initial(t))
  })
  assert.deepEqual(best, [64, 79, 68, 77, 55, 80, 78, 70])
  assert.deepEqual(
    best.map((s, i) => s >= tableFor(blank(i)).target),
    [true, false, false, false, false, false, false, false]
  )
})
