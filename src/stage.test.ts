import assert from 'node:assert/strict'
import { test } from 'node:test'
import { legal, outcome, play, score } from './game.ts'
import { challenge, guideFor, replay, tableFor } from './session.ts'
import { interventionMenu } from './interventions.ts'
import { explain, scene, turn } from './stage.ts'
import { projection, talentMarks } from './voices.ts'
import { orders } from './print.ts'

// Use the first printing for these particular board positions and totals.
// The full intervention/projection sweep below runs on the current catalogue.
const mode = { ...challenge(0, 7), set: 'oak-1' as const }
const table = tableFor(mode)
const line = replay(table, guideFor(mode))
function view(step: number, selection = '', target = table.target) {
  const t = { ...table, target }
  const s = line[step]!
  return scene(t, s, legal(t, s), selection)
}

test('grant buttons show all distinct scores and each placement commits its own move', () => {
  const { body, dock } = view(2, 'rank-1-Red')
  assert.match(body, /Guides favor <em>High Nell<\/em>/)
  assert.match(body, /Cite Guides<\/b><small>24 voices/)
  assert.match(body, /Grant Meadowkin<\/b><small>21 or 24 voices/)
  assert.match(body, /Grant Heathkin<\/b><small>25 or 28 voices/)
  assert.match(body, /Grant Diggers<\/b><small>25 or 28 voices/)
  assert.equal(body.match(/You’ll owe Guides/g)?.length, 1)
  assert.match(body, /No new debt/)
  assert.match(dock!, /Above Guides.*25 voices.*Last.*28 voices/)
  const { body: many, dock: placements } = view(5, 'rank-0-Green')
  assert.match(many, /Grant Woodkin<\/b><small>34 or 37 voices/)
  assert.equal(placements!.match(/data-action="move"/g)?.length, 4)
  assert.equal(placements!.match(/37 voices/g)?.length, 3)
})

test('a conflict previews both opposing debts, a binding debt or waiver highlights only citable rights', () => {
  const conflict = view(4).body
  assert.match(conflict, /Rival claims/)
  assert.doesNotMatch(conflict, /favored|No new debt|owe Guides/)
  assert.match(conflict, /party supports-home.*owe Guards.*party supports-duty.*owe Heathkin/)
  const bound = view(17).body
  assert.match(bound, /leaf binding/)
  assert.match(bound, /Woodkin require <em>Clove<\/em>/)
  assert.match(bound, /party favored supports-home/)
  assert.doesNotMatch(bound, /leaf claimant|You’ll owe|Rival claims|Cite Meadowkin/)
  const waived = view(18).body
  assert.match(waived, /Meadowkin favor <em>Brace<\/em>/)
  assert.match(waived, /Woodkin waived/)
  assert.doesNotMatch(waived, /leaf binding|supports-duty|Cite Woodkin|Cite Guards/)
})

test('a grant that can end the deal only warns on its continuing placements', () => {
  const { body, dock } = view(2, 'rank-1-Red', 27)
  assert.doesNotMatch(body, /You’ll owe/)
  assert.match(dock!, /25 voices.*Owed · Guides.*28 voices/)
  assert.equal(dock!.match(/Owed · Guides/g)?.length, 1)
  const closed = view(3, '', 27).body
  assert.match(closed, /Council closed/)
  assert.doesNotMatch(closed, /class="party|Next pair|You’ll owe|data-action="move"/)
})

test('a tapped right links seated badges and its file, a tapped beast links seated companions only', () => {
  const { body, dock } = view(2, 'right-Star')
  assert.match(body, /data-key="" class="leaf claimant focused"/)
  assert.match(dock!, /In council · Scythe, Aunt Bracken/)
  assert.match(dock!, /Waiting · Sister Ash, Sweet William/)
  assert.equal(body.match(/portrait-btn shared-badge/g)?.length, 4)
  assert.match(body, /Waiting under Guides/)
  assert.doesNotMatch(body, /file-label/)
  const beast = view(2, 'c0')
  assert.match(beast.body, /data-key="right-Star" class="leaf claimant"/)
  assert.equal(beast.body.match(/portrait-btn shared-badge/g)?.length, 1)
  assert.match(beast.dock!, /Sharing the badge · Aunt Bracken/)
  assert.match(view(3).body, /file-label/)
  const s = line[2]!
  const lent = play(table, s, ['plead', 0, 'Star'])
  const after = scene(table, lent, legal(table, lent), 'right-Star')
  assert.equal(after.body.match(/portrait-btn shared-badge/g)?.length, 3)
  assert.doesNotMatch(after.dock!, /Scythe/)
})

test('an early win does not announce an extra call with beasts left on the path', () => {
  assert.equal(turn(line[3]!), 'Call 4 · 18 on the path')
  assert.equal(turn(line[3]!, true), 'Call 3 · 18 on the path')
})

test('debts are numbered in Roman numerals, since they are settled in order', () => {
  const boards = Array.from({ length: 24 }, (_, n) => view(n).body).join('')
  assert.match(boards, /class="first-debt"[^>]*>I</)
  assert.doesNotMatch(boards, /<sup[^>]*>\d/)
})

test('the path labels only the pairs actually visible', () => {
  assert.match(view(0).body, /class="coming".*Next pair<\/.*Then<\//s)
  assert.match(view(19).body, /Next pair<\//)
  assert.doesNotMatch(view(19).body, />Then</)
  assert.match(view(22).body, /Last pair on the path/)
})

test('placement previews explain both a new seat and a lost top-right bonus', () => {
  const { body, dock } = view(1, 'rank-0-Leaf')
  assert.match(dock!, /Above Guides.*8 voices \(−1\).*Sweet William \+2.*Scythe −3 · Guides no longer first/)
  assert.match(dock!, /Last.*11 voices \(\+2\).*Sweet William \+2/)
  assert.match(body, /20 voices \(\+11\)/)
  assert.match(body, /data-key="scores"/)
  assert.doesNotMatch(body, /class="reasons"/)
  assert.match(view(1, 'scores').dock!, /20 voices \(\+11\).*Aunt Bracken \+7.*\+4 shared badge/)
  assert.match(view(2, 'c0').dock!, /6 base · \+3 Guides first/)
  assert.match(view(22, 'scores').dock!, /Bramble Jack returns \+6/)
})

test('rights link this pair and the next two, including matches held by both sides', () => {
  const guide = view(1, 'right-Star')
  assert.equal(guide.body.match(/path-match match-duty/g)?.length, 2)
  assert.match(guide.dock!, /This call · Aunt Bracken · Can cite.*Next pair · High Nell/)
  assert.match(view(6, 'right-Red').dock!, /Then · Rootwife and Russet · Shared, no claim/)
  assert.match(view(15, 'right-Red').dock!, /Debt 2 · Binding now/)
  assert.match(view(15, 'right-Star').dock!, /Debt 1 · Pending/)
})

test('the last-pair warning leads to available interventions without advancing the call', () => {
  const before = structuredClone(line[22]!)
  const { notice, dock } = view(22, 'interventions')
  assert.match(notice!, /Ruling now falls 6 short/)
  assert.match(dock!, /data-key="group-path".*Bring back waiting beasts/)
  const group = view(22, 'group-path').dock!
  const id = group.match(/data-key="(plan-\d+)"/)![1]!
  assert.match(group, /High Nell returns 2 from Guides.*87 voices/)
  assert.match(view(22, id).dock!, /High Nell returns 2 from Guides.*Confirm · 87 voices/)
  assert.doesNotMatch(dock!, /data-action="move"/)
  const nell = view(22, 'c4')
  assert.match(nell.dock!, /High Nell returns 2 from Guides.*87 voices after this/)
  assert.match(nell.dock!, /High Nell returns 4 from Meadowkin.*83 voices after this.*Bailiff Moss −4/)
  assert.deepEqual(line[22], before)
  assert.doesNotMatch(view(22, '', 96).notice!, /falls/)
  assert.equal(view(0).notice, '')
  assert.equal(view(10).notice, '')
  assert.equal(view(3, '', 27).notice, '')
})

test('every legal intervention has one review route and every projected score matches the engine', () => {
  for (const [index] of orders.entries()) {
    const m = challenge(index, 7)
    const t = tableFor(m)
    for (const s of replay(t, guideFor(m))) {
      const moves = legal(t, s)
      const { notice, dock } = scene(t, s, moves, 'interventions')
      const menu = (key: string) => interventionMenu(t, s, moves, key, (move) => explain(t, s, move))
      const routes: number[] = []
      for (const [, group] of (dock ?? '').matchAll(/data-key="(group-[^"]+)"/g)) {
        const list = menu(group!)
        assert.doesNotMatch(list, /data-action="move"/)
        const plans = [...list.matchAll(/data-key="plan-(\d+)"/g)]
        assert.ok(plans.length)
        for (const [, index] of plans) {
          const review = menu('plan-' + index)
          assert.match(review, new RegExp('data-key="' + group + '"'))
          const keys = [...review.matchAll(/data-action="move" data-key="(\d+)"/g)]
          assert.deepEqual(
            keys.map((match) => match[1]),
            [index]
          )
          routes.push(Number(index))
        }
      }
      const expected = moves.flatMap((move, i) => (move[0] === 'rule' ? [] : [i]))
      assert.deepEqual(
        routes.sort((a, b) => a - b),
        expected
      )
      const rulings = moves.filter((move) => move[0] === 'rule')
      const forcedLoss =
        rulings.length > 0 && rulings.every((move) => outcome(t, play(t, s, move)) === 'lost')
      assert.equal(!!notice?.includes('falls'), forcedLoss)
      for (const move of moves) {
        const result = projection(t, s, move)
        assert.equal(result.points, score(t, play(t, s, move)))
        const sum = result.lines.reduce((n, text) => {
          const amount = text.match(/[+−]\d+/)![0]
          return n + Number(amount.replace('−', '-'))
        }, 0)
        assert.equal(sum, result.delta)
      }
    }
  }
})

test('once-only marks reflect the current action window and keep passive ribbons visible', () => {
  const card = { ...table.deck[2]!, extra: ['Bloc' as const] }
  for (const [step, status] of [
    [1, 'Timed'],
    [4, 'Ready'],
    [5, 'Spent'],
  ] as const) {
    const s = line[step]!
    assert.deepEqual(talentMarks(card, s, legal(table, s)), [status, 'Bonus'])
  }
})

test('the council and waiting panels use actual membership and do not advance the call', () => {
  const s = line[4]!
  const moves = legal(table, s)
  const council = scene(table, s, moves, '', 'council')
  assert.match(council.body, /data-key="council" class="selected".*Council <b>4/)
  assert.match(council.body, /data-key="waiting".*Waiting <b>4/)
  assert.match(council.body, /data-panel="council"/)
  assert.equal(council.notice, view(4).notice)
  assert.doesNotMatch(view(0).body, /board-pages/)
  assert.match(view(4, 'c0').dock!, /class="story">His first dance/)
})
