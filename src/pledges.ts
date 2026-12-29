import source from './cast.json' with { type: 'json' }
import type { Card, Table, Trait } from './cards.ts'
import type { State } from './game.ts'

// The home determines the kind of promise. Each member of that home
// looks for a different trait. Old prints and blank simulations have none.
const promises = new Map(source.cards.map((c) => [c.key, c.pledge as Trait]))
export function pledge(c: Card) {
  return c.printKey && !c.firstPrint ? promises.get(c.printKey) : undefined
}
export function pledgeBonus(t: Table, s: State, c: Card) {
  const key = pledge(c)
  if (!key) return 0
  const matches = (id: number) => {
    const ally = t.deck[id]!
    return ally.color === key || ally.emblem === key
  }
  switch (c.color) {
    case 'Red':
      return s.code[0] === key || s.code[1] === key ? 2 : 0
    case 'Blue':
      return s.code.includes(key) && (s.files[key]?.length ?? 0) <= 1 ? 2 : 0
    case 'Green':
      return s.chambers.some((id) => id !== c.id && matches(id)) ? 2 : 0
    case 'Violet':
      return s.code.some((right) => s.files[right]?.some(matches)) ? 2 : 0
    case 'Gold':
      return (s.files[key]?.length ?? 0) >= 2 ? 2 : 0
  }
}

export function returnBonus(s: State, c: Card) {
  return earnsReturn(c) && s.lent.includes(c.id) ? 3 : 0
}

export function earnsReturn(c: Card) {
  return (c.power === 'Advocate' || c.power === 'Equity') && !!pledge(c)
}

export function successorBonus(s: State, c: Card) {
  return s.successors.includes(c.id) ? 3 : 0
}

// The short label fits under the portrait. Use the full condition in the
// drawer and the reason for score changes in Compare voices.
export function pledgeText(c: Card) {
  const key = pledge(c)
  if (!key) return
  const name = source.traits[key]
  const member = source.members[key]
  const kin = member === name
  switch (c.color) {
    case 'Red':
      return { label: name + ' in top two', condition: name + ' rank first or second' }
    case 'Blue':
      return { label: name + ' · 0–1 waiting', condition: name + ' have a right with at most one beast waiting under it' }
    case 'Green':
      return { label: member + ' ally', condition: 'another seated beast is ' + (kin ? '' : 'a ') + member }
    case 'Violet':
      return { label: member + ' waiting', condition: (kin ? 'one of the ' : 'a ') + member + ' waits in any circle' }
    case 'Gold':
      return { label: name + ' · 2+ waiting', condition: 'two or more beasts wait under ' + name }
  }
}
