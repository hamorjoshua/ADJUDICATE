import { member, person, trait } from './print.ts'
import type { Card, Table, Trait } from './cards.ts'
import type { State } from './game.ts'

// The home determines the kind of promise. Each member of that home
// looks for a different trait. The first printing and blank simulations have none.
export function pledge(c: Card) {
  if (c.printKey && c.archive !== 'oak-1') return person(c).pledge as Trait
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
      if (!c.archive) {
        // Company means the beast seated just before or just after this one.
        const at = s.chambers.indexOf(c.id)
        const beside = at < 0 ? [] : [s.chambers[at - 1], s.chambers[at + 1]]
        return beside.some((id) => id !== undefined && s.grounds[id] === key) ? pledgeValue(c) : 0
      }
      return s.chambers.some((id) => id !== c.id && matches(id)) ? 2 : 0
    case 'Violet':
      if (!c.archive) {
        const leads = s.code.some((right) => {
          const circle = s.files[right]
          return circle && circle.length >= 2 && matches(circle[0]!)
        })
        return leads ? 2 : 0
      }
      return s.code.some((right) => s.files[right]?.some(matches)) ? 2 : 0
    case 'Gold':
      return (s.files[key]?.length ?? 0) >= 2 ? pledgeValue(c) : 0
  }
}

export const pledgeValue = (c: Card) => !c.archive && (c.color === 'Gold' || c.color === 'Green') ? 3 : 2

export function returnBonus(s: State, c: Card) {
  return earnsReturn(c) && s.lent.includes(c.id) ? 3 : 0
}

export function earnsReturn(c: Card) {
  return (c.power === 'Advocate' || c.power === 'Equity') && !!pledge(c)
}

export function successorBonus(s: State, c: Card) {
  return s.estates[c.id] ?? (s.successors.includes(c.id) ? 3 : 0)
}

// The short label fits under the portrait. Use the full condition in the
// drawer and the reason for score changes in Compare voices.
export function pledgeText(c: Card) {
  const key = pledge(c)
  if (!key) return
  const name = trait(key)
  const who = member(key)
  const kin = who === name
  switch (c.color) {
    case 'Red':
      return { label: name + ' in top two', condition: name + ' rank first or second' }
    case 'Blue':
      return { label: name + ' · 0–1 waiting', condition: name + ' have a right with at most one beast waiting under it' }
    case 'Green':
      if (!c.archive)
        return { label: who + ' badge beside', condition: 'the beast seated just before or just after this one wears the ' + who + ' badge' }
      return { label: who + ' ally', condition: 'another seated beast is ' + (kin ? '' : 'a ') + who }
    case 'Violet':
      if (!c.archive)
        return {
          label: who + ' first of 2+',
          condition: (kin ? 'one of the ' : 'a ') + who + ' heads a waiting circle of two or more beasts',
        }
      return { label: who + ' waiting', condition: (kin ? 'one of the ' : 'a ') + who + ' waits in any circle' }
    case 'Gold':
      return { label: name + ' · 2+ waiting', condition: 'two or more beasts wait under ' + name }
  }
}
