import source from './cast.json' with { type: 'json' }
import rows from './orders.json' with { type: 'json' }
import second from './oak-2-cast.json' with { type: 'json' }
import secondRows from './oak-2.json' with { type: 'json' }
import first from './oak-1-cast.json' with { type: 'json' }
import firstRows from './oak-1.json' with { type: 'json' }
import type { Card, Power, Table, Trait } from './cards.ts'
import type { Move } from './game.ts'

export const setID = 'oak-3' as const
export const title = 'The Speaking Oak'
export const setName = 'The Year the Ford Went Under'
export const print = source.ability
// Ribbons retain the basic talent. Only the new printed talents confer
// lasting support for a returning lender or a chosen successor.
export function talentText(power: Power, set?: Table['set']) {
  const base = (set === setID ? print : second.ability)[power].text
  if (!set || set === 'oak-1') return base
  if (power === 'Redress' && set === setID)
    return base + ' A Steward badge gives the incoming beast 2 permanent voices, once per beast.'
  if (power === 'Advocate' || power === 'Equity')
    return base + ' Gain 3 voices permanently on the first return from lending.'
  if (power === 'Amnesty')
    return base + (set === setID
      ? ' The successor gains 2 permanent voices. A beast can inherit voices only once.'
      : ' The successor gains 3 permanent voices, once per beast.')
  return base
}
// Retired duty keys stay distinct, even in old move logs and pledge text.
const traits = { ...second.traits, ...source.traits }
const members = { ...second.members, ...source.members }
export const trait = (t: Trait) => traits[t]
export const member = (t: Trait) => members[t]
// A right and its corresponding chapter in the cast list use the same description.
const families = {
  Star: 'Guides move claimants along the path or bring a waiting circle back.',
  Herald: 'Heralds can return early or speak for anyone. Their first return earns 3 voices.',
  Warden: 'Wardens change the order of rights or score for rank and waiting beasts.',
  Steward: 'Stewards give up seats. A Steward badge lets them pass on 2 voices even when they yield.',
  Key: 'Diggers can break out of a waiting circle or earn 4 voices for sharing a badge.',
  Red: 'Heathkin earn 2 voices when their chosen right ranks first or second.',
  Blue: 'Riverkin earn 2 voices for a right with at most one beast waiting.',
  Green: 'Woodkin earn 3 voices when the beast seated just before or after them wears a particular badge.',
  Violet: 'Fenkin earn 2 voices when a beast with the named trait heads a waiting circle of two or more.',
  Gold: 'Meadowkin earn 3 voices for two or more beasts waiting under a particular right.',
}
export const familyText = (key: Trait) => key in families ? families[key as keyof typeof families] : ''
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

// The first printing stored its changes relative to the second. Reconstruct
// against that frozen edition so later names and occupations cannot leak in.
const secondCast = second.cards as typeof cast
const secondByKey = new Map(secondCast.map((c) => [c.key, c]))
const firstCast = first.cards.map((c) => ({ ...secondByKey.get(c.key)!, ...c })) as typeof cast
const firstByKey = new Map(firstCast.map((c) => [c.key, c]))
const sets = {
  'oak-1': { cast: firstCast, cards: firstByKey, rows: firstRows as typeof orders, rosters: first.rosters },
  'oak-2': { cast: secondCast, cards: secondByKey, rows: secondRows as typeof orders, rosters: second.rosters },
  'oak-3': { cast, cards: byKey, rows: orders, rosters },
}
export const castFor = (set: Table['set']) => sets[set ?? setID].cast
export const person = (card: Card) => sets[card.archive ?? setID].cards.get(card.printKey!)!
export const ordersFor = (set: Table['set']) => sets[set ?? setID].rows
export function rosterFor(index: number, set: Table['set']) {
  const { roster } = ordersFor(set)[index]!
  return sets[set ?? setID].rosters.find((r) => r.key === roster)
}

export function printed(index: number, rank: number, set: Table['set'] = setID): Table {
  const row = ordersFor(set)[index]!
  return deal(row.order, row.targets[rank]!, set)
}
// A stable print key follows the character. The integer ID is a local arrival
// position used by legal moves, run ribbons, animations and replay.
export function deal(order: string[], target: number, set: Table['set'] = setID): Table {
  const members = sets[set].cards
  const deck = order.map((printKey, id) => {
    const { color, emblem, value, power } = members.get(printKey)!
    const card = { id, printKey, color, emblem, value, power }
    return set === setID ? card : { ...card, archive: set }
  })
  return { set, edition: 3, live: true, revised: true, target, deck }
}
