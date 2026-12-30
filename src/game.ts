import { pledgeBonus, returnBonus, successorBonus } from './pledges.ts'
import { clauses, take, type Card, type Face, type Table, type Trait } from './cards.ts'

export type Move =
  | ['rule', side: number, law: Trait | null, rank: number]
  | ['plead' | 'repeal', card: number, law: Trait]
  // Later printings name which waiting beast succeeds. Older ones seat the first.
  | ['keep', card: number, law: Trait, heir?: number]
  | ['exchange' | 'priority' | 'appeal' | 'delay', card: number, index: number]
  | ['reopen', card: number, law: Trait]
  // Later printings name which waiting beast is seated. Older ones seat the first.
  | ['trade', card: number, law: Trait, heir?: number]
export type Deal = { deck: Face[]; target: number; guide: Move[] }
export interface State {
  docket: number[]
  code: Trait[]
  // A loan retains the original grounds. Free verdicts and amnesty have none.
  grounds: Partial<Record<number, Trait>>
  files: Partial<Record<Trait, number[]>>
  appeals: number[]
  redress: number[]
  chambers: number[]
  dust: number[]
  used: number[]
  actionTaken: boolean
  // In live play the defeated law gets the next case it distinguishes.
  dissent: Trait | null
  waiting: Trait[]
  lent: number[]
  successors: number[]
  // Voices left to a named successor. They stay with it for the rest of the deal.
  estates: Partial<Record<number, number>>
  // Voices a beast earned by using its own ability. They stay with it too.
  earned: Partial<Record<number, number>>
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
    appeals: [],
    redress: [],
    chambers: [],
    dust: [],
    used: [],
    actionTaken: false,
    skipped: null,
    dissent: null,
    waiting: [],
    lent: [],
    successors: [],
    estates: {},
    earned: {},
    stayed: [],
    heard: 0,
  }
}
// In the current printing the highest right that only one claimant has decides
// the call. It can't be overruled, so it leaves no debts. A player gets round it
// by changing the rights or the pair before the ruling.
export const ranked = (t: Table) => t.set === 'oak-4'
const bears = (c: Card, law: Trait) => c.color === law || c.emblem === law
export function value(t: Table, s: State, id: number) {
  const c = t.deck[id]!
  return (
    c.value +
    pledgeBonus(t, s, c) +
    returnBonus(s, c) +
    successorBonus(s, c) +
    (s.earned[id] ?? 0) +
    clauses(c).reduce((n, entry) => n + (entry.value?.({ table: t, state: s, card: c }) ?? 0), 0)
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
  // A different, dormant seal cannot silence a fresh objection.
  const preferred = [s.dissent, ...s.waiting].flatMap((law) => claims.filter((c) => c.law === law))[0]
  const contested = new Set(claims.map((c) => c.side)).size === 2
  const options = preferred ? [preferred] : t.live && contested && !ranked(t) ? claims : claims.slice(0, 1)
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
// The beast the rights would seat from any visible pair, and the right that
// decides it. Null leaves the choice to the player.
export function verdict(t: Table, s: State, pair: number) {
  const docket = s.docket.slice(pair * 2, pair * 2 + 2)
  if (docket.length < 2) return null
  const { side, law } = ruling(t, { ...s, docket, skipped: pair ? null : s.skipped })
  return law ? { law, side, id: docket[side]! } : null
}
// Everyone who can take the seat as the rights now stand.
export function seatable(t: Table, s: State) {
  const pair = s.docket.slice(0, 2)
  if (pair.length < 2) return []
  const decided = verdict(t, s, 0)
  return decided ? [decided.id] : pair
}
// The beast kept out of the seat, and the interventions that would let it in.
export function waysIn(t: Table, s: State, moves: Move[]) {
  const decided = ranked(t) ? verdict(t, s, 0) : null
  if (!decided || !moves.length) return null
  const id = s.docket[1 - decided.side]!
  return { id, moves: moves.filter((m) => m[0] !== 'rule' && seatable(t, play(t, s, m)).includes(id)) }
}
// Second edition only. The third edition never inserts a law on its own.
export function reply(t: Table, s: State, side: number, law: Trait | null) {
  if (t.edition === 3 || !t.revised || !law) return null
  const winner = t.deck[s.docket[side]!]!,
    loser = t.deck[s.docket[1 - side]!]!
  const trait = law === winner.color ? loser.color : loser.emblem
  return trait === law || s.code.includes(trait) ? null : trait
}
export const loanTerm = (t: Table, id: number) => clauses(t.deck[id]!).find((c) => c.loan)?.loan ?? 2
export function legal(t: Table, s: State): Move[] {
  if (outcome(t, s) !== 'playing') return []
  const { options, reasons, preferred, contested } = ruling(t, s),
    moves: Move[] = []
  if (options.length) for (const { side, law } of options) moves.push(['rule', side, law, -1])
  else
    reasons.forEach((list, i) => {
      if (s.skipped || !list.length) moves.push(['rule', i, null, -1])
      else
        for (const reason of list)
          for (let rank = 0; rank <= s.code.length; rank++) moves.push(['rule', i, reason, rank])
    })
  // Earlier printings may write a fresh ground for either party while the
  // question is open. An existing dissent or a plea closes drafting.
  if (t.edition === 3 && !ranked(t) && options.length && !preferred && !s.skipped) {
    for (const [side, grounds] of reasons.entries())
      for (const law of grounds)
        if (!s.code.includes(law))
          for (let rank = 0; rank <= s.code.length; rank++) moves.push(['rule', side, law, rank])
  }
  // A plea closes the chamber, even if another precedent now decides.
  if (s.skipped) return moves
  if (t.edition === 3 && !s.actionTaken)
    for (const id of Object.values(s.files).flat()) {
      if (!s.used.includes(id) && clauses(t.deck[id]!).some((c) => c.fromFile))
        moves.push(['appeal', id, 0], ['appeal', id, 1])
    }
  for (const id of s.chambers) {
    const card = t.deck[id]!
    const hooks = clauses(card)
    for (const { law } of options)
      if (bears(card, law) || hooks.some((c) => c.anyPlea)) moves.push(['plead', id, law])
    if (s.actionTaken) continue
    for (const rule of s.code)
      if (bears(card, rule)) {
        moves.push(['repeal', id, rule])
        const waiting = s.files[rule]
        if (hooks.some((c) => c.retainFirst) && waiting?.length) {
          if (t.set === 'oak-4') for (const heir of waiting) moves.push(['keep', id, rule, heir])
          else moves.push(['keep', id, rule])
        }
      }
    if (s.used.includes(id)) continue
    if (hooks.some((c) => c.action === 'trade')) {
      for (const law of s.code) {
        const waiting = s.files[law] ?? []
        if (t.set === 'oak-4') for (const heir of waiting) moves.push(['trade', id, law, heir])
        else if (waiting.length) moves.push(['trade', id, law])
      }
    }
    if (hooks.some((c) => c.action === 'reopen')) {
      for (const law of s.code) if (bears(card, law) && s.files[law]?.length) moves.push(['reopen', id, law])
    }
    if (hooks.some((c) => c.action === 'delay') && s.docket.length >= 4)
      moves.push(['delay', id, 0], ['delay', id, 1])
    if (hooks.some((c) => c.action === 'exchange') && s.docket.length >= 4)
      moves.push(['exchange', id, 0], ['exchange', id, 1])
    if (hooks.some((c) => c.action === 'priority'))
      for (let index = t.set === 'oak-4' ? 0 : 1; index < s.code.length; index++) moves.push(['priority', id, index])
  }
  return moves
}
function swap<T>(items: T[], a: number, b: number) {
  const first = items[a]!
  items[a] = items[b]!
  items[b] = first
}
// Only the current printing pays a beast for acting.
function earn(t: Table, s: State, id: number, voices: number) {
  if (t.set === 'oak-4') s.earned = { ...s.earned, [id]: (s.earned[id] ?? 0) + voices }
}
function clearSeal(s: State, law: Trait) {
  if (s.dissent === law) s.dissent = s.waiting.shift() ?? null
  else s.waiting = s.waiting.filter((next) => next !== law)
}
// Apply a move selected from legal(). Files persist for exactly one enactment.
export function play(t: Table, state: State, m: Move): State {
  const s: State = {
    ...state,
    code: [...state.code],
    chambers: [...state.chambers],
    used: [...state.used],
    dust: [...state.dust],
    docket: [...state.docket],
    stayed: [...state.stayed],
    grounds: { ...state.grounds },
    files: { ...state.files },
    appeals: [...state.appeals],
    redress: [...state.redress],
    waiting: [...state.waiting],
  }
  switch (m[0]) {
    case 'rule': {
      const [, side, law, rank] = m
      const counter = reply(t, s, side, law)
      if (t.live) {
        const { claims, preferred, contested } = ruling(t, s)
        const winner = s.docket[side]!
        if (preferred) s.redress.push(winner)
        if (
          law &&
          contested &&
          claims.some((c) => c.side !== side && s.code.indexOf(c.law) < s.code.indexOf(law))
        )
          s.appeals.push(winner)
        if (preferred) clearSeal(s, preferred.law)
        else if (ranked(t)) {
          // The loser held no higher right, so nothing is owed.
        } else if (contested || (t.edition === 3 && rank >= 0 && claims.some((c) => c.side !== side))) {
          const losing = claims.find((c) => c.side !== side)!.law
          if (!s.dissent) s.dissent = losing
          else if (t.revised) s.waiting.push(losing)
        }
      }
      const pair = s.docket.splice(0, 2)
      if (law && rank >= 0) s.code.splice(rank, 0, law)
      if (counter) {
        s.code.push(counter)
        s.files[counter] = []
      }
      s.chambers.push(pair[side]!)
      if (t.live && law) s.grounds[pair[side]!] = law
      const loser = pair[1 - side]!
      if (law) s.files[law] = [...(s.files[law] ?? []), loser]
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
        if (!s.lent.includes(m[1])) s.lent = [...s.lent, m[1]]
        s.stayed.push({ id: take(s.chambers, m[1]), due: s.heard + loanTerm(t, m[1]) })
        clearSeal(s, m[2])
      } else s.docket.push(take(s.chambers, m[1]))
      s.skipped = m[2]
      return s
    case 'appeal': {
      const file = Object.values(s.files).find((ids) => ids.includes(m[1]))!
      const law = s.code.find((key) => s.files[key] === file)!
      const copy = [...file]
      copy[copy.indexOf(m[1])] = s.docket[m[2]]!
      s.files[law] = copy
      s.docket[m[2]] = m[1]
      s.used.push(m[1])
      break
    }
    case 'trade': {
      const file = s.files[m[2]]!
      const incoming = m[3] ?? file[0]!
      s.files[m[2]] = [...file.filter((id) => id !== incoming), take(s.chambers, m[1])]
      s.chambers.push(incoming)
      if (t.set === 'oak-4') s.grounds[incoming] = m[2]
      delete s.grounds[m[1]]
      s.used.push(m[1])
      break
    }
    case 'delay':
      s.docket.splice(3, 0, s.docket.splice(m[2], 1)[0]!)
      earn(t, s, m[1], 1)
      s.used.push(m[1])
      break
    case 'reopen':
      s.docket.push(...s.files[m[2]]!)
      s.files[m[2]] = []
      s.used.push(m[1])
      break
    case 'repeal':
    case 'keep': {
      const law = m[2],
        released = [...(s.files[law] ?? [])]
      s.dust.push(take(s.chambers, m[1]))
      delete s.grounds[m[1]]
      take(s.code, law)
      clearSeal(s, law)
      if (m[0] === 'keep') {
        const successor = take(released, m[3] ?? released[0]!)
        s.chambers.push(successor)
        if (t.set === 'oak-4') s.estates = { [successor]: t.deck[m[1]]!.value, ...s.estates }
        else if (t.set === 'oak-2' && !s.successors.includes(successor)) {
          s.successors = [...s.successors, successor]
        }
      }
      s.docket.push(...released)
      delete s.files[law]
      break
    }
    case 'exchange':
      swap(s.docket, m[2], m[2] + 2)
      earn(t, s, m[1], 1)
      s.used.push(m[1])
      break
    case 'priority':
      if (t.set === 'oak-4') {
        const law = s.code.splice(m[2], 1)[0]!
        s.code.unshift(law)
        earn(t, s, m[1], 1 + (s.files[law]?.length ?? 0))
      } else swap(s.code, m[2] - 1, m[2])
      s.used.push(m[1])
      break
  }
  s.actionTaken = true
  return s
}
