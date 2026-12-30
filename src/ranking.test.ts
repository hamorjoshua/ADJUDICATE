import assert from 'node:assert/strict'
import { test } from 'node:test'
import { initial, legal, outcome, play, ruling, seatable, verdict, waysIn, type Move, type State } from './game.ts'
import type { Table } from './cards.ts'
import { interventionMenu } from './interventions.ts'
import type { Spot } from './placing.ts'
import { orders, printed, trait } from './print.ts'
import { challenge, guideFor, replay, tableFor } from './session.ts'
import { explain, rules, scene } from './stage.ts'
import { nameOf } from './faces.ts'
import { random } from './stock.ts'

// Random legal play reaches stranger positions than the guides do.
function wander(visit: (t: Table, s: State, moves: Move[]) => void, deals = orders.length) {
  const roll = random(60613)
  for (let i = 0; i < deals; i++) {
    const t = { ...printed(i, 7), target: Infinity }
    let s = initial(t)
    while (outcome(t, s) === 'playing') {
      const moves = legal(t, s)
      visit(t, s, moves)
      s = play(t, s, moves[Math.floor(roll() * moves.length)]!)
    }
  }
}

test('the highest right that only one claimant has seats its beast, and nothing can be ruled against it', () => {
  let decided = 0, open = 0, conflicts = 0
  wander((t, s, moves) => {
    const [a, b] = s.docket.slice(0, 2).map((id) => t.deck[id]!)
    const has = (c: typeof a, law: string) => c!.color === law || c!.emblem === law
    const first = s.code.find((law) => law !== s.skipped && has(a, law) !== has(b, law))
    const rulings = moves.filter((m) => m[0] === 'rule')
    if (first) {
      decided++
      assert.deepEqual(rulings, [['rule', has(a, first) ? 0 : 1, first, -1]])
      if (ruling(t, s).contested) conflicts++
    } else {
      open++
      assert.deepEqual(new Set(rulings.map((m) => m[1])).size, 2)
      assert.ok(rulings.every((m) => !m[2] || !s.code.includes(m[2] as never)))
    }
    assert.equal(s.dissent, null)
    assert.deepEqual(s.waiting, [])
  })
  assert.ok(decided > 1000 && open > 500 && conflicts > 300)
})

test('the forecast for a coming pair is what the rights do when it arrives', () => {
  let checked = 0
  wander((t, s, moves) => {
    const next = verdict(t, s, 1)
    // An existing right adds nothing to the code, so the forecast must hold.
    const m = moves.find((m) => m[0] === 'rule' && m[3] === -1)
    if (!m || s.docket.length < 4) return
    assert.deepEqual(verdict(t, play(t, s, m), 0), next)
    checked++
  })
  assert.ok(checked > 1000)
})

test('waysIn finds exactly the interventions that let the outranked beast sit', () => {
  let offered = 0
  wander((t, s, moves) => {
    const blocked = waysIn(t, s, moves)
    if (seatable(t, s).length > 1) return assert.equal(blocked, null)
    const works = moves.filter(
      (m) => m[0] !== 'rule' && legal(t, play(t, s, m)).some((r) => r[0] === 'rule' && play(t, s, m).docket[r[1]] === blocked!.id)
    )
    assert.deepEqual(blocked!.moves, works)
    offered += works.length
  }, 48)
  assert.ok(offered > 500)
})

test('the board names the deciding right, and Interventions marks what would change the call', () => {
  let seen = 0
  for (let i = 0; i < orders.length; i += 6) {
    const mode = challenge(i, 7)
    const t = tableFor(mode)
    for (const s of replay(t, guideFor(mode))) {
      const moves = legal(t, s)
      const { body, notice } = scene(t, s, moves, '')
      assert.doesNotMatch(body, /\bowed?\b|Rival claims|Cite |No claim|first-debt/)
      const decided = moves.length ? verdict(t, s, 0) : null
      if (!decided) {
        assert.doesNotMatch(body, /outranked/)
        continue
      }
      const blocked = waysIn(t, s, moves)!
      const name = nameOf(t.deck[blocked.id]!)
      assert.ok(body.includes(`${trait(decided.law)} seat <em>${nameOf(t.deck[decided.id]!)}</em>`))
      assert.match(body, /rank lower|No right of its own/)
      const helpers = new Set(blocked.moves.map((m) => m[1])).size
      if (!notice!.includes('falls')) assert.equal(notice!.includes(`${helpers} can seat ${name}`), helpers > 0)
      for (const m of blocked.moves) {
        seen++
        const review = interventionMenu(t, s, moves, 'plan-' + moves.indexOf(m), (move) => explain(t, s, move))
        const card = review.match(/<button[^>]*class="action-card chosen".*?<\/button>/)![0]
        assert.ok(card.includes('Opens the call') || card.includes('Seats ' + name))
      }
    }
  }
  assert.ok(seen > 100)
})

test('moving a new right shows who it would seat in the pairs ahead', () => {
  let changed = 0
  for (const i of orders.keys()) {
    const mode = challenge(i, 7)
    const t = tableFor(mode)
    let s = initial(t)
    for (const m of guideFor(mode)) {
      if (m[0] === 'rule' && m[3] >= 0 && s.code.length) {
        const { body } = scene(t, s, legal(t, s), `rank-${m[1]}-${m[2]}`)
        const spots = JSON.parse(body.match(/data-spots='([^']*)'/)![1]!.replaceAll('&#39;', "'")) as Spot[]
        assert.equal(spots.length, s.code.length + 1)
        spots.forEach((spot, rank) => {
          const after = play(t, s, ['rule', m[1], m[2], rank])
          spot.ahead!.forEach((outlook, pair) => {
            const next = verdict(t, after, pair)
            assert.equal(outlook.side, next ? next.side : -1)
            assert.ok(outlook.text.includes(next ? nameOf(t.deck[next.id]!) : 'Open call'))
          })
        })
        if (new Set(spots.map((spot) => JSON.stringify(spot.ahead))).size > 1) changed++
      }
      s = play(t, s, m)
    }
  }
  // The generator asks each deal for two placements that change a coming seat.
  assert.ok(changed >= orders.length * 2)
})

test('the rules describe ranking and never mention a debt', () => {
  const text = rules(tableFor(challenge(0))).join(' ')
  assert.match(text, /highest right left takes the seat/)
  assert.doesNotMatch(text, /debt|owed|[Cc]ite/)
  assert.match(rules(tableFor({ ...challenge(0), set: 'oak-2' })).join(' '), /debt/)
})
