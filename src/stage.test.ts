import assert from 'node:assert/strict'
import { test } from 'node:test'
import { legal, play } from './game.ts'
import { challenge, guideFor, replay, tableFor } from './session.ts'
import { scene, turn } from './stage.ts'

const mode = challenge(0, 7)
const table = tableFor(mode)
const line = replay(table, guideFor(mode))
function view(step: number, selection = '', target = table.target) {
  const t = { ...table, target }
  const s = line[step]!
  return scene(t, s, legal(t, s), selection)
}

test('grant buttons show all distinct scores and each placement commits its own move', () => {
  const { body, dock } = view(2, 'rank-1-Red')
  assert.match(body, /Guide favors <em>High Nell<\/em>/)
  assert.match(body, /Cite Guide<\/b><small>24 voices/)
  assert.match(body, /Grant Meadow<\/b><small>21 or 24 voices/)
  assert.match(body, /Grant Heath<\/b><small>25 or 28 voices/)
  assert.match(body, /Grant Dig<\/b><small>25 or 28 voices/)
  assert.equal(body.match(/You’ll owe Guide a seat/g)?.length, 1)
  assert.match(body, /No new debt/)
  assert.match(dock!, /Above Guide.*25 voices.*Last.*28 voices/)
  const { body: many, dock: placements } = view(5, 'rank-0-Green')
  assert.match(many, /Grant Wood<\/b><small>34 or 37 voices/)
  assert.equal(placements!.match(/data-action="move"/g)?.length, 4)
  assert.equal(placements!.match(/37 voices/g)?.length, 3)
})

test('a conflict previews both opposing debts, a binding debt or waiver highlights only citable rights', () => {
  const conflict = view(4).body
  assert.match(conflict, /Rival claims/)
  assert.doesNotMatch(conflict, /favored|No new debt|owe Guide/)
  assert.match(conflict, /party supports-home.*owe Guard a seat.*party supports-duty.*owe Heath a seat/)
  const bound = view(17).body
  assert.match(bound, /leaf binding/)
  assert.match(bound, /Wood requires <em>Clove<\/em>/)
  assert.match(bound, /party favored supports-home/)
  assert.doesNotMatch(bound, /leaf claimant|You’ll owe|Rival claims|Cite Meadow/)
  const waived = view(18).body
  assert.match(waived, /Meadow favors <em>Brace<\/em>/)
  assert.match(waived, /Wood waived/)
  assert.doesNotMatch(waived, /leaf binding|supports-duty|Cite Wood|Cite Guard/)
})

test('a grant that can end the deal only warns on its continuing placements', () => {
  const { body, dock } = view(2, 'rank-1-Red', 27)
  assert.doesNotMatch(body, /You’ll owe/)
  assert.match(dock!, /25 voices.*Owed · Guide.*28 voices/)
  assert.equal(dock!.match(/Owed · Guide/g)?.length, 1)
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
  assert.match(body, /Waiting under Guide/)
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

test('the path labels only the pairs actually visible', () => {
  assert.match(view(0).body, /Next pair<\/span><span>Then/)
  assert.match(view(19).body, /Next pair<\/span><\/div>/)
  assert.match(view(22).body, /Last pair on the path/)
})
