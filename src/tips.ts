import type { Table, Trait } from './cards.ts'
import { nameOf } from './faces.ts'
import { ranked, ruling, score, waysIn, type State, type Move } from './game.ts'
import { familyText, member, setID, trait } from './print.ts'
import type { Tip } from './tour.ts'
import { gained, projection, voices } from './voices.ts'

// Use the same ruling and move indices as the visible buttons. The tour
// doesn't know the solution or inspect any beast beyond the visible path.
export function boardTips(t: Table, s: State, moves: Move[], selection: string) {
  const steps: Tip[] = []
  const add = (id: string, target: string, title: string, text: string, auto = true) =>
    steps.push({ id, target, title, text, auto })
  const name = (id: number) => nameOf(t.deck[id]!)
  if (!moves.length) {
    add(
      'end',
      '.result h2',
      'The council has spoken',
      `You finished with ${score(t, s)} of ${t.target} voices. Open Log to trace the rulings that brought you here.`,
      false
    )
    return steps
  }
  if (selection.startsWith('rank-')) {
    const placements = moves.filter((m) => m[0] === 'rule' && selection === `rank-${m[1]}-${m[2]}`)
    const first = projection(t, s, placements[0]!)
    const last = projection(t, s, placements.at(-1)!)
    const contrast =
      first.delta === last.delta
        ? ranked(t)
          ? 'The voices come to the same either way, so look at the pairs ahead.'
          : `Both bring ${gained([first.delta])} now. The order can still decide a later seat.`
        : `First brings ${gained([first.delta])} and Last brings ${gained([last.delta])}. Check whose bonus changes.`
    add(
      'rank',
      '.leaf.placing',
      'Choose where the right sits',
      `Drag ${trait(placements[0]![2] as Trait)} to its place among the rights, highest first. Then tap the check. ${ranked(t) ? 'The line above each coming pair shows who would be seated from there. ' : ''}${contrast}`
    )
    return steps
  }
  if (selection.startsWith('right-')) {
    add(
      'links',
      '.dock .row',
      'Follow this right',
      'Look for matching badges in council and highlighted traits on the path. If both claimants share a trait, it can’t decide between them.',
      false
    )
    return steps
  }
  if (selection === 'interventions' || selection.startsWith('group-')) {
    add(
      'actors',
      '.action-cards .action-card',
      'Choose who acts',
      'These beasts can act now. The tabs separate abilities, loans and beasts you can give up for good. Tap one to see its choices. Nothing happens until you confirm.'
    )
    return steps
  }
  if (/^(actor|plan)-/.test(selection) || selection === 'scores') {
    add(
      'review',
      '.dock .row',
      'Compare the totals',
      'These totals include bonuses and changes to other beasts. You can close the drawer to leave your council as it is.',
      false
    )
    return steps
  }
  if (selection.startsWith('c')) {
    const who = Number(selection.slice(1))
    const actions = moves.filter((m) => m[0] !== 'rule' && m[1] === who)
    const loan = actions.find((m) => m[0] === 'plead')
    if (loan) {
      add(
        'lend',
        `.dock [data-action="move"][data-key="${moves.indexOf(loan)}"]`,
        'Lend a voice',
        ranked(t)
          ? 'Lending waives the deciding right for this call. The next right down decides. You can’t intervene again or grant a right this call. Check when the lender returns.'
          : 'Lending waives one claim and clears its debt. You can’t intervene again or grant a new right this call. Check when the lender returns.'
      )
    } else if (actions.length) {
      add(
        'act',
        '.dock .intervene button',
        'A move before the ruling',
        'Each choice shows the new council total. You can use one intervention or renounce a right before ruling. You may still lend after that.',
        false
      )
    } else {
      add(
        'talent',
        '.dock .talent',
        'Read a talent',
        'The symbol beside the talent tells you when it works. Tap Rules for the key to every symbol.',
        false
      )
    }
    return steps
  }
  const opening = !s.heard
  const { preferred, contested, options } = ruling(t, s)
  const rules = moves.filter((m) => m[0] === 'rule')
  // Point below the last opening choice so all its alternatives stay visible.
  const first = opening ? rules.filter((m) => m[1] === 0).at(-1)! : rules[0]!
  const [, side, law, rank] = first
  const winner = s.docket[side]!
  const other = s.docket[1 - side]!
  const c = t.deck[winner]!
  add(
    'goal',
    '.tally',
    'Gather a council',
    `Seat one beast from each pair at the oak. Gather ${t.target} voices before the path runs out. Only council members count.`,
    opening
  )
  if (preferred) {
    add(
      'bound',
      '.leaf.binding',
      'A seat is owed',
      `The seat owed to ${trait(preferred.law)} is the oldest debt that applies. You must seat ${name(winner)} unless you change the claim before ruling.`
    )
  } else if (s.skipped) {
    add(
      'waived',
      '.roots h2',
      'One claim set aside',
      `${trait(s.skipped)} are waived for this call. ${options.length ? 'The remaining rights decide who can take the seat.' : 'Neither side has a claim. You can seat either beast without a badge.'}`
    )
  } else if (contested && ranked(t)) {
    const lower = ruling(t, s).claims.find((c) => c.side !== side)!.law
    add(
      'outranked',
      '.roots h2',
      'The higher right decides',
      `Both beasts have a right. ${trait(law!)} rank above ${trait(lower)}, so ${name(winner)} takes the seat.`
    )
  } else if (contested) {
    add(
      'conflict',
      '.roots h2',
      'The rights disagree',
      'Each beast has a claim. Choose either side, but the first opposing right will be owed a seat. A red numeral shows its place in line.'
    )
  }
  if (s.code.length) {
    const top = s.code[0]!
    add(
      'rights',
      '.branch .leaf',
      'A ruling shapes later calls',
      ranked(t)
        ? `${trait(top)} rank first. The highest right that only one claimant has decides the call. Tap a right to find its badge holders and the beasts waiting under it.`
        : `${trait(top)} rank first. A right can claim a seat when just one beast has its trait. Tap a right to find its badge holders and the beasts waiting under it.`
    )
    if (s.dissent && !preferred)
      add(
        'debt',
        '.leaf .first-debt',
        'A debt can wait',
        `You owe ${trait(s.dissent)} a seat. A debt only binds a call when its trait belongs to just one claimant. The oldest applicable debt goes first.`
      )
  }
  if (s.docket.length > 2 && s.heard > 0) {
    add(
      'path',
      '.coming',
      'Look down the path',
      ranked(t)
        ? 'The line above each pair shows who the rights would seat. An open call is yours to decide. Changing the rights can change both.'
        : 'These beasts will come to the oak next. Look at their homes and duties before you grant a right that might decide a later seat.'
    )
  }
  const blocked = waysIn(t, s, moves)
  if (blocked?.moves.length)
    add(
      'overturn',
      'button.interventions',
      'Seat the other beast',
      `The rights keep ${name(blocked.id)} out. Open Interventions to see who can change that before you rule.`
    )
  if (moves.some((m) => m[0] !== 'rule')) {
    add(
      'intervene',
      'button.interventions',
      'Before you rule',
      'Open Interventions to see who can act. Review the cost in voices before you commit.',
      s.heard >= 2
    )
  }
  add(
    'traits',
    `.parties .portrait-btn[data-key="c${winner}"]`,
    'Read a claimant',
    t.set === setID
      ? `${name(winner)} is ${member(c.color)}. Home sets the pledge, duty sets the talent. ${familyText(c.emblem)}`
      : `${name(winner)} is ${member(c.color)} and a ${member(c.emblem)}, and brings ${c.value} base voices. A shared trait can’t decide a seat.`,
    opening
  )
  if (!law) {
    add(
      'free',
      '.party .primary',
      'Choose freely',
      'Neither beast has a distinct claim. Seat either one without a badge. The other leaves the oak.',
      opening
    )
  } else if (rank < 0) {
    add(
      'cite',
      `[data-action="move"][data-key="${moves.indexOf(first)}"]`,
      ranked(t) ? 'Let the right decide' : 'Cite an existing right',
      ranked(t)
        ? `${trait(law)} seat ${name(winner)}. The button shows what that brings, including bonuses.`
        : `Cite ${trait(law)} to seat ${name(winner)} under an existing right. The number on the button is your new council total, including bonuses.`,
      !preferred && !contested && s.heard >= 2
    )
  } else if (!s.code.length) {
    const points = projection(t, s, first).points
    const bonus = opening && points > c.value ? ` (${c.value} base + ${points - c.value} bonus)` : ''
    add(
      'grant',
      `[data-action="move"][data-key="${moves.indexOf(first)}"]`,
      'Grant a right',
      `Grant ${trait(law)} would seat ${name(winner)} and bring you to ${voices(points)}${bonus}. ${name(other)} would wait under that right.`,
      opening
    )
  } else {
    add(
      'grant-rank',
      `[data-key="rank-${side}-${law}"]`,
      'Write a new right',
      ranked(t)
        ? 'Neither beast has a right here, so the call is open. Tap Grant to choose where this one ranks.'
        : 'Tap Grant to choose a place for this right. The totals show what your council could earn in each position.',
      false
    )
  }
  return steps
}
