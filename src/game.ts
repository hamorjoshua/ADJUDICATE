import { take, type Card, type Face, type Table, type Trait } from './cards.ts'

export type Move =
  | ['rule', side: number, law: Trait | null, rank: number]
  | ['plead' | 'repeal' | 'keep', card: number, law: Trait]
  | ['exchange' | 'priority', card: number, index: number]
export type Deal = { deck: Face[]; target: number; guide: Move[] }
export interface State {
  docket: number[]
  code: Trait[]
  files: Partial<Record<Trait, number[]>>
  chambers: number[]
  dust: number[]
  used: number[]
  actionTaken: boolean
  skipped: Trait | null
  heard: number
}
export function initial(t: Table): State {
  return {
    docket: t.deck.map((c) => c.id),
    code: [],
    files: {},
    chambers: [],
    dust: [],
    used: [],
    actionTaken: false,
    skipped: null,
    heard: 0,
  }
}
const bears = (c: Card, law: Trait) => c.color === law || c.emblem === law
export function value(t: Table, s: State, id: number) {
  const c = t.deck[id]!
  if (c.power === 'Headnote' && s.code[0] === c.emblem) return c.value + 3
  if (c.power === 'Registry') return c.value + (s.files[c.color]?.length ?? 0)
  return c.value
}
export const score = (t: Table, s: State) => s.chambers.reduce((v, id) => v + value(t, s, id), 0)
export function outcome(t: Table, s: State) {
  return score(t, s) >= t.target ? 'won' : s.docket.length < 2 ? 'lost' : 'playing'
}
export function ruling(t: Table, s: State) {
  const cards = s.docket.slice(0, 2).map((id) => t.deck[id]!)
  const reasons = cards.map((c, i) =>
    ([c.color, c.emblem] as Trait[]).filter((trait) => !bears(cards[1 - i]!, trait))
  )
  for (const law of s.code)
    if (law !== s.skipped) {
      const side = reasons.findIndex((list) => list.includes(law))
      if (side >= 0) return { side, law, reasons }
    }
  return { side: -1, law: null, reasons }
}
export function legal(t: Table, s: State): Move[] {
  if (outcome(t, s) !== 'playing') return []
  const { side, law, reasons } = ruling(t, s),
    moves: Move[] = []
  if (law) moves.push(['rule', side, law, -1])
  else
    reasons.forEach((list, i) => {
      if (s.skipped || !list.length) moves.push(['rule', i, null, -1])
      else
        for (const reason of list)
          for (let rank = 0; rank <= s.code.length; rank++) moves.push(['rule', i, reason, rank])
    })
  // A plea closes the chamber, even if another precedent now decides.
  if (s.skipped) return moves
  for (const id of s.chambers) {
    const card = t.deck[id]!
    if (law && (bears(card, law) || card.power === 'Equity')) moves.push(['plead', id, law])
    if (s.actionTaken) continue
    for (const rule of s.code)
      if (bears(card, rule)) {
        moves.push(['repeal', id, rule])
        if (card.power === 'Amnesty' && s.files[rule]?.length) moves.push(['keep', id, rule])
      }
    if (s.used.includes(id)) continue
    if (card.power === 'Exchange' && s.docket.length >= 4)
      moves.push(['exchange', id, 0], ['exchange', id, 1])
    if (card.power === 'Priority')
      for (let index = 1; index < s.code.length; index++) moves.push(['priority', id, index])
  }
  return moves
}
function swap<T>(items: T[], a: number, b: number) {
  const first = items[a]!
  items[a] = items[b]!
  items[b] = first
}
// Apply a move selected from legal(). Files persist for exactly one enactment.
export function play(_t: Table, state: State, m: Move): State {
  const s = structuredClone(state)
  switch (m[0]) {
    case 'rule': {
      const [, side, law, rank] = m
      const pair = s.docket.splice(0, 2)
      if (law && rank >= 0) s.code.splice(rank, 0, law)
      s.chambers.push(pair[side]!)
      const loser = pair[1 - side]!
      if (law) (s.files[law] ??= []).push(loser)
      else s.dust.push(loser)
      s.heard++
      s.skipped = null
      s.actionTaken = false
      return s
    }
    case 'plead':
      s.docket.push(take(s.chambers, m[1]))
      s.skipped = m[2]
      return s
    case 'repeal':
    case 'keep': {
      const law = m[2],
        released = s.files[law] ?? []
      s.dust.push(take(s.chambers, m[1]))
      take(s.code, law)
      if (m[0] === 'keep') s.chambers.push(released.shift()!)
      s.docket.push(...released)
      delete s.files[law]
      break
    }
    case 'exchange':
      swap(s.docket, m[2], m[2] + 2)
      s.used.push(m[1])
      break
    case 'priority':
      swap(s.code, m[2] - 1, m[2])
      s.used.push(m[1])
      break
  }
  s.actionTaken = true
  return s
}
