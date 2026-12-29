import type { Card, Power, Table, Trait } from './cards.ts'
import { pledgeText, pledgeValue } from './pledges.ts'
import { cast, castFor, familyText, member, person, print, setID, talentText, trait } from './print.ts'
import { badgeIcon, icon, traitIcon } from './icons.ts'
import { btn, tag, hint } from './pieces.ts'

type Member = (typeof cast)[number]
export const nameOf = (c: Card) => person(c).name
const ability = (p: Power, set?: Table['set']) =>
  '<b>' + print[p].name + '</b> · ' + talentText(p, set)
export const talentLabels = {
  Ready: 'Action ready',
  Passive: 'Passive effect',
  Bonus: 'Scoring bonus',
  Timed: 'Waiting for trigger',
  Spent: 'Action spent',
}
export type TalentMark = keyof typeof talentLabels
export const legend = () =>
  '<div class="talent-key">' +
  (Object.keys(talentLabels) as TalentMark[]).map((mark) => icon(mark) + talentLabels[mark]).join('') +
  '</div>'
export function wording(c: Card, marks?: TalentMark[], earns?: boolean) {
  const promise = pledgeText(c)
  const talents = [c.power!, ...(c.extra ?? [])]
    .map((p, i) => {
      const mark = marks?.[i]
      const status = mark ? icon(mark) + ' ' + talentLabels[mark] + ' · ' : ''
      const when = tag(status + (i ? 'Ribbon · ' : '') + print[p].when)
      return '<span class="talent">' + when + ability(p, i ? undefined : c.archive ?? setID) + '</span>'
    })
    .join('')
  return talents + (promise
    ? '<span class="talent"><b>' + member(c.color) + ' pledge</b> · Gain ' + pledgeValue(c) + ' voices in council while ' + promise.condition + '.' +
      (earns === undefined ? '' : earns ? ' <b class="met">Earned now.</b>' : ' <b class="unmet">Not earned now.</b>') + '</span>'
    : '')
}

export function image(m: Member) {
  const [sheet, x, y, n] = m.portrait as [number, number, number, number]
  return (
    '<span aria-hidden="true" class="portrait" style="background-image:url(./art/' +
    sheet +
    '.webp);background-size:300% ' +
    n * 100 +
    '%;background-position:' +
    x * 50 +
    '% ' +
    (100 * y) / (n - 1) +
    '%"></span>'
  )
}
function traits(c: Card, symbolsOnly = false) {
  const word = (law: Trait) => (symbolsOnly ? `<span class="sr">${member(law)}</span>` : member(law))
  return (
    `<span class="home">${traitIcon(c.color)}${word(c.color)}</span> ` +
    `<span class="duty">${traitIcon(c.emblem)}${word(c.emblem)}</span>`
  )
}
function insignia(marks: TalentMark[]) {
  const symbols = marks.map((mark, i) => {
    const label = (i ? 'Ribbon · ' : '') + talentLabels[mark]
    return `<span class="${mark}" role="img" aria-label="${label}" title="${label}">${badgeIcon(mark)}</span>`
  })
  return '<span class="insignia">' + symbols.join('') + '</span>'
}
export function face(c: Card, style = 'tile', marks: TalentMark[] = [], track = true, earns?: boolean) {
  const m = person(c)
  // The pledge sits beside the number. It is gray while unmet.
  const promise = earns !== undefined && pledgeText(c)
  return (
    '<span class="portrait-card ' +
    style +
    ' ' +
    c.color +
    '" ' +
    (track ? 'data-piece="c' + c.id + '"' : '') +
    '>' +
    '<span class="picture">' +
    image(m) +
    '<b class="denom">' +
    c.value +
    '</b>' +
    (promise
      ? `<b class="bonus${earns ? ' earned' : ''}" role="img" aria-label="Pledge, plus ${pledgeValue(c)}, ${earns ? 'earned' : 'not earned'}">+${pledgeValue(c)}</b>`
      : '') +
    (marks.length ? insignia(marks) : '') +
    (c.extra?.length ? `<span class="badge" role="img" aria-label="Run reward">${icon('Reward')}</span>` : '') +
    '</span>' +
    '<span class="caption"><b>' +
    m.name +
    '</b><span class="marks">' +
    traits(c, style === 'peek') +
    '</span>' +
    '<span class="power">' +
    print[c.power!].name +
    '</span>' +
    '</span></span>'
  )
}
export const detail = (c: Card) =>
  '<div class="identity">' +
  image(person(c)) +
  '<div><strong>' +
  nameOf(c) +
  '</strong> · ' +
  c.value +
  hint('<span class="marks ' + c.color + '">' + traits(c) + '</span>') +
  '</div></div>'

export function directory(set: Table['set'] = setID, group: 'emblem' | 'color' = 'emblem') {
  const entry = (m: Member) => {
    const c: Card = { ...m, id: 0, printKey: m.key, archive: set === setID ? undefined : set }
    const role = m.subject + ' · ' + m.occupation
    return (
      '<details><summary>' +
      detail(c) +
      icon('Expand') +
      icon('Collapse') +
      '</summary><div class="bio">' +
      tag(m.key + ' · ' + role) +
      wording(c) +
      '<p><i>' +
      m.story +
      '</i></p>' +
      hint(m.design) +
      '</div></details>'
    )
  }
  if (set !== setID) return '<div class="cast-list">' + castFor(set).map(entry).join('') + '</div>'
  const byDuty = group === 'emblem'
  const filters = (['emblem', 'color'] as const).map((key) =>
    btn(key === 'emblem' ? 'By duty' : 'By home', 'cast', key, key === group ? 'selected' : 'soft', false, key === group)
  )
  const keys: Trait[] = byDuty ? ['Star', 'Herald', 'Warden', 'Steward', 'Key'] : ['Red', 'Blue', 'Green', 'Violet', 'Gold']
  const chapters = keys.map((key) => {
    const cards = cast.filter((m) => m[group] === key)
    cards.sort((a, b) => a.power.localeCompare(b.power) || a.value - b.value)
    return '<h3>' + traitIcon(key) + ' ' + trait(key) + ' · ' + cards.length + '</h3>' +
      '<p>' + familyText(key) + '</p>' + cards.map(entry).join('')
  })
  return '<div class="cast-list"><div class="cast-tabs">' + filters.join('') + '</div>' + chapters.join('') + '</div>'
}
