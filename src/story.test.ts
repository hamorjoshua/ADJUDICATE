import assert from 'node:assert/strict'
import { test } from 'node:test'
import { initial, play, score } from './game.ts'
import { orders, person, printed } from './print.ts'
import { recap, sequence } from './story.ts'

test('Rulings account for the seat, bonuses and returning lenders across all deals', () => {
  for (const [i, order] of orders.entries()) {
    const t = printed(i, 7)
    let state = initial(t)
    for (const move of order.guide) {
      const before = state
      state = play(t, before, move)
      const turn = sequence(t, before, state, move)
      if (move[0] !== 'rule') {
        assert.equal(turn, null)
        continue
      }
      assert.ok(turn)
      assert.equal(turn.start, score(t, before))
      assert.equal(turn.cues.at(-1)!.score, score(t, state))
      const seated = person(t.deck[before.docket[move[1]]!]!)
      assert.ok(turn.html.includes(seated.name))
      assert.ok(recap(t, before, state, move).includes(seated.name))
      for (const { id } of before.stayed) {
        if (state.chambers.includes(id)) {
          assert.match(turn.html, /Back in council/)
          assert.ok(turn.html.includes(person(t.deck[id]!).name))
        }
      }
      assert.doesNotMatch(turn.html, /NaN|undefined/)
      assert.deepEqual(
        [...turn.html.matchAll(/data-beat="(\d+)"/g)].map((m) => Number(m[1])),
        turn.cues.map((_, k) => k)
      )
      assert.ok(turn.cues.length > 0)
      // The last fade-in takes 320 ms. Leave at least four seconds after it.
      assert.ok(turn.holdMs - 320 >= 4000)
      for (const [i, cue] of turn.cues.entries()) {
        assert.ok(cue.at >= 0)
        if (i) assert.ok(turn.cues[i - 1]!.at < cue.at)
      }
    }
  }
})
