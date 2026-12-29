import { pledgeBonus, pledgeText, returnBonus, successorBonus } from './pledges.ts'
import { book, type Card, type Clause, type Power, type Table } from './cards.ts'
import { play, score, value, type Move, type State } from './game.ts'
import { nameOf, type TalentMark } from './faces.ts'
import { trait } from './print.ts'

const actions: Partial<Record<Power, Move[0]>> = {
  Exchange: 'exchange', Priority: 'priority', Mandate: 'reopen',
  Writ: 'delay', Appeal: 'appeal', Redress: 'trade',
}
export function talentMarks(c: Card, s: State, moves: Move[]): TalentMark[] {
  return [c.power!, ...(c.extra ?? [])].map((power) => {
    const action = actions[power]
    if (action) {
      if (s.used.includes(c.id)) return 'Spent'
      return moves.some((m) => m[0] === action && m[1] === c.id) ? 'Ready' : 'Timed'
    }
    if (power === 'Amnesty' && moves.some((m) => m[0] === 'keep' && m[1] === c.id)) return 'Ready'
    if (power === 'Advocate') return 'Timed'
    return 'value' in book[power] ? 'Bonus' : 'Passive'
  })
}

export const voices = (n: number) => n + (n === 1 ? ' voice' : ' voices')
export const signed = (n: number) => n > 0 ? '+' + n : n < 0 ? '−' + Math.abs(n) : '0'
// What a choice adds, as its button says it: +8 Voices, or +5 or +8 Voices.
export function gained(deltas: number[]) {
  const each = [...new Set(deltas)].sort((a, b) => a - b).map((n) => (n ? signed(n) : '+0'))
  const list = each.length > 1 ? each.slice(0, -1).join(', ') + ' or ' + each.at(-1) : each[0]!
  return list + (each.length === 1 && Math.abs(deltas[0]!) === 1 ? ' Voice' : ' Voices')
}

// Keep the engine's contribution for the total. Ask each scoring clause
// separately to explain changes, including bonuses from run ribbons.
function bonuses(t: Table, s: State, id: number, before?: State) {
  const card = t.deck[id]!
  const parts: string[] = []
  for (const power of [card.power!, ...(card.extra ?? [])]) {
    const clause: Clause = book[power]
    if (!clause.value) continue
    const { value } = clause
    const amount = (state: State) => value({ table: t, state, card })
    const change = amount(s) - (before ? amount(before) : 0)
    if (!change) continue
    const reason = power === 'Headnote'
      ? trait(card.emblem) + (change > 0 ? ' first' : ' no longer first')
      : power === 'Registry'
        ? 'waiting under ' + trait(card.color)
        : change > 0 ? 'shared badge' : 'badge no longer shared'
    parts.push(signed(change) + (before ? ' · ' : ' ') + reason)
  }
  const pledge = pledgeBonus(t, s, card) - (before ? pledgeBonus(t, before, card) : 0)
  if (pledge) parts.push(signed(pledge) + ' · ' + pledgeText(card)!.label + (pledge < 0 ? ' lost' : ''))
  const back = returnBonus(s, card) - (before ? returnBonus(before, card) : 0)
  if (back) parts.push(signed(back) + ' · first return')
  const inherited = successorBonus(s, card) - (before ? successorBonus(before, card) : 0)
  if (inherited) parts.push(signed(inherited) + (t.set === 'oak-3' ? ' · inherited voices' : ' · named successor'))
  const earned = (s.earned[id] ?? 0) - (before?.earned[id] ?? 0)
  if (earned) parts.push(signed(earned) + ' · earned by acting')
  return parts
}

export function contribution(t: Table, s: State, id: number) {
  const extra = bonuses(t, s, id)
  return extra.length ? [t.deck[id]!.value + ' base', ...extra].join(' · ') : ''
}

export function projection(t: Table, s: State, move: Move) {
  const after = play(t, s, move)
  const points = score(t, after)
  const lines: string[] = []
  const adjustments: string[] = []
  const name = (id: number) => nameOf(t.deck[id]!)
  for (const id of after.chambers) {
    if (!s.chambers.includes(id)) {
      const returned = s.stayed.some((loan) => loan.id === id)
      lines.push(name(id) + (returned ? ' returns ' : ' ') + signed(t.deck[id]!.value))
      lines.push(...bonuses(t, after, id))
    } else {
      for (const part of bonuses(t, after, id, s)) {
        adjustments.push(name(id) + ' ' + part)
      }
    }
  }
  for (const id of s.chambers) {
    if (!after.chambers.includes(id)) lines.push(name(id) + ' ' + signed(-value(t, s, id)))
  }
  return { after, points, delta: points - score(t, s), lines: [...lines, ...adjustments] }
}
