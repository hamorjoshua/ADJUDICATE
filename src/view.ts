import { icon } from './icons.ts'
import { loanTerm, reply, ruling, play, score, value, type State, type Move } from './game.ts'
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
    case 'appeal':
      return 'Swap filed ' + name(m[1]) + ' with ' + name(s.docket[m[2]]!)
    case 'delay':
      return 'Move ' + name(s.docket[m[2]]!) + ' to fourth on the docket'
    case 'trade':
      return 'File ' + name(m[1]) + ' under ' + m[2] + ' and retain ' + name(s.files[m[2]]![0]!)
    case 'reopen':
      return 'Return ' + s.files[m[2]]!.length + ' from the ' + m[2] + ' file. Keep the law and winner.'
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
    'Keep winners in chambers until their current total reaches the target. Each case has two parties. The next two hearings are public. Tap a party to read its abilities. The numbers on verdicts show your new total.',
    'If no law applies, choose a winner’s unique trait and insert it into the code. If the traits are identical you choose freely. A shared trait cannot decide.',
    ...(t.revised
      ? [
          t.edition === 3
            ? 'Choose a printed ground to cite an existing law or write a new one. You can write for either party even if other laws apply. Only a binding seal or a plea stops new law. Each button shows the resulting total or opens the choice of rank.'
            : 'Each ruling also gives the losing party a precedent. Rule on color and the other color enters last. Rule on an emblem and the other emblem enters last. Laws already in the code keep their rank.',
          'When the losing side has a claim, its highest opposing law earns a dissent seal after an open ruling. The oldest seal that distinguishes the parties binds the court, then clears. The numbers beside red diamonds give seal order. Other seals wait. Pleading against or repealing a sealed law also clears its seal.',
        ]
      : [
          'When laws favor both sides, you may cite either side. The highest opposing law gets the dissent seal if vacant. A sealed law must win the next hearing it distinguishes, unless challenged. The seal then clears. Laws favoring just one side apply in order.',
        ]),
    ...(t.edition === 3
      ? [
          'Tap a card for its full text. An Appeal in a file can trade places with a party. You may use one chamber or file action before a plea. The small diamonds mark pending dissents.',
        ]
      : []),
    'Tap a card in chambers to challenge a law. A plea normally lends the card for two verdicts, skips the law for this case and keeps its file intact. When no other law applies choose freely. Only one plea per hearing.',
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
  const card = (i: number) =>
    choose('c' + i, face(t.deck[i]!), 'card-button ' + (i === selected ? 'selected-card' : ''))
  const actions = moves.filter((m) => m[0] !== 'rule' && m[1] === selected)
  const subject = chosen
    ? row('<b>' + full(chosen) + '</b>', choose('', 'Close', 'link-btn')) + hint(wording(chosen))
    : ''
  function caseSide(i: number) {
    const party = t.deck[s.docket[i]!]!
    const choices = moves.filter((m) => m[0] === 'rule' && m[1] === i)
    const causes = Array.from(new Set(choices.map((m) => m[2])))
    const seal =
      t.live && !decision?.preferred && (t.revised || !s.dissent)
        ? decision?.claims.find((c) => c.side !== i)?.law
        : null
    const buttons = causes
      .map((law) => {
        const options = choices.filter((m) => m[2] === law),
          m = options[0]!
        const standing = m[0] === 'rule' ? reply(t, s, i, m[2]) : null
        const note = standing ? hint(standing + ' enters last') : ''
        if (options.length > 1) {
          return choose('rank-' + i + '-' + law, 'Write ' + law + ' ' + icon('Next'), 'primary draft') + note
        }
        const name = law ? (m[3] === -1 ? 'Cite ' : 'Write ') + law : 'Keep'
        return commit(moves, m, name + ' · ' + price(m), 'primary' + (m[3] === -1 ? '' : ' draft')) + note
      })
      .join('')
    return (
      '<div class="litigant">' +
      card(party.id) +
      (buttons || '<span class="barred">Bound by ' + decision?.law + '</span>') +
      (buttons && seal ? '<span class="objection">' + seal + ' dissents</span>' : '') +
      '</div>'
    )
  }
  const drafting = moves.some((m) => m[0] === 'rule' && m[3] >= 0)
  const argument = decision?.preferred
    ? 'Dissent binds · ' + decision.preferred.law
    : decision?.contested && t.live
      ? 'Opposing precedents'
      : decision?.law
        ? drafting
          ? 'Cite or write a law'
          : decision.law + ' decides'
        : drafting
          ? 'Write a law'
          : 'Free verdict'
  const seals = [s.dissent, ...s.waiting].filter((law) => law !== null)
  const dispute = t.live && (decision?.contested || decision?.preferred || (decision?.law && drafting))
  // Three separate surfaces keep the code, decision and upcoming
  // hearings visible without duplicating a tracked card.
  const evidence =
    t.live && s.code.length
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
              (seal < 0 ? '' : '<b aria-label="Dissent ' + (seal + 1) + '">' + icon('Dissent') + (seal + 1) + '</b>') +
              '</span>'
            )
          })
          .join('') +
        '</div></section>'
      : ''
  const upcoming =
    '<section class="docket-paper" aria-label="Upcoming hearings">' +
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
    (s.docket.length < 4 ? '<p class="final-pair">Final pair on the docket</p>' : '') +
    '</section>'
  const bench = active
    ? '<div class="bench' +
      (dispute ? ' dispute' : '') +
      '">' +
      evidence +
      '<section class="judgment"><h2>' +
      argument +
      '</h2><div class="parties">' +
      caseSide(0) +
      caseSide(1) +
      '</div></section>' +
      upcoming +
      '</div>'
    : ''
  const filedActions = Array.from(new Set(moves.flatMap((m) => (m[0] === 'appeal' ? [m[1]] : []))))
  const calls = filedActions.length
    ? '<div class="calls">' +
      filedActions.map((id) => choose('c' + id, 'Appeal · ' + full(t.deck[id]!), 'soft')).join('') +
      '</div>'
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
  const dust = s.dust.length ? zone('Dismissed', rail('dust', s.dust.map((i) => card(i)).join(''))) : ''
  const body =
    '<div class="court"><div>' +
    bench +
    calls +
    chamber +
    stayed +
    '</div><div>' +
    code +
    dust +
    '</div></div>'
  let dock = ''
  if (selection.startsWith('rank-')) {
    const [, i, l] = selection.split('-')
    const order = moves.filter((m) => m[0] === 'rule' && m[1] === Number(i) && m[2] === l)
    const objection = decision?.claims.find((c) => c.side !== Number(i))?.law
    dock =
      row(
        '<b>Write ' + l + (objection ? ' · ' + objection + ' dissents' : '') + '</b>',
        choose('', 'Cancel', 'link-btn')
      ) +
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
          label =
            'Plead ' +
            m[2] +
            (t.live
              ? loanTerm(t, m[1]) === 1
                ? ' · back after this verdict'
                : ' · lend for 2 verdicts'
              : ' · return to docket')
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
        : payment
          ? '<div class="challenges">' + payment + '</div>'
          : '')
  }
  return { body, dock }
}
