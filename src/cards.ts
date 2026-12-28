export type Color = 'Red' | 'Blue' | 'Green' | 'Violet' | 'Gold'
export type Emblem = 'Moon' | 'Leaf' | 'Crown' | 'Star' | 'Key'
export type Trait = Color | Emblem

import type { State } from './game.ts'
type Bench = { card: Card; table: Table; state: State }
export type Clause = {
  text: string
  value?: (context: Bench) => number
  anyPlea?: boolean
  retainFirst?: boolean
  action?: 'exchange' | 'priority'
}
export const book = {
  Exchange: { text: 'Once, swap one party with its counterpart in the next case.', action: 'exchange' },
  Priority: { text: 'Once, swap adjacent laws to change precedence.', action: 'priority' },
  Equity: { text: 'Plead against any law.', anyPlea: true },
  Registry: {
    text: '+1 per loser filed under this color.',
    value: (c) => c.state.files[c.card.color]?.length ?? 0,
  },
  Amnesty: { text: 'On repeal you may retain the oldest released party.', retainFirst: true },
  Headnote: {
    text: '+3 while this emblem heads the code.',
    value: (c) => (c.state.code[0] === c.card.emblem ? 3 : 0),
  },
  Bloc: {
    text: '+4 with another winner here under the same law.',
    value: ({ card, state }) => {
      const basis = state.grounds[card.id]
      return basis && state.chambers.some((id) => id !== card.id && state.grounds[id] === basis) ? 4 : 0
    },
  },
  Advocate: { text: '+5 while a plea is outstanding.', value: (c) => (c.state.stayed.length ? 5 : 0) },
  Mandate: {
    text: '+6 if its color decided its case and remains law.',
    value: ({ card, state }) =>
      state.grounds[card.id] === card.color && state.code.includes(card.color) ? 6 : 0,
  },
  Writ: {
    text: '+6 if its emblem decided its case and remains law.',
    value: ({ card, state }) =>
      state.grounds[card.id] === card.emblem && state.code.includes(card.emblem) ? 6 : 0,
  },
  Appeal: {
    text: '+9 if you upheld a lower law against a higher one.',
    value: ({ state, card }) => (state.appeals.includes(card.id) ? 9 : 0),
  },
  Redress: {
    text: '+10 if dissent decided this card’s case.',
    value: ({ state, card }) => (state.redress.includes(card.id) ? 10 : 0),
  },
} satisfies Record<string, Clause>

export type Power = keyof typeof book
export const powers = Object.keys(book) as Power[]
export const effects = Object.fromEntries(powers.map((p) => [p, book[p].text])) as Record<Power, string>
export function clauses(card: Card): Clause[] {
  return [card.power, ...(card.extra ?? [])].flatMap((p) => (p ? [book[p]] : []))
}
// Classic practice uses the original six effects and reward choices.
export const presets: Record<string, Power[]> = {
  Precedent: ['Priority', 'Registry', 'Headnote'],
  Appeals: ['Exchange', 'Equity', 'Amnesty'],
}
export type Inscription = [card: number, power: Power]
// A classic run starts blank. Its first reward goes onto a single card in deal 02.
// In deal 03 the player can retain it, move it, or trade it for a different pair.
export const rewards: Inscription[] = [
  [0, 'Registry'],
  [1, 'Amnesty'],
  [2, 'Priority'],
]
export const transfers = [1, 3, 4]
export const trade: Inscription[] = [
  [1, 'Equity'],
  [2, 'Headnote'],
]
export type Face = [Color, Emblem, number, Power]
export type Card = {
  id: number
  color: Color
  emblem: Emblem
  value: number
  power: Power | null
  extra?: Power[]
}
export type Table = { live?: boolean; revised?: boolean; deck: Card[]; target: number }
export function take<T>(items: T[], item: T) {
  const index = items.indexOf(item)
  if (index < 0) throw new Error('Item is missing from its source')
  return items.splice(index, 1)[0]!
}
