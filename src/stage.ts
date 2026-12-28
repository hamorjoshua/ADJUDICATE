import type { Table, Trait } from './cards.ts'
import { ruling, play, score, value, loanTerm, outcome, type Move, type State } from './game.ts'
import { image, face, detail, nameOf, wording } from './faces.ts'
import { traitIcon } from './icons.ts'
import { choose, commit, hint, row, tag, zone, type Scene } from './pieces.ts'
import { trait, person } from './print.ts'

export const units = 'Voices'
export const turn = (s: State, ended = false) =>
  `Call ${s.heard + (!ended && s.docket.length >= 2 ? 1 : 0)} · ${s.docket.length} on the path`
export const opening = (t: Table) => `${nameOf(t.deck[0]!)} and ${nameOf(t.deck[1]!)} seek the first seat.`
export const rewardLabel = (t: Table, id: number) => `Arrival ${id + 1} · ${nameOf(t.deck[id]!)}`
export const ending = (t: Table, s: State) =>
  `${s.chambers.length} beasts hold ${score(t, s)} of the ${t.target} voices needed after ${s.heard} calls.`
export function rules() {
  return [
    'Seat one of each pair at the oak. Reach the target in voices before the path runs out. Only beasts in council count. Tap any portrait to read its talent.',
    'Choose a home or duty that belongs to just one claimant. Grant that trait a right and place it on the bough, highest first. The other beast waits under it. Tap a right to see who entered and who waits under it. Without a distinct trait, seat either beast without a badge. The other leaves.',
    'An existing right can claim a seat. Cite the highest applicable right, choose either side in a conflict, or grant a fresh right to a claimant. The first opposing right you defeat is owed a seat. The oldest applicable debt binds the next choice and creates no new debt.',
    'Before a call, use one intervention or renounce a matching right. Renouncing costs the seated beast forever, clears the debt and returns the waiting circle to the path. Tap a seated or waiting beast for choices.',
    'You can then lend a seated beast to waive one matching claim. Its right stays, but any debt on it clears. No more interventions or new rights this call. If no claim remains, seat either beast without a badge. The lender usually returns after two calls, including this one.',
  ]
}

export function explain(t: Table, s: State, m: Move): string {
  const n = (id: number) => nameOf(t.deck[id]!)
  const who = n(m[0] === 'rule' ? s.docket[m[1]]! : m[1])
  switch (m[0]) {
    case 'rule':
      return `Seat ${who}${m[2] ? (m[3] < 0 ? ' by ' : ' and grant ') + trait(m[2]) + (m[3] < 0 ? '' : ' at ' + (m[3] + 1)) : ' without a badge'}`
    case 'plead':
      return `Lend ${who} through call ${s.heard + loanTerm(t, m[1])} to waive ${trait(m[2])}`
    case 'repeal':
    case 'keep': {
      const ids = s.files[m[2]] ?? []
      return `Give up ${who} forever to renounce ${trait(m[2])}${m[0] === 'keep' ? ' · seat ' + n(ids[0]!) : ''} · ${ids.length - Number(m[0] === 'keep')} return to the path`
    }
    case 'trade':
      return `Seat ${n(s.files[m[2]]![0]!)} · ${who} waits under ${trait(m[2])}`
    case 'reopen':
      return `${who} returns ${s.files[m[2]]!.length} from ${trait(m[2])} to the path`
    case 'priority':
      return `${who} swaps ${trait(s.code[m[2] - 1]!)} and ${trait(s.code[m[2]]!)}`
    case 'exchange':
      return `${who} swaps ${n(s.docket[m[2]]!)} and ${n(s.docket[m[2] + 2]!)}`
    case 'delay':
      return `${who} sends ${n(s.docket[m[2]]!)} to fourth place`
    case 'appeal':
      return `${who} trades places with ${n(s.docket[m[2]]!)}`
  }
}

const debtsOf = (s: State) => (s.dissent ? [s.dissent, ...s.waiting] : s.waiting)
const voices = (amount: number) => amount + (amount === 1 ? ' voice' : ' voices')

export function scene(t: Table, s: State, moves: Move[], selection: string): Scene {
  const card = (id: number) => t.deck[id]!,
    n = (id: number) => nameOf(card(id))
  const tapped = (id: number) => selection === 'c' + id
  const right = s.code.find((law) => selection === 'right-' + law)
  const selected = s.chambers.find(tapped)
  const badge = right ?? (selected === undefined ? undefined : s.grounds[selected])
  const companions = badge ? s.chambers.filter((id) => id !== selected && s.grounds[id] === badge) : []
  const linked = new Set([...companions, ...(right ? (s.files[right] ?? []) : [])])
  const portrait = (id: number, style = 'tile', extra = '') =>
    choose(
      tapped(id) ? '' : 'c' + id,
      face(card(id), style) + extra,
      'portrait-btn' + (tapped(id) ? ' focused' : linked.has(id) ? ' shared-badge' : '')
    )
  const debts = debtsOf(s)
  const active = moves.length > 0
  const judgment = active ? ruling(t, s) : null
  // Only highlight rights the player can actually cite on this call.
  const supports = (law: Trait) => judgment?.options.some((option) => option.law === law)
  const bough = s.code
    .map((law, i) => {
      const owing = debts.indexOf(law)
      const cls =
        judgment?.preferred?.law === law
          ? ' binding'
          : s.skipped === law
            ? ' waived'
            : supports(law)
              ? ' claimant'
              : ''
      const debt = owing < 0 ? '' : `<sup aria-label="Debt ${owing + 1}">${owing + 1}</sup>`
      return choose(
        right === law ? '' : 'right-' + law,
        `<b>${i + 1}</b> ${traitIcon(law)}${trait(law)}${debt}`,
        'leaf' + cls + (right === law ? ' focused' : '')
      )
    })
    .join('')
  const evidence = `<div class="branch">${bough ? tag('Rights') + bough : active ? tag('Grant the first right') : ''}</div>`
  const favored = judgment?.preferred ?? (judgment?.contested ? undefined : judgment?.options[0])
  const lead = !judgment
    ? 'Council closed'
    : favored
      ? `${trait(favored.law)} ${judgment.preferred ? 'requires' : 'favors'} <em>${n(s.docket[favored.side]!)}</em>`
      : judgment.contested
        ? 'Rival claims'
        : s.skipped
          ? 'Choose freely'
          : 'Who takes the seat?'
  // A grant can move an existing right off the top. Evaluate every placement,
  // including returning loans and any changes to other beasts' contributions.
  const decisions = moves
    .filter((m) => m[0] === 'rule')
    .map((move) => {
      const after = play(t, s, move)
      const points = score(t, after)
      const owed = outcome(t, after) === 'playing' ? debtsOf(after) : []
      return { move, points, owed, debt: owed.find((law) => !debts.includes(law)) }
    })
  const total = (m: Move) => score(t, play(t, s, m))
  const close = choose('', 'Close', 'link-btn')
  let dock = ''
  const claimants = s.docket
    .slice(0, active ? 2 : 0)
    .map((id, side) => {
      const options = decisions.filter(({ move }) => move[1] === side)
      const actions = [...new Set(options.map(({ move }) => move[2]))]
        .map((law) => {
          const group = options.filter(({ move }) => move[2] === law)
          const first = group[0]!.move
          const ground = law ? trait(law) : 'No badge'
          const cite = first[3] === -1
          const text = law ? (cite ? 'Cite ' : 'Grant ') + ground : 'Seat freely'
          const key = `rank-${side}-${law}`
          if (selection === key) {
            const owed = group.map((item) => item.owed.map(trait).join(', '))
            const same = owed.every((list) => list === owed[0])
            dock =
              row(detail(card(id)), close) +
              tag(`Seat ${n(id)} · ${text}`) +
              hint(
                `${n(s.docket[1 - side]!)} ${law ? 'waits under ' + ground : 'leaves'}.${same && owed[0] ? ' Owed · ' + owed[0] : ''}`
              ) +
              '<div class="inserts">' +
              group
                .map(({ move: m, points }, i) => {
                  const rank = m[3]
                  const where =
                    rank < 0
                      ? 'Confirm'
                      : rank === s.code.length
                        ? 'Last'
                        : `${rank + 1} · Above ${trait(s.code[rank]!)}`
                  const note = !same && owed[i] ? hint('Owed · ' + owed[i]) : ''
                  return commit(moves, m, where + hint(voices(points)) + note)
                })
                .join('') +
              '</div>'
          }
          const scores = [...new Set(group.map(({ points }) => points))].sort((a, b) => a - b)
          const label = scores.length === 1 ? voices(scores[0]!) : scores.join(' or ') + ' voices'
          const caption = `<b>${text}</b><small>${label}</small>`
          return group.length > 1
            ? choose(key, caption + '<i aria-hidden="true">›</i>', 'primary')
            : commit(moves, first, caption)
        })
        .join('')
      const classes = ['party']
      if (favored?.side === side) classes.push('favored')
      if (supports(card(id).color)) classes.push('supports-home')
      if (supports(card(id).emblem)) classes.push('supports-duty')
      let note = ''
      const debt = options[0]?.debt
      if (actions && options.every((choice) => choice.debt === debt)) {
        if (debt) note = `<div class="debt">${traitIcon(debt)}You’ll owe ${trait(debt)} a seat</div>`
        else if (favored?.side === side && decisions.some((choice) => choice.debt))
          note = `<div class="honor">${traitIcon(favored.law)}No new debt</div>`
      }
      const status = judgment?.preferred?.side === side ? tag('Seat owed') : ''
      const unavailable = judgment?.preferred ? 'Bound by ' + trait(judgment.preferred.law) : 'No claim'
      return `<div class="${classes.join(' ')}">${portrait(id, 'hero')}${status}${actions || hint(unavailable)}${note}</div>`
    })
    .join('')
  const ahead = s.docket.slice(2, 6)
  const paths = ahead.map((id) => portrait(id, 'peek')).join('')
  const sequence = `<div class="sequence"><span>${ahead.length === 1 ? 'Next beast' : 'Next pair'}</span>${ahead.length > 2 ? '<span>Then</span>' : ''}</div>`
  const next = active
    ? paths
      ? '<div class="along">' + sequence + '<div class="path">' + paths + '</div></div>'
      : hint('Last pair on the path')
    : ''
  const roots = `<section class="roots${judgment?.contested || judgment?.preferred ? ' dispute' : ''}">${evidence}<h2>${lead}</h2>${s.skipped ? tag(trait(s.skipped) + ' waived') : ''}<div class="parties">${claimants}</div>${next}</section>`
  const board = (cards: string) => '<div class="circle">' + cards + '</div>'
  const seated = s.chambers
    .map((id) => {
      const law = s.grounds[id]
      const label = law ? traitIcon(law) + trait(law) : 'No badge'
      return portrait(id, 'tile', `<span class="contribution">${label} · ${value(t, s, id)}</span>`)
    })
    .join('')
  const lent = s.stayed
    .map(({ id, due }) => portrait(id, 'tile borrowed', hint('Back after ' + due)))
    .join('')
  const council = zone(
    'In council',
    seated || lent
      ? board(seated + lent)
      : hint(
          active
            ? 'Tap a portrait for its talent. Choose a right below the beast you want to seat.'
            : 'No seats held'
        ),
    tag(voices(score(t, s)))
  )
  // A single file can share its title. Label individual cards when files mix.
  const occupied = s.code.filter((law) => s.files[law]?.length)
  const single = occupied.length === 1 ? occupied[0] : undefined
  const files = occupied.flatMap((law) => {
    const label = single ? '' : `<span class="file-label">${traitIcon(law)}${trait(law)}</span>`
    return s.files[law]!.map((id) => portrait(id, 'tile', label))
  })
  const waiting = files.length
    ? zone(
        single ? 'Waiting under ' + trait(single) : 'Waiting under',
        board(files.join('')),
        tag('Oldest first')
      )
    : ''
  const gone = s.dust.length ? zone('Left the oak', board(s.dust.map((id) => portrait(id)).join(''))) : ''
  if (right) {
    const waitingHere = s.files[right] ?? []
    dock =
      row(tag(traitIcon(right) + trait(right) + ' · Right ' + (s.code.indexOf(right) + 1)), close) +
      hint('In council · ' + (companions.map(n).join(', ') || 'None')) +
      hint('Waiting · ' + (waitingHere.map(n).join(', ') || 'None'))
  }
  const id = Number(selection.slice(1))
  if (selection.startsWith('c') && card(id)) {
    const choices = moves.filter((m) => m[0] !== 'rule' && m[1] === id)
    const related = companions.length ? hint('Sharing the badge · ' + companions.map(n).join(', ')) : ''
    const valueNow = s.chambers.includes(id)
      ? tag(
          (s.grounds[id] ? trait(s.grounds[id]!) + ' badge' : 'No badge') +
            ' · ' +
            value(t, s, id) +
            ' voices now'
        ) + related
      : ''
    dock =
      row(detail(card(id)), close) +
      valueNow +
      wording(card(id)) +
      (s.used.includes(id) ? hint('Once-only action spent') : '') +
      '<div class="intervene">' +
      choices
        .map((m) =>
          commit(
            moves,
            m,
            explain(t, s, m) + hint(total(m) + ' voices after this'),
            m[0] === 'keep' || m[0] === 'repeal' ? 'warn' : 'primary'
          )
        )
        .join('') +
      '</div>'
  }
  return {
    body: `<div class="gathering">${roots}<div class="records">${council}${waiting}${gone}</div></div>`,
    dock,
  }
}

export function history(t: Table, s: State, m: Move) {
  const id = m[0] === 'rule' ? s.docket[m[1]] : m[1]
  return (
    '<div class="history-entry">' +
    (id === undefined ? '' : image(person(t.deck[id]!))) +
    '<span>' +
    explain(t, s, m) +
    '</span></div>'
  )
}
