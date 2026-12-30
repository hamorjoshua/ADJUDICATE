import { icon, traitIcon } from './icons.ts'
import type { Card, Power, Table, Trait } from './cards.ts'
import { image, nameOf } from './faces.ts'
import { loanTerm, ranked, seatable, type Move, type State } from './game.ts'
import { earnsReturn } from './pledges.ts'
import { btn, choose, commit, hint, row } from './pieces.ts'
import { person, print, trait } from './print.ts'
import { gained, projection, signed } from './voices.ts'

const groups = [
  ['act', 'Abilities', 'Each works once a deal. One use per call.'],
  ['lend', 'Lend', 'Waive a right. The lender returns, some with +3.'],
  ['give', 'Give up', 'The beast and the right both leave for good. Those waiting are released.'],
] as const
type Group = (typeof groups)[number][0]
const groupOf: Record<Exclude<Move[0], 'rule'>, Group> = {
  exchange: 'act',
  appeal: 'act',
  delay: 'act',
  reopen: 'act',
  priority: 'act',
  trade: 'act',
  plead: 'lend',
  repeal: 'give',
  keep: 'give',
}

// Which printed ability each once-a-deal action comes from.
const verbs: Partial<Record<Move[0], Power>> = {
  exchange: 'Exchange',
  appeal: 'Appeal',
  delay: 'Writ',
  reopen: 'Mandate',
  priority: 'Priority',
  trade: 'Redress',
}

const portrait = (c: Card) =>
  `<span class="shot">${image(person(c))}<b class="${c.color}">${c.value}</b></span>`
// One figure when every choice comes to the same, else the best to the worst.
const effect = (deltas: number[]) => {
  const [best, worst] = [Math.max(...deltas), Math.min(...deltas)]
  const text =
    best !== worst
      ? `${signed(best)} to ${signed(worst)} Voices`
      : best
        ? gained([best])
        : '+0 Voices'
  return `<small class="effect ${best > 0 ? 'up' : best < 0 ? 'down' : ''}">${text}</small>`
}

// When a lender comes home, and what a first trip earns it. Late in a deal the
// path can run out while it is still away.
function back(t: Table, s: State, id: number) {
  const calls = loanTerm(t, id)
  const late = calls > Math.floor(s.docket.length / 2)
  const when = calls === 1 ? 'after this call' : 'after call ' + (s.heard + calls)
  const bonus = earnsReturn(t.deck[id]!) && !s.lent.includes(id)
  return { late, when, line: late ? 'path may end first' : (bonus ? '+3 ' : 'back ') + when }
}

// The picture and caption that tell one of a beast's choices from another.
function choice(t: Table, s: State, m: Move) {
  const at = (id: number) => t.deck[id]!
  const n = (id: number) => nameOf(at(id))
  const seal = (...laws: Trait[]) => `<span class="shot seals">${laws.map(traitIcon).join('')}</span>`
  const beasts = (count: number) => count + (count === 1 ? ' returns' : ' return')
  switch (m[0]) {
    case 'exchange': {
      const [out, incoming] = [s.docket[m[2]]!, s.docket[m[2] + 2]!]
      return [portrait(at(incoming)), n(incoming), 'in for ' + n(out)]
    }
    case 'appeal':
      return [portrait(at(s.docket[m[2]]!)), n(s.docket[m[2]]!), 'waits instead']
    case 'delay':
      return [portrait(at(s.docket[m[2]]!)), n(s.docket[m[2]]!), 'goes to fourth']
    case 'priority':
      if (t.set === 'oak-4') {
        const law = s.code[m[2]]!
        return [seal(law), trait(law), m[2] ? 'goes to the top' : 'stays on top']
      }
      return [seal(s.code[m[2]]!, s.code[m[2] - 1]!), trait(s.code[m[2]]!), 'above ' + trait(s.code[m[2] - 1]!)]
    case 'reopen':
      return [seal(m[2]), trait(m[2]), beasts(s.files[m[2]]!.length)]
    case 'trade': {
      const heir = m[3] ?? s.files[m[2]]![0]!
      return [portrait(at(heir)), n(heir), 'from under ' + trait(m[2])]
    }
    case 'plead':
      return [seal(m[2]), trait(m[2]), 'waived this call']
    case 'repeal':
      return [seal(m[2]), trait(m[2]), beasts(s.files[m[2]]?.length ?? 0)]
    case 'keep': {
      const heir = m[3] ?? s.files[m[2]]![0]!
      return [portrait(at(heir)), n(heir), 'takes the seat']
    }
    default:
      throw Error('Rulings have no card here')
  }
}

// Who could take the seat after a move, when that differs from who can now.
function turning(t: Table, s: State, after: State) {
  if (!ranked(t)) return ''
  const now = seatable(t, s)
  const next = seatable(t, after)
  if (!next.length || next.join() === now.join()) return ''
  return next.length > 1 ? 'Opens the call' : 'Seats ' + nameOf(t.deck[next[0]!]!)
}

// Two screens: who can act, then one beast's choices with Confirm below. Every
// choice keeps the engine's move index from its card to the button.
export function interventionMenu(
  t: Table,
  s: State,
  moves: Move[],
  selection: string,
  explain: (m: Move) => string
) {
  const close = choose('', 'Close', 'link-btn')
  const options = moves.flatMap((m, key) => {
    if (m[0] === 'rule') return []
    const result = projection(t, s, m)
    return [{ m, key, group: groupOf[m[0]], turn: turning(t, s, result.after), ...result }]
  })
  const open = groups.filter(([key]) => options.some((o) => o.group === key))
  if (!open.length) return ''
  const of = (group: string, id?: number) =>
    options.filter((o) => o.group === group && (id === undefined || o.m[1] === id))

  if (selection === 'interventions' || selection.startsWith('group-')) {
    const [group, , about] = open.find(([key]) => selection === 'group-' + key) ?? open[0]!
    const tabs = open.map(([key, title]) =>
      choose(
        'group-' + key,
        `${title} <b>${new Set(of(key).map((o) => o.m[1])).size}</b>`,
        'tab' + (key === group ? ' current' : '')
      )
    )
    const actors = [...new Set(of(group).map((o) => o.m[1]))]
      .map((id) => ({ card: t.deck[id]!, own: of(group, id) }))
      .map((actor) => ({ ...actor, turn: actor.own.find((o) => o.turn)?.turn ?? '' }))
      // Beasts who can change this call come first.
      .sort(
        (a, b) =>
          Number(!!b.turn) - Number(!!a.turn) ||
          Math.max(...b.own.map((o) => o.delta)) - Math.max(...a.own.map((o) => o.delta))
      )
    const cards = actors.map(({ card, own, turn }) => {
      const powers = [card.power, ...(card.extra ?? [])].filter((p) => p !== null)
      const rights = [...new Set(own.map(({ m }) => m[2] as Trait))]
      const line =
        group === 'act'
          ? `<em>${powers
              .filter((p) => own.some(({ m }) => verbs[m[0]] === p))
              .map((p) => print[p].name)
              .join(' · ')}</em>`
          : `<span class="laws">${rights.map((law) => traitIcon(law)).join('')}</span>`
      return choose(
        `actor-${group}-${card.id}`,
        portrait(card) + `<b class="who">${nameOf(card)}</b>` + line + (turn ? `<b class="turns">${turn}</b>` : '') + effect(own.map((o) => o.delta)) +
          (group === 'lend' ? `<em>${back(t, s, card.id).line}</em>` : ''),
        'action-card'
      )
    })
    return (
      `<div class="action-head">${tabs.join('')}${close}</div>` +
      hint(about) +
      `<div class="action-cards">${cards.join('')}</div>`
    )
  }

  // One beast's screen: its choices as cards, with the chosen one confirmed
  // below them. A beast with a single choice arrives with it chosen.
  const picked = options.find((o) => selection === 'plan-' + o.key)
  const [, group, id] = picked
    ? ['', picked.group, picked.m[1]]
    : (selection.match(/^actor-(\w+)-(\d+)$/) ?? [])
  if (group === undefined) return ''
  const own = of(group, Number(id))
  const chosen = picked ?? (own.length === 1 ? own[0]! : undefined)
  if (!own.length) return ''
  const card = t.deck[own[0]!.m[1]]!
  const cards = own
    .sort((a, b) => Number(b.m[0] === 'keep') - Number(a.m[0] === 'keep') || b.delta - a.delta)
    .map((o) => {
      const [picture, title, note] = choice(t, s, o.m)
      return btn(
        `${picture}<b class="who">${title}</b><em>${note}</em>${o.turn ? `<b class="turns">${o.turn}</b>` : ''}${effect([o.delta])}`,
        'select',
        'plan-' + o.key,
        'action-card' + (o === chosen ? ' chosen' : ''),
        false,
        o === chosen
      )
    })
  const question = {
    act: own.map(({ m }) => print[verbs[m[0]]!]?.name)[0] ?? '',
    lend: 'Which right to waive?',
    give: own.some(({ m }) => m[0] === 'keep')
      ? `A successor, or just a right to give up? A successor gains ${card.value} voices.`
      : 'Which right to give up?',
  }[group as Group]
  const screen =
    row(choose('group-' + group, icon('Back') + ' Back', 'link-btn'), close) +
    `<div class="actor">${portrait(card)}<span><b class="who">${nameOf(card)}</b>${chosen ? `<strong>${explain(chosen.m)}</strong>` : hint(question)}</span></div>` +
    `<div class="action-cards">${cards.join('')}</div>`
  if (!chosen) return screen

  const { m, after, delta, lines } = chosen
  const loan = group === 'lend' ? back(t, s, card.id) : undefined
  const debt = [s.dissent, ...s.waiting].find((x) => x && x !== after.dissent && !after.waiting.includes(x))
  const cost =
    group === 'give'
      ? 'Permanent. ' + nameOf(card) + ' leaves the oak.'
      : loan
        ? `${loan.late ? `The path may end before ${nameOf(card)} returns` : 'Back ' + loan.when}. No further interventions or new rights this call.`
        : 'Uses this call’s intervention.'
  return (
    screen +
    '<div class="review">' +
    hint(cost) +
    (debt ? hint('Clears the seat owed to ' + trait(debt) + '.') : '') +
    (lines.length ? hint(lines.join(' · ')) : '') +
    '</div>' +
    '<div class="confirm">' +
    commit(moves, m, 'Confirm · ' + (delta ? gained([delta]) + (loan && !loan.late ? ' for now' : '') : '+0 Voices'), group === 'give' ? 'warn' : 'primary') +
    '</div>'
  )
}
