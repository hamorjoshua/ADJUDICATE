import { test } from 'node:test'
import assert from 'node:assert/strict'
import { deal, orders, printed } from './print.ts'
import { initial, legal, play, value, type Move } from './game.ts'
import { pledgeBonus, pledgeText } from './pledges.ts'
import { projection } from './voices.ts'
import { face, wording } from './faces.ts'

test('second printing home pledges look at different parts of the same public board', () => {
  // Crook, Brindle, Aunt Bracken, Mire, Bailiff Moss, Clove, Sedge
  const t = deal(['O25', 'O01', 'O37', 'O38', 'O10', 'O11', 'O08', 'O02', 'O03'], Infinity, 'oak-2')
  const s = initial(t)
  s.chambers = [0, 1, 2, 3, 4]
  s.docket = [5, 6, 7, 8]
  const bonuses = () => s.chambers.slice(0, 5).map((id) => pledgeBonus(t, s, t.deck[id]!))
  assert.deepEqual(bonuses(), [0, 0, 0, 0, 0]) // A Wood beast cannot be its own ally.
  s.code = ['Blue', 'Crown', 'Star']
  s.files.Blue = [6]
  s.chambers.push(5)
  s.docket = [7, 8]
  assert.deepEqual(bonuses(), [2, 2, 2, 2, 0])
  s.code = ['Blue', 'Star', 'Crown']
  s.files.Blue.push(s.chambers.pop()!)
  assert.deepEqual(bonuses(), [0, 0, 0, 2, 2])
  assert.ok(legal(t, s).some((m) => m.join() === 'reopen,1,Blue'))
  const result = projection(t, s, ['reopen', 1, 'Blue'])
  assert.deepEqual([1, 3, 4].map((i) => pledgeBonus(t, result.after, t.deck[i]!)), [2, 0, 0])
  assert.match(result.lines.join(' '), /Brindle \+2.*Mire −2.*Bailiff Moss −2/)
})

test('a pledge is shown beside the number, gray or earned, and explained in the drawer', () => {
  for (const i of orders.keys()) {
    for (const c of printed(i, 0).deck.slice(0, 2)) {
      const text = pledgeText(c)!
      assert.match(face(c, 'hero', [], true, true), /class="bonus earned"[^>]*>\+[23]</)
      assert.match(face(c, 'hero', [], true, false), /class="bonus"[^>]*>\+[23]</)
      assert.doesNotMatch(face(c, 'peek'), /class="bonus/)
      assert.ok(wording(c).includes(text.condition))
      assert.match(wording(c, [], true), /Earned now/)
      assert.match(wording(c, [], false), /Not earned now/)
    }
    for (const c of printed(i, 0, 'oak-1').deck) {
      assert.equal(pledgeText(c), undefined)
      assert.doesNotMatch(wording(c), /pledge|permanent voices|first return/)
    }
  }
})

test('a swift lender earns three once, even after two trips, and a ribbon alone pays nothing', () => {
  for (const ribbon of [false, true]) {
    const t = deal(['O02', 'O01', 'O45', 'O36', 'O25', 'O06'], Infinity)
    if (ribbon) {
      t.deck[0]!.power = 'Priority'
      t.deck[0]!.extra = ['Advocate']
    }
    let s = initial(t)
    const moves: Move[] = [
      ['rule', 0, 'Red', 0], ['plead', 0, 'Red'], ['rule', 1, null, -1],
      ['plead', 0, 'Red'], ['rule', 1, null, -1],
    ]
    for (const move of moves) {
      assert.ok(legal(t, s).some((m) => m.join() === move.join()))
      s = play(t, s, move)
      if (move[0] === 'rule' && s.heard > 1) assert.equal(value(t, s, 0), ribbon ? 3 : 6)
    }
  }
})

test('a named successor takes the seat without a badge and gains the departing number', () => {
  const t = deal(['O09', 'O02', 'O06', 'O12'], Infinity)
  const s = play(t, initial(t), ['rule', 0, 'Steward', 0])
  const result = projection(t, s, ['keep', 0, 'Steward', 1])
  assert.deepEqual(result.after.chambers, [1])
  assert.equal(result.after.grounds[1], undefined)
  assert.equal(result.points, 6) // Fleet's 3 and Teasel's 3.
  assert.ok(result.lines.includes('+3 · inherited voices'))
  assert.deepEqual(s.estates, {})
})

test('speaking for another home earns support only when the loan returns', () => {
  const t = deal(['O27', 'O01', 'O45', 'O36', 'O25', 'O06', 'O41', 'O28'], Infinity)
  let s = initial(t)
  const moves: Move[] = [
    ['rule', 0, 'Green', 0],
    ['rule', 0, 'Red', 0],
    ['plead', 0, 'Red'],
    ['rule', 1, 'Green', -1],
    ['rule', 0, 'Blue', 0],
  ]
  for (const [i, m] of moves.entries()) {
    assert.ok(legal(t, s).some((candidate) => candidate.join() === m.join()), m.join())
    const result = projection(t, s, m)
    if (i === 3) assert.ok(!result.after.chambers.includes(0))
    if (i === 4) assert.match(result.lines.join(' '), /Hazel Tom returns .*\+3 · first return/)
    s = result.after
  }
})

test('Woodkin read the badge beside them, Fenkin the front of a group, and both longer pledges pay three', () => {
  const t = deal(['O37', 'O11', 'O38', 'O10', 'O08', 'O25', 'O01', 'O14', 'O45'], Infinity)
  const s = initial(t)
  s.docket = [7, 8]
  s.chambers = [0, 1, 2, 3, 6]
  s.code = ['Green', 'Steward', 'Blue']
  s.grounds[0] = 'Green'
  s.grounds[1] = 'Steward'
  s.files.Blue = [4]
  s.files.Green = [5]
  const bonus = (i: number) => pledgeBonus(t, s, t.deck[i]!)
  assert.equal(bonus(0), 0) // Clove is Woodkin but wears a Steward badge.
  s.grounds[1] = 'Green'
  assert.equal(bonus(0), 3)
  s.chambers = [0, 2, 1, 3, 6]
  assert.equal(bonus(0), 0) // Mire sits between them.
  s.chambers = [2, 1, 0, 3, 6]
  assert.equal(bonus(0), 3) // Either side will do.
  s.chambers = [0, 1, 2, 3, 6]
  assert.equal(bonus(2), 0) // Sedge waits alone.
  s.files.Green = []
  s.files.Blue = [5, 4]
  assert.equal(bonus(2), 0)
  s.files.Blue = [4, 5]
  assert.deepEqual([bonus(2), bonus(3)], [2, 3])
  assert.ok(legal(t, s).some((m) => m.join() === 'reopen,6,Blue'))
  const clear = projection(t, s, ['reopen', 6, 'Blue'])
  assert.match(clear.lines.join(' '), /Mire −2.*Bailiff Moss −3/)
  assert.match(face(t.deck[3]!, 'hero', [], true, true), /class="bonus earned"[^>]*>\+3</)
})

test('Yield seats any waiting beast under the badge it waited for, with no voices passed on', () => {
  const t = deal(['O05', 'O02', 'O06', 'O12', 'O04', 'O01'], Infinity)
  const s = initial(t)
  s.docket = [3, 5]
  s.chambers = [0]
  s.code = ['Blue']
  s.grounds[0] = 'Blue'
  s.files.Blue = [1, 2, 4]
  const seats = legal(t, s).filter((m) => m[0] === 'trade')
  assert.deepEqual(seats.map((m) => m[3]), [1, 2, 4])
  const after = play(t, s, ['trade', 0, 'Blue', 2])
  assert.deepEqual(after.chambers, [2])
  assert.deepEqual(after.files.Blue, [1, 4, 0])
  assert.equal(after.grounds[0], undefined)
  assert.equal(after.grounds[2], 'Blue')
  assert.deepEqual([after.estates, after.earned], [{}, {}])
})

test('Pull rank puts any right on top and earns one voice plus one for each beast waiting under it', () => {
  const t = deal(['O01', 'O02', 'O06', 'O12', 'O04', 'O09'], Infinity)
  t.deck[0]!.power = 'Priority'
  const s = initial(t)
  s.docket = [3, 5]
  s.chambers = [0]
  s.code = ['Blue', 'Red', 'Star']
  s.files = { Blue: [], Red: [], Star: [1, 2] }
  assert.deepEqual(legal(t, s).filter((m) => m[0] === 'priority').map((m) => m[2]), [0, 1, 2])
  const after = play(t, s, ['priority', 0, 2])
  assert.deepEqual(after.code, ['Star', 'Blue', 'Red'])
  assert.equal(after.earned[0], 3)
  assert.match(projection(t, s, ['priority', 0, 2]).lines.join(' '), /\+3 · earned by acting/)
  // The voices stay even when the circle later empties.
  assert.equal(value(t, { ...after, files: {} }, 0), value(t, { ...s, code: after.code, files: {} }, 0) + 3)
})

test('moving a claimant earns a Guide one lasting voice, and only in the current printing', () => {
  const act = (t: ReturnType<typeof deal>, power: 'Exchange' | 'Writ', m: Move) => {
    t.deck[4]!.power = power
    const s = initial(t)
    s.docket = [0, 1, 2, 3]
    s.chambers = [4]
    return play(t, s, m)
  }
  const cast = ['O05', 'O02', 'O06', 'O12', 'O04']
  assert.deepEqual(act(deal(cast, Infinity), 'Exchange', ['exchange', 4, 0]).docket, [2, 1, 0, 3])
  assert.deepEqual(act(deal(cast, Infinity), 'Exchange', ['exchange', 4, 0]).earned, { 4: 1 })
  assert.deepEqual(act(deal(cast, Infinity), 'Writ', ['delay', 4, 0]).earned, { 4: 1 })
  assert.deepEqual(act(deal(cast, Infinity, 'oak-2'), 'Writ', ['delay', 4, 0]).earned, {})
})

test('any waiting beast can succeed, the rest rejoin the path, and no one inherits twice', () => {
  const t = deal(['O09', 'O02', 'O06', 'O12', 'O04', 'O01'], Infinity)
  const s = initial(t)
  s.docket = [3, 5]
  s.chambers = [0]
  s.code = ['Steward']
  s.grounds[0] = 'Steward'
  s.files.Steward = [1, 2, 4]
  const heirs = legal(t, s).filter((m) => m[0] === 'keep')
  assert.deepEqual(heirs.map((m) => m[3]), [1, 2, 4])
  const after = play(t, s, ['keep', 0, 'Steward', 4])
  assert.equal(value(t, after, 4), 10) // Mother Burr's 7 and Teasel's 3.
  assert.deepEqual(after.docket, [3, 5, 1, 2])
  assert.deepEqual(after.code, [])
  const again = play(t, { ...s, estates: { 4: 5 } }, ['keep', 0, 'Steward', 4])
  assert.equal(value(t, again, 4), 12)
})
