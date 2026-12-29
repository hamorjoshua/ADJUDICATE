import source from './cast.json' with { type: 'json' }
import rows from './orders.json' with { type: 'json' }
import first from './oak-1-cast.json' with { type: 'json' }
import firstRows from './oak-1.json' with { type: 'json' }
import type { Card, Power, Table, Trait } from './cards.ts'
import type { Move } from './game.ts'

export const setID = 'oak-2' as const
export const title = 'The Speaking Oak'
export const setName = 'The Year the Ford Went Under'
export const print = source.ability
// Ribbons retain the basic talent. Only the new printed talents confer
// lasting support for a returning lender or a chosen successor.
export function talentText(power: Power, revised: boolean) {
  const base = print[power].text
  if (!revised) return base
  if (power === 'Advocate' || power === 'Equity')
    return base + ' Gain 3 voices permanently on the first return from lending.'
  if (power === 'Amnesty')
    return base + ' The successor gains 3 permanent voices, once per beast.'
  return base
}
// A right belongs to a whole group: Riverkin, Guards. A single beast or its
// badge takes the member's name: Riverkin, a Guard.
export const trait = (t: Trait) => source.traits[t]
export const member = (t: Trait) => source.members[t]
export const rosters = source.rosters
export const cast = source.cards as ((typeof source.cards)[number] &
  Pick<Card, 'color' | 'emblem' | 'value'> & { power: Power })[]
const byKey = new Map(cast.map((c) => [c.key, c]))
export const orders = rows as {
  seed: number
  roster: string
  order: string[]
  targets: number[]
  guide: Move[]
}[]

// The cast keeps its names, portraits and occupations across printings. Keep
// the original statistics and the lines that refer to them with the old deals.
const firstCast = first.cards.map((c) => ({ ...byKey.get(c.key)!, ...c })) as typeof cast
const firstByKey = new Map(firstCast.map((c) => [c.key, c]))
export const castFor = (set: Table['set']) => (set === 'oak-1' ? firstCast : cast)
export const person = (card: Card) => (card.firstPrint ? firstByKey : byKey).get(card.printKey!)!
export const ordersFor = (set: Table['set']) => (set === 'oak-1' ? (firstRows as typeof orders) : orders)
export function rosterFor(index: number, set: Table['set']) {
  const { roster } = ordersFor(set)[index]!
  return (set === 'oak-1' ? first.rosters : rosters).find((r) => r.key === roster)
}

export function printed(index: number, rank: number, set: Table['set'] = setID): Table {
  const row = ordersFor(set)[index]!
  return deal(row.order, row.targets[rank]!, set)
}
// A stable print key follows the character. The integer ID is a local arrival
// position used by legal moves, run ribbons, animations and replay.
export function deal(order: string[], target: number, set: Table['set'] = setID): Table {
  const members = set === 'oak-1' ? firstByKey : byKey
  const deck = order.map((printKey, id) => {
    const { color, emblem, value, power } = members.get(printKey)!
    const card = { id, printKey, color, emblem, value, power }
    return set === 'oak-1' ? { ...card, firstPrint: true } : card
  })
  return { set, edition: 3, live: true, revised: true, target, deck }
}
