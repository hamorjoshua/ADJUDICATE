import { ruling, value, type State, type Move } from './game.ts'
import type { Table } from './cards.ts'
import {
  full,
  label,
  two,
  stamp,
  chip,
  flex,
  section,
  intro,
  hint,
  tag,
  face,
  tiny,
  type Menu,
} from './pieces.ts'
export const title = 'Adjudicate'
export const units = 'Chambers'
export const help = [
  'Reach the target using the cards you still hold in chambers. Spending a card reduces your score. You lose below target with fewer than two parties left.',
  'Read the code from the top. The first law held by exactly one party decides who wins. Ignore shared traits. Numbers give points but have no legal force.',
  'If no law applies, favor one of the winner’s unique traits and rank it anywhere in the code. Two identical sets of traits allow a free verdict.',
  'Before a plea you may spend one chamber action. Repeal by discarding a retained card with the law’s trait. Return its filed losers to the back of the docket, oldest first. Exchange and Priority are alternative chamber actions.',
  'Once per case, plead by returning a retained card with the deciding trait to the back. Skip that law and obey the next applicable law. If no law remains, choose freely without adding one.',
  'Keep the winner. File the loser under the deciding law, or send it to dust after a free verdict. Check the target after every action.',
  'In Deal 01 either Red or Moon wins you the same 8. Compare the next two hearings before committing.',
]
export const turn = (s: State) => 'Hearing ' + two(s.heard + 1) + ' · ' + s.docket.length + ' left'
export const opening = (t: Table) =>
  [0, 2, 4].map((i) => label(t.deck[i]!) + ' vs ' + label(t.deck[i + 1]!)).join(' · ')
export function ending(_t: Table, s: State) {
  return (
    s.heard +
    ' hearings decided. You retained ' +
    s.chambers.length +
    ' winners and wrote ' +
    s.code.length +
    ' laws still in force.'
  )
}
export function explain(t: Table, s: State, m: Move): string {
  const name = (id: number) => full(t.deck[id]!)
  switch (m[0]) {
    case 'rule':
      return (
        'Keep ' +
        name(s.docket[m[1]]!) +
        (m[2] === null
          ? ' by free verdict'
          : m[3] < 0
            ? ' under ' + m[2]
            : ' and rank ' + m[2] + ' at ' + (m[3] + 1))
      )
    case 'plead':
      return 'Return ' + name(m[1]) + ' to skip ' + m[2]
    case 'repeal':
    case 'keep':
      return (
        'Discard ' +
        name(m[1]) +
        ' to repeal ' +
        m[2] +
        (m[0] === 'keep' ? ' and keep ' + name(s.files[m[2]]![0]!) : '')
      )
    case 'priority':
      return 'Use ' + name(m[1]) + ' to swap ' + s.code[m[2] - 1] + ' and ' + s.code[m[2]]
    case 'exchange':
      return 'Use ' + name(m[1]) + ' to exchange ' + (m[2] ? 'right' : 'left') + ' parties'
  }
}
export function board(t: Table, s: State) {
  const card = (id: number) => tiny(t.deck[id]!)
  const preview = [2, 4]
    .filter((i) => s.docket[i + 1] !== undefined)
    .map(
      (i) =>
        '<div class="pair"><div>' +
        card(s.docket[i]!) +
        '</div><i>vs</i><div>' +
        card(s.docket[i + 1]!) +
        '</div></div>'
    )
    .join('')
  const code = s.code
    .map(
      (law, i) =>
        '<div class="law">' +
        flex('<b>' + (i + 1) + '</b>', stamp(law), hint((s.files[law]?.length ?? 0) + ' filed')) +
        '<div class="inventory">' +
        (s.files[law] ?? []).map((id) => '<div>' + card(id) + '</div>').join('') +
        '</div></div>'
    )
    .join('')
  const held = s.chambers
    .map((id) => flex(card(id), hint((s.used.includes(id) ? 'Used · ' : '') + '+' + value(t, s, id))))
    .join('')
  return (
    section('Next hearings', preview || hint('No further pair is waiting.'), 'In order') +
    section('The code', code || hint('Your first reason will become law.'), 'Highest first') +
    section('Chambers', held || hint('Keep winners here.'), String(s.chambers.length)) +
    (s.dust.length ? section('Dust', '<div class="inventory">' + s.dust.map(card).join('') + '</div>') : '')
  )
}
export function context(t: Table, s: State) {
  if (s.docket.length < 2) return ''
  const { side, law } = ruling(t, s)
  const summary = s.code
    .map((l, i) => chip(i + 1 + ' ' + l + (s.skipped === l ? ' · skipped' : l === law ? ' · decides' : '')))
    .join('')
  return (
    (summary ? '<div class="flex">' + summary + '</div>' : '') +
    '<div class="parties">' +
    [0, 1]
      .map(
        (i) => '<div class="' + (side === i ? 'favored' : '') + '">' + face(t.deck[s.docket[i]!]!) + '</div>'
      )
      .join('') +
    '</div>'
  )
}
const actions = {
  plead: 'Plead',
  repeal: 'Repeal',
  priority: 'Priority',
  exchange: 'Exchange',
  keep: 'Amnesty',
} as const
const acts = Object.keys(actions) as (keyof typeof actions)[]
export function controls(t: Table, s: State, menu: Menu, narrowed: boolean) {
  const item = menu.choices[0]!
  if (narrowed) {
    if (item[0] === 'rule') {
      return (
        intro('Rank ' + item[2], 'The first law held by just one party will decide later hearings.') +
        menu.choices
          .map((m) => {
            if (m[0] !== 'rule') return ''
            const order = s.code.map((l) => '<span>' + l + '</span>')
            order.splice(m[3], 0, '<b>' + m[2] + '</b>')
            return menu.move(m, '<span class="lineup">' + order.join(' › ') + '</span>', 'choice')
          })
          .join('')
      )
    }
    const branch = menu.branch(
      menu.choices,
      'Which retained card?',
      (m) => m[1],
      (id) => tiny(t.deck[id]!) + hint(value(t, s, id) + ' in chambers')
    )
    const subtitle =
      item[0] === 'plead'
        ? 'Skip one law this hearing. The payment goes to the back of the docket.'
        : item[0] === 'repeal' || item[0] === 'keep'
          ? 'Discard a winner. The law leaves the code and its losers return in order.'
          : 'Spend your chamber action. This card can use its ability once.'
    return (
      intro(actions[item[0]], subtitle) +
      (branch || menu.choices.map((m) => menu.move(m, explain(t, s, m))).join(''))
    )
  }
  const { side, law } = ruling(t, s),
    options = menu.list('rule')
  const verdicts = law
    ? menu.move(options[0]!, 'Keep ' + label(t.deck[s.docket[side]!]!), 'primary')
    : '<div class="columns">' +
      [0, 1]
        .map(
          (i) =>
            '<div>' +
            [...new Set(options.filter((m) => m[1] === i).map((m) => m[2]))]
              .map((reason) => {
                const choices = options.filter((m) => m[1] === i && m[2] === reason)
                const text = reason ? 'Favor ' + reason : 'Keep ' + label(t.deck[s.docket[i]!]!)
                return choices.length === 1
                  ? menu.move(choices[0]!, text, 'primary')
                  : menu.group(choices, text + ' ›', 'primary')
              })
              .join('') +
            '</div>'
        )
        .join('') +
      '</div>'
  const more = acts.map((op) => menu.group(menu.list(op), actions[op])).join('')
  const free = options[0]?.[2] === null
  return (
    intro(
      law ? law + ' decides' : free ? 'Free verdict' : 'Give a reason',
      law
        ? 'Only the ' +
            (side ? 'right' : 'left') +
            ' party bears ' +
            law +
            '. It wins under the first applicable law.'
        : free
          ? 'Choose either winner. No new law will be written.'
          : 'Choose why a party wins. That reason becomes a law.'
    ) +
    verdicts +
    (more ? tag('Before the verdict') + '<div class="choices">' + more + '</div>' : '')
  )
}
