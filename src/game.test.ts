import { test } from 'node:test'
import assert from 'node:assert/strict'
import { initial, legal, play, ruling, score, outcome } from './game.ts'
import { canUndo, tableFor, blank, guideFor, replay } from './session.ts'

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

test('opposing laws permit either verdict and dissent binds the next relevant hearing', () => {
  const t = { ...tableFor(blank()), live: true }
  const s = initial(t)
  s.code = ['Red', 'Key']
  s.files = { Red: [], Key: [] }
  assert.deepEqual(legal(t, s), [
    ['rule', 0, 'Red', -1],
    ['rule', 1, 'Key', -1],
  ])
  const n = play(t, s, ['rule', 0, 'Red', -1])
  assert.equal(n.dissent, 'Key')
  assert.equal(canUndo(t, [s, n]), false)
  assert.deepEqual(
    legal(t, n).filter((m) => m[0] === 'rule'),
    [['rule', 1, 'Key', -1]]
  )
  const verdict = play(t, n, ['rule', 1, 'Key', -1])
  assert.equal(verdict.dissent, null)
  assert.deepEqual(verdict.files.Key, [2])
})
test('a plea lends a winner for two verdicts while repeal burns the winner and releases the file', () => {
  const t = { ...tableFor(blank()), live: true }
  const s = replay(t, [['rule', 0, 'Moon', 0]]).at(-1)!
  const n = play(t, s, ['plead', 0, 'Moon'])
  assert.ok(canUndo(t, [s, n]))
  assert.deepEqual(n.stayed, [{ id: 0, due: 3 }])
  assert.deepEqual(n.files.Moon, [1])
  const one = play(t, n, ['rule', 1, null, -1])
  assert.ok(!one.chambers.includes(0))
  const two = play(t, one, ['rule', 1, 'Moon', -1])
  assert.ok(two.chambers.includes(0))
  assert.deepEqual(two.stayed, [])
  const repealed = play(t, s, ['repeal', 0, 'Moon'])
  assert.equal(repealed.docket.at(-1), 1)
  assert.deepEqual(repealed.dust, [0])
  assert.equal(repealed.files.Moon, undefined)
})

test('the same winner remembers its chosen grounds, including a later repeal', () => {
  const t = { ...tableFor(blank()), live: true }
  t.deck[0]!.power = 'Writ'
  const moon = replay(t, [['rule', 0, 'Moon', 0]]).at(-1)!
  const red = replay(t, [['rule', 0, 'Red', 0]]).at(-1)!
  assert.equal(score(t, moon), 14)
  assert.equal(score(t, red), 8)
  assert.equal(moon.grounds[0], 'Moon')
  moon.chambers.push(2)
  moon.docket.shift()
  const repealed = play(t, moon, ['repeal', 2, 'Moon'])
  assert.equal(repealed.grounds[0], 'Moon')
  assert.equal(score(t, repealed), 8)
})
