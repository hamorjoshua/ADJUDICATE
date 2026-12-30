// Run offline with node scripts/season.ts > /tmp/oak-4.json, then replace
// src/orders.json after generation. Optional roster keys rebuild a subset.
import { cast, deal, rosters } from '../src/print.ts'
import { random, shuffle } from '../src/stock.ts'
import { initial, legal, play, score } from '../src/game.ts'
import { previous } from '../src/previous.ts'
import { plan } from '../src/planner.ts'
import { qualifies, sample, stripped } from './measure.ts'

type Story = (typeof rosters)[number]

// Draw from the whole cast, keeping the story’s emphasis. Count a beast
// matching both focus traits once. No talent or individual is guaranteed.
function draw({ focus, minimum, key }: Story, seed: number) {
  const roll = random(Math.imul(seed, 7919) + 573354)
  for (let attempt = 0; attempt < 50000; attempt++) {
    const hand = shuffle(cast, roll).slice(0, 24)
    if (hand.filter((c) => focus.includes(c.color) || focus.includes(c.emblem)).length < minimum) continue
    if (focus.some((f) => hand.filter((c) => c.color === f || c.emblem === f).length < 2)) continue
    if (focus.includes('Steward') && hand.filter((c) => c.emblem === 'Steward').length < 6) continue
    // Don’t ask for an ally who cannot arrive. Meadow needs two possible
    // admissions under one right, even when the pledging beast lacks it.
    const supported = hand.every((c) => {
      const peers = hand.filter((d) => d.color === c.pledge || d.emblem === c.pledge)
      return c.color === 'Gold' ? peers.length >= 2 : peers.some((d) => d !== c)
    })
    if (supported) return hand.map((c) => c.key)
  }
  throw Error('Unreachable story requirements for ' + key)
}

// A ribbon that brings a lender back early also changes the order of seats,
// which can part a Woodkin from its company. The guide must survive that.
function sturdy(order: string[], guide: ReturnType<typeof plan>['moves'], target: number) {
  const early = (...ids: number[]) => {
    const t = deal(order, Infinity)
    for (const id of ids) if (t.deck[id]!.power !== 'Advocate') t.deck[id]!.extra = ['Advocate']
    let s = initial(t)
    for (const m of guide) {
      if (!legal(t, s).some((x) => x.join() === m.join())) return false
      s = play(t, s, m)
    }
    return score(t, s) >= target
  }
  for (let a = 0; a < 6; a++) for (let b = a; b < 6; b++) if (!early(a, b)) return false
  return true
}

function candidate(story: Story, seed: number) {
  const order = draw(story, seed)
  const t = deal(order, Infinity)
  const early = Array.from({ length: 14 }, (_, i) => previous(t, 1669 + 23801 * i).peak).sort((a, b) => a - b)
  const low = early[1]!
  if (low < 47) return
  const trials = Array.from({ length: 18 }, (_, i) => plan(t, 67507 + 100003 * i)).sort((a, b) => a.peak - b.peak)
  const { moves, peak: high } = trials.at(-1)!
  const gap = 3
  if (high < low + 7 * gap) return

  // The peak can come before the path runs out. Stop at the first win and
  // check that at least one decision requires the actual printed talent.
  const blank = stripped(t)
  let state = initial(t)
  let needsPrint = false
  const guide = []
  for (const m of moves) {
    if (!needsPrint && !legal(blank, state).some((x) => x.join() === m.join())) needsPrint = true
    state = play(t, state, m)
    guide.push(m)
    if (score(t, state) >= high) break
  }
  if (!needsPrint || !qualifies(t, guide, low) || !sturdy(order, guide, high)) return
  const ops: Record<string, number> = {}
  sample(t, guide, high, ops)
  // The order of the rights has to matter. Rank settles two calls, two new rights
  // could go where they seat a different beast, and three interventions change
  // who can be seated.
  if ((ops.written ?? 0) < 4 || (ops.outranked ?? 0) < 2 || (ops.ordered ?? 0) < 2 || (ops.turned ?? 0) < 3) return

  // Keep the baseline and planner percentiles from scripts/rank.ts while
  // reserving enough room for every remaining rank above this one.
  const centre = Math.max(early[6]!, trials[3]!.peak)
  const targets = [
    low, early[3]!, early[5]!, Math.round((early[6]! + centre) / 2),
    centre, trials[9]!.peak, trials[14]!.peak, high,
  ]
  for (let i = 1; i < 7; i++) {
    targets[i] = Math.min(high - (7 - i) * gap, Math.max(targets[i - 1]! + gap, targets[i]!))
  }
  return { seed, roster: story.key, order, targets, guide }
}

const keys = process.argv.slice(2)
const rows = []
for (const [i, story] of rosters.entries()) {
  if (keys.length && !keys.includes(story.key)) continue
  let count = 0
  for (let seed = i + 1; count < 24; seed += rosters.length) {
    const row = candidate(story, seed)
    if (!row) continue
    rows.push(row)
    count++
  }
  console.error(story.key, 'qualified through seed', rows.at(-1)!.seed)
}
rows.sort((a, b) => a.seed - b.seed)
console.log('[\n  ' + rows.map((r) => JSON.stringify(r)).join(',\n  ') + '\n]')
