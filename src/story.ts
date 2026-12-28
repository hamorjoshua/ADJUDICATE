import type { Table } from './cards.ts'
import { nameOf, image } from './faces.ts'
import { type State, type Move, score, value } from './game.ts'
import { icon, traitIcon } from './icons.ts'
import { person, trait } from './print.ts'
import { tag } from './pieces.ts'
import { signed, voices } from './voices.ts'
import type { Sequence } from './sequence.ts'

export const seal = icon('Oak')
export const premise =
  'The ford has flooded. Both banks have gathered at the last dry oak. By nightfall they must agree on a council to lead them across.'
export const opening = 'The ford is gone. Seat a council before nightfall.'

export function finale(t: Table, s: State, won: boolean) {
  return {
    headline: won ? 'The oak speaks as one' : 'A divided council',
    story: won
      ? 'From bank to bank the call goes up. The first rope sails across the flood.'
      : `The path is empty. The banks remain divided, ${voices(t.target - score(t, s))} short.`,
    detail: s.chambers.length + ' seated · ' + s.heard + (s.heard === 1 ? ' call' : ' calls'),
    faces: s.chambers.slice(-3),
  }
}
export function recap(t: Table, before: State, s: State, m: Move) {
  if (m[0] !== 'rule') return ''
  const name = (side: number) => nameOf(t.deck[before.docket[side]!]!)
  return `${name(m[1])} seated · ${name(1 - m[1])} ${m[2] ? 'waits' : 'leaves'} · ${signed(score(t, s) - score(t, before))}`
}

export function sequence(t: Table, before: State, s: State, m: Move): Sequence | null {
  if (m[0] !== 'rule') return null
  const [, side, law, rank] = m
  const start = score(t, before),
    result = score(t, s)
  const figure = (which: number, caption: string, beat: number) => {
    const member = person(t.deck[before.docket[which]!]!)
    return `<div class="verdict-face" data-beat="${beat}" style="order:${which}">
       ${image(member)}<strong>${member.name}</strong>${tag(caption)}</div>`
  }
  const returned = before.stayed
    .filter(({ id }) => s.chambers.includes(id))
    .map(({ id }) => nameOf(t.deck[id]!))
  const debt = [s.dissent, ...s.waiting].find(
    (right) => right && right !== before.dissent && !before.waiting.includes(right)
  )
  const amt = value(t, s, before.docket[side]!)
  const html = `${tag('The Speaking Oak · Call ' + s.heard)}
    <h2>A seat at the oak</h2>
    <div class="verdict">
    ${figure(side, 'Seated · ' + voices(amt), 0)}
    ${figure(1 - side, law ? 'Waiting' : 'Leaves the oak', 1)}</div>
    <div class="ruling-line" data-beat="2">
    ${law ? traitIcon(law) + ' ' + trait(law) + (rank >= 0 ? ' granted · rank ' + (rank + 1) : ' upheld') : 'Seated without a badge'}
    ${debt && s.docket.length && result < t.target ? '<small>Seat owed to ' + trait(debt) + '</small>' : ''}
    ${returned.length ? '<small>Back in council · ' + returned.join(', ') + '</small>' : ''}</div>
    <div class="reveal-total" data-beat="3">Council <b>${voices(result)} (${signed(result - start)})</b></div>`
  return {
    html,
    start,
    heading: 'Call ' + s.heard,
    cues: [{ at: 0 }, { at: 230 }, { at: 480 }, { at: 700, score: result }],
    duration: 1430,
  }
}
