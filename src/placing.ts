// A new right joins the strip as a loose piece. Drag it, or use the arrow keys,
// and the check below plays whichever placement it rests in. Everything here
// edits the drawn board. Nothing is decided until the check is pressed.
export type Spot = {
  move: number // Position in the list of legal moves.
  total: string
  place: string
  debt: string
  earned: boolean
  // What each later pair would come to, in the order they are drawn.
  ahead?: Outlook[]
}
export type Outlook = { side: number; text: string }

const spotsOf = (piece: HTMLElement) => JSON.parse(piece.dataset.spots!) as Spot[]
const others = (piece: HTMLElement) =>
  Array.from(piece.parentElement!.querySelectorAll<HTMLElement>('.leaf:not(.placing)'))
const upright = (strip: HTMLElement) => getComputedStyle(strip).flexDirection.startsWith('column')
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// How many rights sit before a point. Uses resting positions, so a neighbor
// that is still sliding aside does not flicker back and forth.
export const slot = (centers: number[], at: number) => centers.filter((c) => c < at).length

function put(piece: HTMLElement, at: number) {
  const rights = others(piece)
  const from = Number(piece.dataset.at)
  if (from === at) return
  const strip = piece.parentElement!
  const down = upright(strip)
  const spot = (e: HTMLElement) => (down ? e.offsetTop : e.offsetLeft)
  const before = rights.map(spot)
  // Move the neighbors, never the piece. Taking a held element out of the page,
  // even for a moment, can end the touch.
  for (let i = from; i < at; i++) strip.insertBefore(rights[i]!, piece)
  for (let i = from - 1; i >= at; i--) piece.after(rights[i]!)
  piece.dataset.at = String(at)
  if (!calm())
    rights.forEach((right, i) => {
      const shift = before[i]! - spot(right)
      if (shift)
        right.animate([{ transform: `translate${down ? 'Y' : 'X'}(${shift}px)` }, { transform: 'none' }], {
          duration: 160,
          easing: 'cubic-bezier(.2,.7,.3,1)',
        })
    })
  describe(piece)
}
function describe(piece: HTMLElement) {
  const spot = spotsOf(piece)[Number(piece.dataset.at)]!
  const board = piece.closest('.beside')!
  piece.setAttribute('aria-label', `${piece.dataset.name}, ${spot.place}. Drag or use the arrow keys.`)
  const check = board.querySelector<HTMLElement>('.confirm')!
  check.dataset.key = String(spot.move)
  check.setAttribute('aria-label', `Confirm ${piece.dataset.name}, ${spot.place}`)
  board.querySelector('.party.moving .chosen small')!.textContent = spot.total
  const note = board.querySelector<HTMLElement>('.party.moving .placing-debt')
  if (note) note.innerHTML = spot.debt
  board.querySelector('.party.moving .bonus')?.classList.toggle('earned', spot.earned)
  board.querySelectorAll<HTMLElement>('.coming').forEach((pair, i) => {
    const outlook = spot.ahead?.[i]
    if (!outlook) return
    const line = pair.querySelector<HTMLElement>('.outlook')!
    if (line.innerHTML !== outlook.text && !calm())
      line.animate([{ background: '#ffe08a' }, { background: 'transparent' }], { duration: 700 })
    line.innerHTML = outlook.text
    pair.dataset.seats = String(outlook.side)
  })
}

// Give the strip all the height left on screen, so Back and the check stand at its
// foot, clear of the list.
export function open(root: HTMLElement) {
  const piece = root.querySelector<HTMLElement>('.leaf.placing')
  if (!piece) return
  const strip = piece.parentElement!
  if (upright(strip)) {
    const room = root.getBoundingClientRect().bottom - strip.getBoundingClientRect().top
    strip.style.height = strip.style.maxHeight = room + 'px'
  }
  strip.scrollTop = strip.scrollHeight
  describe(piece)
}

export function listen(root: HTMLElement) {
  root.addEventListener('pointerdown', (down) => {
    const piece = (down.target as Element).closest<HTMLElement>('.leaf.placing')
    if (!piece || down.button) return
    down.preventDefault()
    piece.focus({ preventScroll: true })
    const strip = piece.parentElement!
    const column = upright(strip)
    const size = column ? piece.offsetHeight : piece.offsetWidth
    const rest = () => (column ? piece.offsetTop : piece.offsetLeft)
    // Work in the strip's own coordinates, so scrolling a long list is harmless.
    const pointer = (e: PointerEvent) => {
      const box = strip.getBoundingClientRect()
      return column ? e.clientY - box.top + strip.scrollTop : e.clientX - box.left + strip.scrollLeft
    }
    const grip = pointer(down) - rest()
    try {
      piece.setPointerCapture(down.pointerId)
    } catch {}
    let latest = down
    let frame = 0
    piece.classList.add('held')
    const move = (e: PointerEvent) => {
      if (e.pointerId !== down.pointerId) return
      latest = e
      const rights = others(piece)
      const start = (r: HTMLElement) => (column ? r.offsetTop : r.offsetLeft)
      const length = (r: HTMLElement) => (column ? r.offsetHeight : r.offsetWidth)
      const all = [...rights, piece]
      const first = Math.min(...all.map(start))
      const last = Math.max(...all.map((r) => start(r) + length(r))) - size
      const at = Math.max(first - 6, Math.min(last + 6, pointer(e) - grip))
      const middle = at + size / 2
      // A right gives way once the piece covers its middle from either side.
      const current = Number(piece.dataset.at)
      const centers = rights.map((r) => start(r) + length(r) / 2)
      const reach = centers.map((c, i) => (i < current ? c + size * 0.3 : c - size * 0.3))
      put(piece, slot(reach, middle))
      piece.style.transform = `translate${column ? 'Y' : 'X'}(${at - rest()}px) scale(1.08)`
    }
    // Hold the piece near either end of a long list to scroll it.
    const foot = strip.querySelector<HTMLElement>('.settle')!.offsetHeight
    const crawl = () => {
      const box = strip.getBoundingClientRect()
      const step = latest.clientY < box.top + 30 ? -4 : latest.clientY > box.bottom - foot - 24 ? 4 : 0
      const was = strip.scrollTop
      if (column && step) strip.scrollTop += step
      if (strip.scrollTop !== was) move(latest)
      frame = requestAnimationFrame(crawl)
    }
    const drop = (e: PointerEvent) => {
      if (e.pointerId !== down.pointerId) return
      cancelAnimationFrame(frame)
      piece.classList.remove('held')
      piece.style.transform = ''
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', drop)
      window.removeEventListener('pointercancel', drop)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', drop)
    window.addEventListener('pointercancel', drop)
    frame = requestAnimationFrame(crawl)
  })
  root.addEventListener('keydown', (e) => {
    const piece = (e.target as Element).closest<HTMLElement>('.leaf.placing')
    if (!piece) return
    const step = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[e.key]
    if (!step) return
    e.preventDefault()
    const at = Number(piece.dataset.at) + step
    if (at < 0 || at > others(piece).length) return
    put(piece, at)
    piece.scrollIntoView({ block: 'nearest' })
  })
}
