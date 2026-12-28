import { reply, ruling, play, score, value, type State, type Move } from './game.ts'
import type { Table } from './cards.ts'
import {
  choose,
  commit,
  full,
  label,
  two,
  stamp,
  zone,
  hint,
  tag,
  row,
  face,
  wording,
  rail,
  type Scene,
} from './pieces.ts'
export const title = 'Adjudicate'
export const units = 'Chambers'
const classic = [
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
            : ' and rank ' + m[2] + ' at ' + (m[3] + 1)) +
        (reply(t, s, m[1], m[2]) ? ' · add ' + reply(t, s, m[1], m[2]) + ' last' : '')
      )
    case 'plead':
      return (t.live ? 'Lend ' : 'Return ') + name(m[1]) + ' to skip ' + m[2]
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
export function rewardLabel(t: Table, id: number) {
  return full(t.deck[id]!)
}
export function rules(t: Table) {
  if (!t.live) return classic
  return [
    'Keep winners in chambers until their current total reaches the target. Each case has two parties. The next two hearings are public. Tap a party to see the effect of each possible verdict.',
    'If no law applies, choose a winner’s unique trait and insert it into the code. If the traits are identical you choose freely. A shared trait cannot decide.',
    ...(t.revised
      ? [
          'Each ruling also gives the losing party a precedent. Rule on color and the other color enters last. Rule on an emblem and the other emblem enters last. Laws already in the code keep their rank.',
          'If both sides have grounds, cite either side. The highest opposing law earns a dissent seal. The oldest seal that distinguishes the parties binds the court, then clears. The ◆ numbers give seal order. Other seals wait. Pleading against or repealing a sealed law also clears its seal.',
        ]
      : [
          'When laws favor both sides, you may cite either side. The highest opposing law gets the dissent seal if vacant. A sealed law must win the next hearing it distinguishes, unless challenged. The seal then clears. Laws favoring just one side apply in order.',
        ]),
    'Tap a card in chambers to challenge a law. A plea lends the card for two verdicts, skips the law for this case and keeps its file intact. When no other law applies choose freely. Only one plea per hearing.',
    'Before a plea, you may take one chamber action. Repeal costs a matching card permanently. All losing parties filed under that law return to the docket in order. Exchange and Priority are alternative actions.',
    'File the loser under the deciding law or send it to dust on a free verdict. Winners remember the law that decided their case. A free verdict or amnesty supplies no law. Check bonuses after each move. Below target, you lose with fewer than two docket cards left.',
  ]
}
export function scene(t: Table, s: State, moves: Move[], selection: string): Scene {
  const active = moves.length > 0
  const decision = active ? ruling(t, s) : null
  const selected = selection.startsWith('c') ? Number(selection.slice(1)) : -1
  const chosen = t.deck[selected]
  const price = (m: Move) => {
    const after = play(t, s, m)
    return score(t, after)
  }
  const card = (i: number, large = false) =>
    choose('c' + i, face(t.deck[i]!, large), 'card-button ' + (i === selected ? 'selected-card' : ''))
  const actions = moves.filter((m) => m[0] !== 'rule' && m[1] === selected)
  const subject = chosen
    ? row('<b>' + full(chosen) + '</b>', choose('', 'Close', 'link-btn')) + hint(wording(chosen))
    : ''
  function caseSide(i: number) {
    const party = t.deck[s.docket[i]!]!
    const choices = moves.filter((m) => m[0] === 'rule' && m[1] === i)
    const causes = Array.from(new Set(choices.map((m) => m[2])))
    const buttons = causes
      .map((law) => {
        const options = choices.filter((m) => m[2] === law),
          m = options[0]!
        const standing = m[0] === 'rule' ? reply(t, s, i, m[2]) : null
        const counter = standing ? hint(standing + ' enters last') : ''
        if (options.length > 1) {
          const totals = options.map(price)
          const low = Math.min(...totals),
            high = Math.max(...totals)
          return choose(
            'rank-' + i + '-' + law,
            'Write ' + law + ' · ' + low + (low === high ? '' : '–' + high) + ' ›' + counter,
            'primary'
          )
        }
        const name = law ? (m[3] === -1 ? 'Cite ' : 'Favor ') + law : 'Keep ' + party.value
        const seal =
          t.live && decision?.contested && !decision.preferred && (t.revised || !s.dissent)
            ? decision.claims.find((c) => c.side !== i)?.law
            : null
        return commit(
          moves,
          m,
          name + ' · ' + price(m) + counter + (seal ? hint(seal + ' gets dissent') : ''),
          'primary'
        )
      })
      .join('')
    return (
      '<div class="litigant">' +
      card(party.id, true) +
      (buttons || '<span class="barred">Bound by ' + decision?.law + '</span>') +
      '</div>'
    )
  }
  const argument = decision?.preferred
    ? 'Dissent binds · ' + decision.preferred.law
    : decision?.contested && t.live
      ? 'Opposing precedents'
      : decision?.law
        ? decision.law + ' decides'
        : s.skipped
          ? 'Free verdict'
          : 'Hear the parties'
  let consequence = s.skipped
    ? 'The plea suspends ' + s.skipped + ' for this case.'
    : decision?.law
      ? 'Only the controlling law may decide. Challenge it from chambers.'
      : 'Your reason becomes law. Numbers on verdicts show the new total.'
  if (!decision?.reasons[0]?.length && active)
    consequence = 'The two parties share both traits. Keep either without a law.'
  const seals = [s.dissent, ...s.waiting].filter((law) => law !== null)
  const dispute = t.live && (decision?.contested || decision?.preferred)
  // Use the same physical docket cards here instead of rendering a second copy.
  const evidence = dispute
    ? '<section class="evidence" aria-label="Evidence"><div class="law-order">' +
      tag('Code') +
      s.code
        .map((law, i) => {
          const ground = decision?.claims.find((c) => c.law === law)
          const seal = seals.indexOf(law)
          return (
            '<span class="' +
            (law === s.skipped ? 'stayed' : ground ? 'argued' : '') +
            '">' +
            (i + 1) +
            ' ' +
            law +
            (seal < 0 ? '' : '<b aria-label="Dissent ' + (seal + 1) + '">◆' + (seal + 1) + '</b>') +
            '</span>'
          )
        })
        .join('') +
      '</div>' +
      [2, 4]
        .filter((i) => s.docket[i + 1] !== undefined)
        .map(
          (i) =>
            '<div class="brief">' +
            tag(i === 2 ? 'Next' : 'Then') +
            card(s.docket[i]!) +
            card(s.docket[i + 1]!) +
            '</div>'
        )
        .join('') +
      (s.docket.length < 4 ? hint('Final pair on the docket') : '') +
      '</section>'
    : ''
  const bench = active
    ? '<div class="bench' +
      (dispute ? ' dispute' : '') +
      '"><div class="bench-title">' +
      (dispute ? '' : tag('In session')) +
      '<h2>' +
      argument +
      '</h2>' +
      (dispute ? '' : hint(consequence)) +
      '</div>' +
      evidence +
      '<div class="parties">' +
      caseSide(0) +
      caseSide(1) +
      '</div></div>'
    : ''
  const chamber = zone(
    'Chambers',
    s.chambers.length
      ? rail(
          'bank',
          [...s.chambers]
            .reverse()
            .map(
              (id) =>
                '<div class="retained">' +
                card(id) +
                '<span>' +
                value(t, s, id) +
                ' pts' +
                (s.grounds[id] ? ' · ' + s.grounds[id] : '') +
                (s.used.includes(id) ? ' · used' : '') +
                '</span></div>'
            )
            .join('')
        )
      : hint('The first winner takes a seat here.'),
    hint(s.chambers.length ? 'Tap a card to challenge' : '')
  )
  const stayed = s.stayed.length
    ? zone(
        'On loan',
        rail(
          'loan',
          s.stayed
            .map(
              (c) => '<div class="retained">' + card(c.id) + hint('Back in ' + (c.due - s.heard)) + '</div>'
            )
            .join('')
        )
      )
    : ''
  const code = zone(
    'Code of laws',
    s.code
      .map((law, i) => {
        const files = s.files[law] ?? []
        return (
          '<div class="law ' +
          (seals.includes(law) ? 'sealed' : '') +
          '">' +
          row(
            '<strong>' + String(i + 1) + '</strong>',
            stamp(law),
            hint(
              (seals.includes(law) ? 'Dissent ' + (seals.indexOf(law) + 1) + ' · ' : '') +
                files.length +
                ' filed'
            )
          ) +
          (files.length ? rail(law, files.map((id) => card(id)).join('')) : '') +
          '</div>'
        )
      })
      .join('') || hint('Your first ruling will set a precedent.'),
    hint('Highest first')
  )
  const next = zone(
    'On the docket',
    '<div class="forecast">' +
      [2, 4]
        .filter((i) => s.docket[i + 1] !== undefined)
        .map(
          (i, k) =>
            '<div>' +
            tag(k ? 'Then' : 'Next') +
            '<div class="hearing">' +
            card(s.docket[i]!) +
            card(s.docket[i + 1]!) +
            '</div></div>'
        )
        .join('') +
      '</div>' +
      (s.docket.length < 4 ? hint('No other full pair.') : '')
  )
  const dust = s.dust.length ? zone('Dismissed', rail('dust', s.dust.map((i) => card(i)).join(''))) : ''
  const body =
    '<div class="court"><div>' +
    bench +
    chamber +
    stayed +
    '</div><div>' +
    (dispute ? '' : next) +
    code +
    dust +
    '</div></div>'
  let dock = ''
  if (selection.startsWith('rank-')) {
    const [, i, l] = selection.split('-')
    const order = moves.filter((m) => m[0] === 'rule' && m[1] === Number(i) && m[2] === l)
    dock =
      row('<b>Insert ' + l + '</b>', choose('', 'Cancel', 'link-btn')) +
      '<div class="law-picks">' +
      order
        .map((m) =>
          m[0] !== 'rule'
            ? ''
            : commit(
                moves,
                m,
                'Rank ' +
                  (m[3] + 1) +
                  ' · ' +
                  (s.code[m[3]] ? 'above ' + s.code[m[3]] : 'last') +
                  ' · ' +
                  price(m) +
                  ' pts',
                'soft'
              )
        )
        .join('') +
      '</div>'
  } else if (chosen) {
    const payment = actions
      .map((m) => {
        const after = play(t, s, m)
        const delta = score(t, after) - score(t, s)
        let label = explain(t, s, m)
        if (m[0] === 'plead')
          label = 'Plead ' + m[2] + (t.live ? ' · lend for 2 verdicts' : ' · return to docket')
        if (m[0] === 'repeal' || m[0] === 'keep')
          label =
            'Repeal ' +
            m[2] +
            ' · discard permanently · ' +
            (s.files[m[2]]!.length - Number(m[0] === 'keep')) +
            ' back on docket' +
            (m[0] === 'keep' ? ' · keep ' + full(t.deck[s.files[m[2]]![0]!]!) : '')
        return commit(
          moves,
          m,
          label + hint((delta > 0 ? '+' : '') + delta + ' now · ' + price(m) + ' held after'),
          'choice'
        )
      })
      .join('')
    dock =
      subject +
      (s.chambers.includes(selected)
        ? row(
            '<b>' +
              value(t, s, selected) +
              ' held' +
              (s.grounds[selected] ? ' · won under ' + s.grounds[selected] : '') +
              '</b>',
            hint(score(t, s) + ' total')
          ) +
          (actions.length
            ? '<div class="challenges">' + payment + '</div>'
            : hint('No available challenge for this card.'))
        : '')
  }
  return { body, dock }
}
