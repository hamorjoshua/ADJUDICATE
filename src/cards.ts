export type Color = 'Red' | 'Blue' | 'Green' | 'Violet' | 'Gold'
export type Emblem = 'Moon' | 'Leaf' | 'Crown' | 'Star' | 'Key'
export type Trait = Color | Emblem
export const effects = {
  Exchange: 'Once per card, swap one party with the same side of the next case.',
  Priority: 'Once per card, swap two neighboring laws.',
  Equity: 'Pay for a plea against any law.',
  Registry: 'While retained, gain 1 per loser filed under this card’s color.',
  Amnesty: 'When spent on repeal, you may keep the oldest released loser.',
  Headnote: 'While retained, gain 3 when this emblem is the highest law.',
} as const
export type Power = keyof typeof effects
export const powers = Object.keys(effects) as Power[]
export const presets: Record<string, Power[]> = {
  Precedent: ['Priority', 'Registry', 'Headnote'],
  Appeals: ['Exchange', 'Equity', 'Amnesty'],
}
export type Inscription = [card: number, power: Power]
// A run starts blank. Its first reward goes onto a single card in deal 02.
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
export type Card = { id: number; color: Color; emblem: Emblem; value: number; power: Power | null }
export type Table = { deck: Card[]; target: number }
export function take<T>(items: T[], item: T) {
  const index = items.indexOf(item)
  if (index < 0) throw new Error('Item is missing from its source')
  return items.splice(index, 1)[0]!
}
