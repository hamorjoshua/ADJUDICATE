import type { Trait } from './cards.ts'

// Keep visible text beside every symbol. The drawing is decorative.
const glyphs = {
  Ready: '<path fill="currentColor" d="M14 2 4 14h7l-1 8 10-13h-7Z"/>',
  Passive: '<path d="M4 11a8 8 0 0 1 14-4l2 3m0-6v6h-6M20 13a8 8 0 0 1-14 4l-2-3m0 6v-6h6"/>',
  Bonus: '<path fill="currentColor" d="m12 2 3 6.5 7 .8-5.2 5 1.5 7.2-6.3-3.6-6.3 3.6 1.5-7.2-5.2-5 7-.8z"/>',
  Timed: '<path d="M5 3h14M5 21h14M7 3v3c0 5 10 7 10 12v3M17 3v3c0 5-10 7-10 12v3M9 18h6"/>',
  Spent: '<path stroke-width="3" d="m4 13 5 5L20 6"/>',
  Heath: '<path d="M2 18 9 7l4 6 3-4 6 9ZM6 12l3 1 2-2"/>',
  River: '<path d="M2 7q3-3 7 0t7 0q3-3 6 0M2 12q3-3 7 0t7 0q3-3 6 0M2 17q3-3 7 0t7 0q3-3 6 0"/>',
  Wood: '<path d="M12 2 5 11h3l-5 7h18l-5-7h3ZM12 18v4"/>',
  Fen: '<path d="M8 17V3m8 14V7M4 20h16M8 17q0-5-5-7m13 7q0-4 5-6M12 17V9"/><path stroke-width="4" d="M8 4v3m8-1v3"/>',
  Meadow: '<path d="M5 20h14M12 20V4m0 13Q9 11 4 11q1 6 8 6Zm0-4q2-6 8-6-1 6-8 6ZM9 3l3 4 3-4"/>',
  Watch: '<path d="M2 12Q12-3 22 12 12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  Forage: '<path d="M3 21 15 9M6 18Q0 4 21 3q-1 20-15 15Z"/>',
  Guard: '<path d="M12 2q5 3 9 3-1 12-9 17Q4 17 3 5q4 0 9-3ZM12 2v19"/>',
  Guide: '<circle cx="12" cy="12" r="9.5"/><path d="m16.8 6.8-3 7-7 3 3-7z" fill="currentColor"/>',
  Dig: '<path d="M5 18 16 7m-6 10-3 4q-5 1-5 0 0-5 1-6l4-3zM13 4l3 3 3 3q6-5 2-8-4-3-8 2Z"/>',
  Oak: '<path d="M12 8c0-3 1-5 4-6M4 12a8 6 0 0 1 16 0zM5 12q0 8 7 10 7-2 7-10M8 8l2 2 2-2 2 2 2-2"/>',
}

export function icon(name: keyof typeof glyphs) {
  return `<svg class="sigil" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${glyphs[name]}</svg>`
}

const signs: Record<Trait, string> = {
  Red: icon('Heath'),
  Blue: icon('River'),
  Green: icon('Wood'),
  Violet: icon('Fen'),
  Gold: icon('Meadow'),
  Moon: icon('Watch'),
  Leaf: icon('Forage'),
  Crown: icon('Guard'),
  Star: icon('Guide'),
  Key: icon('Dig'),
}

export const traitIcon = (t: Trait) => signs[t]
