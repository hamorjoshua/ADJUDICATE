import { icon } from './icons.ts'
import type { Table, Trait } from './cards.ts'
import { detail, image, nameOf } from './faces.ts'
import { type Move, type State } from './game.ts'
import { choose, commit, hint, row, tag } from './pieces.ts'
import { person, trait } from './print.ts'
import { projection, signed, voices } from './voices.ts'

const groups = [
  ['pair', 'Change the pair', 'Swap a beast or send one back along the path.'],
  ['path', 'Bring back waiting beasts', 'Return a whole waiting circle to the path.'],
  ['order', 'Reorder rights', 'Exchange two neighboring rights.'],
  ['seat', 'Exchange a seat', 'Seat a waiting beast in place of a council member.'],
  ['lend', 'Lend a beast', 'Waive one claim. Lose the lender’s voices until they return.'],
  ['give', 'Renounce a right', 'Give up a council member for good and release a waiting circle.'],
] as const
const groupOf: Record<Exclude<Move[0], 'rule'>, (typeof groups)[number][0]> = {
  exchange: 'pair',
  appeal: 'pair',
  delay: 'pair',
  reopen: 'path',
  priority: 'order',
  trade: 'seat',
  plead: 'lend',
  repeal: 'give',
  keep: 'give',
}

// Route by the intended effect, retaining the engine's move index even when
// one beast has several talents, targets or ways to release a waiting circle.
export function interventionMenu(
  t: Table,
  s: State,
  moves: Move[],
  selection: string,
  explain: (m: Move) => string
) {
  const close = choose('', 'Close', 'link-btn')
  const home = choose('interventions', icon('Back') + ' All actions', 'link-btn')
  const crowded = (m: Move) => m[0] === 'keep' && m[3] !== undefined && s.files[m[2]]!.length > 1
  const options = moves.flatMap((m, key) => (m[0] === 'rule' ? [] : [{ m, key, group: groupOf[m[0]] }]))
  if (selection === 'interventions') {
    const list = groups.map(([group, title, description]) => {
      const choices = options.filter((o) => o.group === group)
      if (!choices.length) return ''
      const count = new Set(choices.map((o) => o.m[1])).size
      return choose(
        'group-' + group,
        '<span><b>' +
          title +
          '</b>' +
          hint(description) +
          '</span><strong>' +
          count +
          (count === 1 ? ' beast' : ' beasts') +
          icon('Next') +
          '</strong>',
        'purpose'
      )
    })
    return (
      row(tag('What do you want to change?'), close) + '<div class="purposes">' + list.join('') + '</div>'
    )
  }
  if (selection.startsWith('group-')) {
    const group = groups.find(([key]) => selection === 'group-' + key)
    if (!group) return ''
    const entries = options
      .filter((o) => o.group === group[0] && !crowded(o.m))
      .map(({ m, key }) => {
        const { points, delta } = projection(t, s, m)
        const card = t.deck[m[1]]!
        return choose(
          'plan-' + key,
          image(person(card)) +
            '<span>' +
            explain(m) +
            '</span><b>' +
            voices(points) +
            hint(signed(delta)) +
            '</b>',
          'plan'
        )
      })
    const naming = [
      ...new Set(options.filter((o) => crowded(o.m)).map(({ m }) => m[1] + '-' + m[2])),
    ].map((k) => {
      const [id, law] = k.split('-') as [string, Trait]
      const card = t.deck[Number(id)]!
      const best = Math.max(
        ...options
          .filter(({ m }) => crowded(m) && m[1] === card.id && m[2] === law)
          .map(({ m }) => projection(t, s, m).points)
      )
      return choose(
        'heirs-' + k,
        image(person(card)) +
          `<span>Give up ${nameOf(card)} forever to renounce ${trait(law)} · name one of ${s.files[law]!.length} waiting as successor</span><b>` +
          'Up to ' +
          voices(best) +
          '</b>',
        'plan'
      )
    })
    return (
      row(home, close) +
      tag(group[1]) +
      hint('Choose a move to review it before acting.') +
      '<div class="plans">' +
      (group[0] === 'give' ? naming.join('') : '') +
      entries.join('') +
      '</div>'
    )
  }
  // Choosing among several successors gets its own list, by face.
  const naming = selection.match(/^heirs-(\d+)-(\w+)$/)
  if (naming) {
    const heirs = options.filter(({ m }) => m[0] === 'keep' && m[1] === Number(naming[1]) && m[2] === naming[2])
    if (!heirs.length) return ''
    const departing = t.deck[Number(naming[1])]!
    return (
      row(choose('group-give', icon('Back') + ' Back', 'link-btn'), close) +
      tag(nameOf(departing) + ' names a successor') +
      hint(`The successor gains ${departing.value} voices for good. ${trait(heirs[0]!.m[2] as Trait)} leave the list of rights.`) +
      '<div class="plans">' +
      heirs
        .map(({ m, key }) => {
          const { points, delta } = projection(t, s, m)
          const heir = t.deck[m[3] as number]!
          return choose(
            'plan-' + key,
            image(person(heir)) +
              `<span><b>${nameOf(heir)}</b>${hint(heir.value + ' + ' + departing.value)}</span><b>` +
              voices(points) +
              hint(signed(delta)) +
              '</b>',
            'plan'
          )
        })
        .join('') +
      '</div>'
    )
  }
  const choice = options.find((o) => selection === 'plan-' + o.key)
  if (!choice) return ''
  const { m, group } = choice
  const { after, points, delta, lines } = projection(t, s, m)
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
      choose(crowded(m) ? `heirs-${m[1]}-${m[2]}` : 'group-' + group, icon('Back') + ' Back', 'link-btn'),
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
    commit(
      moves,
      m,
      'Confirm · ' + voices(points) + ' (' + signed(delta) + ')',
      group === 'give' ? 'warn' : 'primary'
    )
  )
}
