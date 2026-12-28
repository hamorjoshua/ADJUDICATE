import { clauses, take, type Card, type Face, type Table, type Trait } from './cards.ts'

export type Move =
  | ['rule', side: number, law: Trait | null, rank: number]
  | ['plead' | 'repeal' | 'keep', card: number, law: Trait]
  | ['exchange' | 'priority', card: number, index: number]
export type Deal = { deck: Face[]; target: number; guide: Move[] }
export interface State {
  docket: number[]
  code: Trait[]
  // A loan retains the original grounds. Free verdicts and amnesty have none.
  grounds: Partial<Record<number, Trait>>
  files: Partial<Record<Trait, number[]>>
  chambers: number[]
  dust: number[]
  used: number[]
  actionTaken: boolean
  // In live play the defeated law gets the next case it distinguishes.
  dissent: Trait | null
  stayed: { id: number; due: number }[]
  skipped: Trait | null
  heard: number
}
export function initial(t: Table): State {
  return {
    docket: t.deck.map((c) => c.id),
    code: [],
    grounds: {},
    files: {},
    chambers: [],
    dust: [],
    used: [],
    actionTaken: false,
    skipped: null,
    dissent: null,
    stayed: [],
    heard: 0,
  }
}
const bears = (c: Card, law: Trait) => c.color === law || c.emblem === law
export function value(t: Table, s: State, id: number) {
  const c = t.deck[id]!
  return (
    c.value + clauses(c).reduce((n, entry) => n + (entry.value?.({ table: t, state: s, card: c }) ?? 0), 0)
  )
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

  const claims = s.code.flatMap((law) => {
    const side = reasons.findIndex((list) => list.includes(law))
    return side >= 0 && law !== s.skipped ? [{ law, side }] : []
  })
  const preferred = claims.find((c) => c.law === s.dissent)
  const contested = new Set(claims.map((c) => c.side)).size === 2
  const options = preferred ? [preferred] : t.live && contested ? claims : claims.slice(0, 1)
  return {
    options,
    claims,
    contested,
    preferred,
    side: options[0]?.side ?? -1,
    law: options[0]?.law ?? null,
    reasons,
  }
}
export function legal(t: Table, s: State): Move[] {
  if (outcome(t, s) !== 'playing') return []
  const { options, reasons } = ruling(t, s),
    moves: Move[] = []
  if (options.length) for (const { side, law } of options) moves.push(['rule', side, law, -1])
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
    const hooks = clauses(card)
    for (const { law } of options)
      if (bears(card, law) || hooks.some((c) => c.anyPlea)) moves.push(['plead', id, law])
    if (s.actionTaken) continue
    for (const rule of s.code)
      if (bears(card, rule)) {
        moves.push(['repeal', id, rule])
        if (hooks.some((c) => c.retainFirst) && s.files[rule]?.length) moves.push(['keep', id, rule])
      }
    if (s.used.includes(id)) continue
    if (hooks.some((c) => c.action === 'exchange') && s.docket.length >= 4)
      moves.push(['exchange', id, 0], ['exchange', id, 1])
    if (hooks.some((c) => c.action === 'priority'))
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
export function play(t: Table, state: State, m: Move): State {
  const s = structuredClone(state)
  switch (m[0]) {
    case 'rule': {
      const [, side, law, rank] = m
      if (t.live) {
        const { claims, preferred, contested } = ruling(t, s)
        if (preferred) s.dissent = null
        else if (contested && !s.dissent) s.dissent = claims.find((c) => c.side !== side)!.law
      }
      const pair = s.docket.splice(0, 2)
      if (law && rank >= 0) s.code.splice(rank, 0, law)
      s.chambers.push(pair[side]!)
      if (t.live && law) s.grounds[pair[side]!] = law
      const loser = pair[1 - side]!
      if (law) (s.files[law] ??= []).push(loser)
      else s.dust.push(loser)
      s.heard++
      s.chambers.push(...s.stayed.filter((c) => c.due === s.heard).map((c) => c.id))
      s.stayed = s.stayed.filter((c) => c.due > s.heard)
      s.skipped = null
      s.actionTaken = false
      return s
    }
    case 'plead':
      if (t.live) {
        s.stayed.push({ id: take(s.chambers, m[1]), due: s.heard + 2 })
        if (s.dissent === m[2]) s.dissent = null
      } else s.docket.push(take(s.chambers, m[1]))
      s.skipped = m[2]
      return s
    case 'repeal':
    case 'keep': {
      const law = m[2],
        released = s.files[law] ?? []
      s.dust.push(take(s.chambers, m[1]))
      delete s.grounds[m[1]]
      take(s.code, law)
      if (s.dissent === law) s.dissent = null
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
