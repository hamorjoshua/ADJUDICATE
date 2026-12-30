import { earnsReturn, pledgeBonus } from './pledges.ts'
import type { Table, Trait } from './cards.ts'
import type { Outlook, Spot } from './placing.ts'
import { contribution, gained, projection, signed, talentMarks, voices } from './voices.ts'
import { play, ranked, ruling, score, value, verdict, waysIn, loanTerm, outcome, type Move, type State } from './game.ts'
import { image, face, detail, nameOf, wording } from './faces.ts'
import { icon, traitIcon } from './icons.ts'
import { btn, choose, commit, hint, row, tag, zone, type Scene } from './pieces.ts'
import { familyText, member, person, setID, trait } from './print.ts'
import { interventionMenu } from './interventions.ts'

export const units = 'Voices'
const backMark =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4.5 4.5 9 9 13.5M5 9h9a5 5 0 0 1 0 10h-4"/></svg>'
const checkMark =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12.8 9.8 18 19.5 6.8"/></svg>'
// Debts are settled in order, so they are numbered like chapters. At most ten rights exist.
const roman = (n: number) => ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][n]
export const turn = (s: State, ended = false) =>
  `Call ${s.heard + (!ended && s.docket.length >= 2 ? 1 : 0)} · ${s.docket.length} on the path`
export const opening = (t: Table) => `${nameOf(t.deck[0]!)} and ${nameOf(t.deck[1]!)} seek the first seat.`
export const rewardLabel = (t: Table, id: number) => `Arrival ${id + 1} · ${nameOf(t.deck[id]!)}`
export const ending = (t: Table, s: State) =>
  `${s.chambers.length} beasts hold ${score(t, s)} of the ${t.target} voices needed after ${s.heard} calls.`
export function rules(t?: Table) {
  return [
    'Seat one of each pair at the oak. Reach the target in voices before the path runs out. Only beasts in council count. Tap any portrait to read its talent.',
    ...(t && ranked(t) ? [
      'The rights run from highest to lowest. On each call, ignore any trait both claimants have. The highest right left takes the seat for its beast, and the other waits under it. You can’t rule against it.',
      'If no right applies, the call is open. Choose either beast and grant a right to one of its traits that the other lacks. Drag that right to its place among the others, then tap the check. It will decide later calls from there. The line above each coming pair shows who the rights would seat, and changes as you move the new right. If the two beasts share both traits, seat either one without a badge. The other leaves.',
      'When the rights favor the wrong beast, change them before you rule. Use one intervention or give up a seated beast to renounce a matching right. That beast is gone forever, and those waiting under the right return to the path. Interventions marks each move that would change who can sit.',
      'You can then lend a seated beast to waive the deciding right for this call only. The next right down decides. If none is left, seat either beast without a badge. You can’t intervene again or grant a right on that call. The lender usually returns after two calls, including this one.',
    ] : []),
    ...(t?.set === setID ? [
      'Home sets the pledge. Duty sets the printed talent. Tap a right to see what its group does. Meet the cast lets you browse all 48 beasts by duty or home.',
      'Heathkin want a right in the top two. Riverkin want a right with zero or one waiting. Fenkin want a beast with the named trait first in a circle of at least two. These pledges pay 2 voices each. Meadowkin earn 3 for two or more waiting under the named right. Woodkin earn 3 when the beast seated just before or just after them wears the named badge. The Council tab shows the order of seats.',
      'Guides move beasts along the path. Changing places or sending a claimant to the rear earns them 1 voice for good. Wardens care about rank or waiting circles. Diggers break out of a circle or gain voices by sharing a badge.',
      'Heralds gain 3 permanent voices on their first return from lending. A ribbon alone gives no return bonus.',
      'Stewards can name a successor or yield their seat. A successor can be any beast waiting under the right you give up, and it gains the departing beast’s number for good. Each beast can inherit just once. Yielding passes no voices on, but it costs no right, and the beast you seat wears that right’s badge. Run ribbons can give any duty an extra talent.',
    ] : []),
    ...(t?.set === 'oak-2' ? [
      'Each seated beast can earn 2 extra voices for its pledge. Heathkin want a right in the top two. Riverkin want a right with at most one waiting beast. Meadowkin want at least two. Woodkin look for a fellow council member and Fenkin for a waiting beast. Tap a portrait for the exact condition.',
      'Beasts with “A short absence” or “Speak for any beast” gain 3 voices on their first return from lending. A ribbon gives only the quicker return.',
    ] : []),
    ...(t && ranked(t) ? [] : [
    'Choose a home or duty that belongs to just one claimant. Grant that trait a right, drag it to its place among the others, highest first, and tap the check. The other beast waits under it. Tap a right to see its badge holders, waiting beasts and matching claimants on the path. A red numeral shows its place in the debt queue. Without a distinct trait, seat either beast without a badge. The other leaves.',
    'An existing right can claim a seat. Cite the highest applicable right, choose either side in a conflict, or grant a fresh right to a claimant. The first opposing right you defeat is owed a seat. The oldest applicable debt binds the next choice and creates no new debt.',
    'Before a call, use one intervention or renounce a matching right. Renouncing costs the seated beast forever, clears the debt and returns the waiting circle to the path. Open Interventions to choose an effect and review its cost. Tap Council or Waiting on a phone to find a beast. Compare voices explains the totals under each pair.',
    'You can then lend a seated beast to waive one matching claim. Its right stays, but any debt on it clears. No more interventions or new rights this call. If no claim remains, seat either beast without a badge. The lender usually returns after two calls, including this one.',
    ]),
  ]
}
const outlook = (t: Table, s: State, pair: number): Outlook => {
  const next = verdict(t, s, pair)
  return next
    ? { side: next.side, text: traitIcon(next.law) + trait(next.law) + ' seat ' + nameOf(t.deck[next.id]!) }
    : { side: -1, text: 'Open call' }
}

export function explain(t: Table, s: State, m: Move): string {
  const n = (id: number) => nameOf(t.deck[id]!)
  const who = n(m[0] === 'rule' ? s.docket[m[1]]! : m[1])
  switch (m[0]) {
    case 'rule':
      return `Seat ${who}${m[2] ? (m[3] < 0 ? ' by ' : ' and grant ') + trait(m[2]) + (m[3] < 0 ? '' : ' at ' + (m[3] + 1)) : ' without a badge'}`
    case 'plead': {
      const gains = earnsReturn(t.deck[m[1]]!) && !s.lent.includes(m[1])
      return `Lend ${who} through call ${s.heard + loanTerm(t, m[1])} to waive ${trait(m[2])}` +
        (gains ? ' · +3 on return' : '')
    }
    case 'repeal':
    case 'keep': {
      const ids = s.files[m[2]] ?? []
      return `Give up ${who} forever to renounce ${trait(m[2])}${m[0] === 'keep' ? ' · seat ' + n(m[3] ?? ids[0]!) : ''} · ${ids.length - Number(m[0] === 'keep')} return to the path`
    }
    case 'trade':
      return `Seat ${n(m[3] ?? s.files[m[2]]![0]!)}${t.set === 'oak-4' ? ' by ' + trait(m[2]) : ''} · ${who} waits under ${trait(m[2])}`
    case 'reopen':
      return `${who} returns ${s.files[m[2]]!.length} from ${trait(m[2])} to the path`
    case 'priority':
      if (t.set === 'oak-4') return `${who} ${m[2] ? 'moves' : 'keeps'} ${trait(s.code[m[2]]!)} ${m[2] ? 'to' : 'at'} the top`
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

export function scene(t: Table, s: State, moves: Move[], selection: string, panel = 'call'): Scene {
  const card = (id: number) => t.deck[id]!,
    n = (id: number) => nameOf(card(id))
  const tapped = (id: number) => selection === 'c' + id
  const right = s.code.find((law) => selection === 'right-' + law)
  const selected = s.chambers.find(tapped)
  const badge = right ?? (selected === undefined ? undefined : s.grounds[selected])
  const companions = badge ? s.chambers.filter((id) => id !== selected && s.grounds[id] === badge) : []
  const linked = new Set([...companions, ...(right ? (s.files[right] ?? []) : [])])
  const bearsRight = (id: number) => right && (card(id).color === right || card(id).emblem === right)
  const marks = (id: number) => talentMarks(card(id), s, moves)
  // A claimant's pledge counts as earned if any seat offered on this call pays it.
  function earns(id: number) {
    if (s.chambers.includes(id)) return pledgeBonus(t, s, card(id)) > 0
    const side = s.docket.indexOf(id)
    if (side < 0 || side > 1) return
    return moves.some((m) => m[0] === 'rule' && m[1] === side && pledgeBonus(t, play(t, s, m), card(id)) > 0)
  }
  function portrait(id: number, style = 'tile', extra = '') {
    const onPath = (style === 'hero' || style === 'peek') && bearsRight(id)
    const match = onPath ? ' path-match' + (card(id).color === right ? ' match-home' : ' match-duty') : ''
    return choose(
      tapped(id) ? '' : 'c' + id,
      face(card(id), style, marks(id), true, earns(id)) + extra,
      'portrait-btn' + (tapped(id) ? ' focused' : linked.has(id) ? ' shared-badge' : match)
    )
  }
  const strict = ranked(t)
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
      const debt =
        owing < 0 ? '' : `<sup${owing ? '' : ' class="first-debt"'} aria-hidden="true">${roman(owing + 1)}</sup>`
      // Position gives the rank. A red circle holds the place in the debt queue.
      const name = `${i + 1}. ${trait(law)}${owing < 0 ? '' : ', owed a seat, ' + (owing + 1) + ' in line'}`
      return choose(
        right === law ? '' : 'right-' + law,
        `<span class="sr">${name}</span>${traitIcon(law)}${debt}`,
        'leaf' + cls + (right === law ? ' focused' : '')
      )
    })
    .join('')
  const favored = judgment?.preferred ?? (judgment?.contested && !strict ? undefined : judgment?.options[0])
  const blocked = waysIn(t, s, moves)
  const lead = !judgment
    ? 'Council closed'
    : favored
      ? `${trait(favored.law)} ${strict ? 'seat' : judgment.preferred ? 'require' : 'favor'} <em>${n(s.docket[favored.side]!)}</em>`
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
      const result = projection(t, s, move)
      const end = outcome(t, result.after)
      const owed = end === 'playing' ? debtsOf(result.after) : []
      return { move, ...result, end, owed, debt: owed.find((law) => !debts.includes(law)) }
    })
  const current = score(t, s)
  const change = (delta: number) => (delta && current ? ' (' + signed(delta) + ')' : '')
  const reasons = (lines: string[]) =>
    lines.length
      ? '<span class="reasons">' + lines.map((v) => '<span>' + v + '</span>').join('') + '</span>'
      : ''
  const shortfall =
    decisions.length && decisions.every((d) => d.end === 'lost')
      ? t.target - Math.max(...decisions.map((d) => d.points))
      : 0
  // Show one-use talents before loans and permanent sacrifices on each portrait.
  const interventions = moves.filter((m) => m[0] !== 'rule')
  const priority = (m: Move) => (m[0] === 'repeal' || m[0] === 'keep' ? 2 : m[0] === 'plead' ? 1 : 0)
  interventions.sort((a, b) => priority(a) - priority(b))
  const close = choose('', 'Close', 'link-btn')
  let dock = ''
  let placing: { law: Trait; spots: Spot[]; at: number } | undefined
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
          const text = law ? (cite ? (strict ? 'Seat by ' : 'Cite ') : 'Grant ') + ground : 'Seat freely'
          const key = `rank-${side}-${law}`
          const chosen = selection === key && group.length > 1
          if (chosen) {
            const spots: Spot[] = group.map(({ move: m, delta, debt, after }, i) => ({
              move: moves.indexOf(m),
              total: gained([delta]),
              place: i === s.code.length ? 'last' : 'above ' + trait(s.code[i]!),
              debt: debt ? `${traitIcon(debt)}You’ll owe ${trait(debt)}` : '',
              earned: pledgeBonus(t, after, card(id)) > 0,
              // The pair is gone after this call, so the next one stands first.
              ...(strict ? { ahead: [0, 1].filter((k) => after.docket.length > k * 2 + 1).map((k) => outlook(t, after, k)) } : {}),
            }))
            placing = { law: law!, spots, at: spots.length - 1 }
          }
          const label = gained(group.map(({ delta }) => delta))
          const caption = `<b>${text}</b><small>${label}</small>`
          if (chosen)
            return choose('', `<b>${text}</b><small>${placing!.spots.at(-1)!.total}</small>`, 'primary chosen')
          return group.length > 1
            ? choose(key, caption + icon('Next'), 'primary')
            : commit(moves, first, caption)
        })
        .join('')
      const moving = selection.startsWith(`rank-${side}-`) && !!placing
      const classes = ['party']
      if (moving) classes.push('moving')
      if (favored?.side === side) classes.push('favored')
      if (supports(card(id).color)) classes.push('supports-home')
      if (supports(card(id).emblem)) classes.push('supports-duty')
      let note = ''
      const debt = options[0]?.debt
      if (moving) note = `<div class="debt placing-debt">${placing!.spots.at(-1)!.debt}</div>`
      else if (actions && options.every((choice) => choice.debt === debt)) {
        if (debt) note = `<div class="debt">${traitIcon(debt)}You’ll owe ${trait(debt)}</div>`
        else if (favored?.side === side && decisions.some((choice) => choice.debt))
          note = `<div class="honor">${traitIcon(favored.law)}No new debt</div>`
      }
      const status = judgment?.preferred?.side === side ? tag('Seat owed') : ''
      const unavailable = judgment?.preferred ? 'Bound by ' + trait(judgment.preferred.law) : 'No claim'
      if (blocked?.id === id) {
        // Say why this beast can't be seated. The ways round it are interventions.
        const own = judgment!.claims.find((c) => c.side === side)?.law
        const why = own ? `${traitIcon(own)}${trait(own)} rank lower` : 'No right of its own'
        return `<div class="${classes.join(' ')} outranked">${portrait(id, 'hero')}<div class="reason">${why}</div></div>`
      }
      return `<div class="${classes.join(' ')}">${portrait(id, 'hero')}${status}${actions || hint(unavailable)}${note}</div>`
    })
    .join('')
  const piece = placing
    ? `<button type="button" class="leaf placing" data-at="${placing.at}" data-name="${trait(placing.law)}" data-spots='${JSON.stringify(placing.spots).replaceAll("'", '&#39;')}' aria-label="${trait(placing.law)}, last. Drag or use the arrow keys.">${traitIcon(placing.law)}</button>` +
      `<div class="settle">${btn(checkMark, 'move', placing.spots[placing.at]!.move, 'confirm')}${choose('', '<span class="sr">Back</span>' + backMark, 'retreat')}</div>`
    : ''
  const evidence = `<aside class="branch${placing ? ' ordering' : ''}" aria-label="Rights, highest first">${tag('Rights')}${bough + piece || (active ? '<span class="none">None yet</span>' : '')}</aside>`
  const ahead = s.docket.slice(2, 6)
  const coming = ['Next pair', 'Then'].map((label, i) => {
    const pair = ahead.slice(i * 2, i * 2 + 2)
    const next = strict && pair.length > 1 ? (placing?.spots.at(-1)!.ahead?.[i] ?? outlook(t, s, i + 1)) : undefined
    return pair.length
      ? `<div class="coming"${next ? ` data-seats="${next.side}"` : ''}>` +
          '<div class="billing">' +
          tag(i === 0 && ahead.length === 1 ? 'Next beast' : label) +
          (next ? `<span class="outlook">${next.text}</span>` : '') +
          '</div>' +
          '<div class="path">' +
          pair.map((id) => portrait(id, 'peek')).join('') +
          '</div></div>'
      : ''
  })
  const next = active
    ? ahead.length
      ? '<div class="along">' + coming.join('') + '</div>'
      : hint('Last pair on the path')
    : ''
  const compare = active
    ? choose(selection === 'scores' ? '' : 'scores', icon('Oak') + ' Compare voices', 'compare')
    : ''
  if (selection === 'scores') {
    const choices = decisions.map(({ move: [, side, law, rank], points, delta, lines, debt }) => {
      const action = !law ? 'Seat freely' : (rank < 0 ? (strict ? 'Seat by ' : 'Cite ') : 'Grant ') + trait(law)
      const where =
        rank < 0 || !s.code.length
          ? ''
          : rank === s.code.length
            ? ' · Last'
            : ' · Above ' + trait(s.code[rank]!)
      return (
        '<li><div><b>' +
        n(s.docket[side]!) +
        ' · ' +
        action +
        where +
        '</b><strong>' +
        voices(points) +
        change(delta) +
        '</strong></div>' +
        reasons(lines) +
        (debt ? hint('Seat owed to ' + trait(debt)) : '') +
        '</li>'
      )
    })
    dock =
      row(tag('Council now · ' + voices(current)), close) + '<ul class="totals">' + choices.join('') + '</ul>'
  }
  const roots = `<section class="roots${(judgment?.contested && !strict) || judgment?.preferred ? ' dispute' : ''}"><h2>${placing ? `Place <em>${trait(placing.law)}</em>` : lead}</h2>${s.skipped ? tag(trait(s.skipped) + ' waived') : ''}<div class="parties">${claimants}</div>${compare}${!ahead.length ? next : ''}</section>`
  const board = (cards: string) => '<div class="circle">' + cards + '</div>'
  const seated = s.chambers
    .map((id) => {
      const law = s.grounds[id]
      const label = law ? traitIcon(law) + member(law) : 'No badge'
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
    tag(voices(current))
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
      (t.set === setID ? hint(familyText(right)) : '') +
      (debts.includes(right)
        ? hint(
            'Debt ' +
              (debts.indexOf(right) + 1) +
              (judgment?.preferred?.law === right ? ' · Binding now' : ' · Pending')
          )
        : '') +
      hint('In council · ' + (companions.map(n).join(', ') || 'None')) +
      hint('Waiting · ' + (waitingHere.map(n).join(', ') || 'None'))
    // Match traits only on visible pairs. Shared traits cannot decide a call.
    for (const [i, label] of ['This call', 'Next pair', 'Then'].entries()) {
      const pair = s.docket.slice(i * 2, i * 2 + 2)
      const matches = pair.filter(bearsRight)
      if (!matches.length) continue
      const note =
        matches.length === 2
          ? ' · Shared, no claim'
          : i === 0 && s.skipped === right
            ? ' · Waived'
            : strict
              ? ' · ' + (verdict(t, s, i)?.law === right ? 'Decides' : 'Outranked by ' + trait(verdict(t, s, i)!.law))
            : i === 0 && supports(right)
              ? ' · Can cite'
              : ''
      dock += hint(label + ' · ' + matches.map(n).join(' and ') + note)
    }
  }
  const id = Number(selection.slice(1))
  if (selection.startsWith('c') && card(id)) {
    const choices = interventions.filter((m) => m[1] === id)
    const breakdown = s.chambers.includes(id) ? contribution(t, s, id) : ''
    const related = companions.length ? hint('Sharing the badge · ' + companions.map(n).join(', ')) : ''
    const valueNow = s.chambers.includes(id)
      ? tag(
          (s.grounds[id] ? member(s.grounds[id]!) + ' badge' : 'No badge') +
            ' · ' +
            value(t, s, id) +
            ' voices now'
        ) + related
      : ''
    dock =
      row(detail(card(id)), close) +
      (t.set === setID ? hint(person(card(id)).occupation + ' · ' + person(card(id)).subject) : '') +
      valueNow +
      (breakdown ? hint(breakdown) : '') +
      wording(card(id), marks(id), earns(id)) +
      '<div class="intervene">' +
      choices
        .map((m) => {
          const { points, delta, lines } = projection(t, s, m)
          return commit(
            moves,
            m,
            explain(t, s, m) + hint(voices(points) + ' after this' + change(delta)) + reasons(lines),
            m[0] === 'keep' || m[0] === 'repeal' ? 'warn' : 'primary'
          )
        })
        .join('') +
      '</div>' +
      '<p class="story">' +
      person(card(id)).story +
      '</p>'
  }
  const actors = new Set(interventions.map((m) => m[1])).size
  const open =
    selection === 'interventions' || /^(group|plan|actor)-/.test(selection)
  const warning = shortfall
    ? 'Ruling now falls ' + (decisions.length > 1 ? 'at least ' : '') + shortfall + ' short'
    : ''
  const helpers = new Set(blocked?.moves.map((m) => m[1])).size
  const label = helpers
    ? helpers + ' can seat ' + n(blocked!.id)
    : actors + (actors === 1 ? ' beast can act' : ' beasts can act')
  const notice = actors
    ? choose(
        open ? '' : 'interventions',
        `<span>${icon('Ready')} Interventions</span><span>${warning || label}</span>${icon(open ? 'CloseMenu' : 'Next')}`,
        'interventions' + (warning ? ' urgent' : '')
      )
    : warning
      ? '<div class="interventions urgent">' + warning + '</div>'
      : ''
  if (open && actors) dock = interventionMenu(t, s, moves, selection, (m) => explain(t, s, m))
  const pages = [
    ['call', 'Call', 0],
    ['council', 'Council', s.chambers.length + s.stayed.length],
    ['waiting', 'Waiting', files.length],
    ['gone', 'Gone', s.dust.length],
  ] as const
  const tabs =
    active && s.heard > 0
      ? '<nav class="board-pages" aria-label="At the oak">' +
        pages
          .map(([id, title, count]) =>
            id === 'call' || count
              ? btn(
                  title + (count ? ' <b>' + count + '</b>' : ''),
                  'panel',
                  id,
                  panel === id ? 'selected' : 'soft'
                )
              : ''
          )
          .join('') +
        '</nav>'
      : ''
  return {
    notice,
    body: `<div class="beside">${evidence}<div class="board">${tabs}<div class="gathering" data-panel="${active ? panel : 'all'}">${roots}<div class="ledger">
      ${ahead.length ? next : ''}<div class="records">
      <div class="in-council">${council}</div><div class="waiting">${waiting}</div><div class="gone">${gone}</div>
    </div></div></div></div></div>`,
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
