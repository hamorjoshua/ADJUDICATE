import { icon, traitIcon } from './icons.ts'
import type { Card, Power, Table, Trait } from './cards.ts'
import { detail, image, nameOf } from './faces.ts'
import { type Move, type State } from './game.ts'
import { choose, commit, hint, row } from './pieces.ts'
import { person, print, trait } from './print.ts'
import { gained, projection, signed } from './voices.ts'

const groups = [
  ['act', 'Abilities', 'Each works once a deal. One use per call.'],
  ['lend', 'Lend', 'Waive a right this call. The lender usually returns after two.'],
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
        : 'No change'
  return `<small class="effect ${best > 0 ? 'up' : best < 0 ? 'down' : ''}">${text}</small>`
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
      return [seal(s.code[m[2]]!, s.code[m[2] - 1]!), trait(s.code[m[2]]!), 'above ' + trait(s.code[m[2] - 1]!)]
    case 'reopen':
      return [seal(m[2]), trait(m[2]), beasts(s.files[m[2]]!.length)]
    case 'trade': {
      const first = s.files[m[2]]![0]!
      return [portrait(at(first)), n(first), 'from under ' + trait(m[2])]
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

// Three screens: who can act, what that beast can do, and a review. Every
// choice keeps the engine's move index from the first screen to the last.
export function interventionMenu(
  t: Table,
  s: State,
  moves: Move[],
  selection: string,
  explain: (m: Move) => string
) {
  const close = choose('', 'Close', 'link-btn')
  const options = moves.flatMap((m, key) =>
    m[0] === 'rule' ? [] : [{ m, key, group: groupOf[m[0]], ...projection(t, s, m) }]
  )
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
      .sort((a, b) => Math.max(...b.own.map((o) => o.delta)) - Math.max(...a.own.map((o) => o.delta)))
    const cards = actors.map(({ card, own }) => {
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
        own.length === 1 ? 'plan-' + own[0]!.key : `actor-${group}-${card.id}`,
        portrait(card) + `<b class="who">${nameOf(card)}</b>` + line + effect(own.map((o) => o.delta)),
        'action-card'
      )
    })
    return (
      `<div class="action-head">${tabs.join('')}${close}</div>` +
      hint(about) +
      `<div class="action-cards">${cards.join('')}</div>`
    )
  }

  const actor = selection.match(/^actor-(\w+)-(\d+)$/)
  if (actor) {
    const own = of(actor[1]!, Number(actor[2]))
    if (!own.length) return ''
    const card = t.deck[own[0]!.m[1]]!
    const heir = own.some(({ m }) => m[0] === 'keep')
    const cards = [...own]
      .sort((a, b) => Number(b.m[0] === 'keep') - Number(a.m[0] === 'keep') || b.delta - a.delta)
      .map(({ m, key, delta }) => {
        const [picture, title, note] = choice(t, s, m)
        return choose(
          'plan-' + key,
          `${picture}<b class="who">${title}</b><em>${note}</em>${effect([delta])}`,
          'action-card'
        )
      })
    const question = {
      act: own.map(({ m }) => print[verbs[m[0]]!]?.name)[0] ?? '',
      lend: 'Which right to waive?',
      give: heir ? `A successor, or just a right to give up? A successor gains ${card.value} voices.` : 'Which right to give up?',
    }[actor[1] as Group]
    return (
      row(choose('group-' + actor[1], icon('Back') + ' Back', 'link-btn'), close) +
      `<div class="actor">${portrait(card)}<span><b class="who">${nameOf(card)}</b>${hint(question)}</span></div>` +
      `<div class="action-cards">${cards.join('')}</div>`
    )
  }

  const picked = options.find((o) => selection === 'plan-' + o.key)
  if (!picked) return ''
  const { m, group, after, delta, lines } = picked
  const card = t.deck[m[1]]!
  const debt = [s.dissent, ...s.waiting].find((x) => x && x !== after.dissent && !after.waiting.includes(x))
  const clears = debt ? hint('Clears the seat owed to ' + trait(debt) + '.') : ''
  const cost =
    group === 'give'
      ? 'Permanent · ' + nameOf(card) + ' leaves the oak.'
      : group === 'lend'
        ? 'No further interventions or new rights this call.'
        : 'Uses this call’s intervention.'
  return (
    row(
      choose(
        of(group, card.id).length > 1 ? `actor-${group}-${card.id}` : 'group-' + group,
        icon('Back') + ' Back',
        'link-btn'
      ),
      close
    ) +
    '<div class="review">' +
    detail(card) +
    '<strong>' +
    explain(m) +
    '</strong>' +
    hint(cost) +
    clears +
    (lines.length ? hint(lines.join(' · ')) : '') +
    '</div>' +
    commit(moves, m, 'Confirm · ' + (delta ? gained([delta]) : 'no change'), group === 'give' ? 'warn' : 'primary')
  )
}
