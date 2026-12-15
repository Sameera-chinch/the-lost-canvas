export const copy = {
  reveal: 'Every page was a way back to you.',
  title: 'The Lost Canvas',
  subtitle: 'Beyond the Sketchbook',
  opening:
    'The colours slipped out of your sketchbook. Mira and Pip went looking for them.',
  invitation: 'Eight letters lie hidden. Follow the clues with Mira and Pip.',
  ending:
    'Some people become memories. Some become stories. And some become a part of your canvas forever.',
  home: 'Together, Mira and Pip painted a way home',
  retry: 'Pip left a paw print on that one. Shall we try again?',
  storage: 'Saving is unavailable. Keep this tab open to hold your place.',
}
export const worlds = [
  {
    name: 'The Golden Glade',
    line: 'The forest fair wakes in a shower of fireflies.',
    ink: '#928133',
    sky: '#ffda8a',
    symbols: '✿ ❀ ✤ ✾ ❁ ✽',
    games: [
      'Butterfly Rush',
      'Petal Twins',
      'Firefly Echo',
      'Bloom by Bloom',
      'The Honey Path',
    ],
  },
  {
    name: 'Library of Whispers',
    line: 'Loose pages drift between the shelves.',
    ink: '#9b5940',
    sky: '#ffbd95',
    symbols: 'A M P R S W',
    games: [
      'Lost Initials',
      'Bookends',
      'Whispered Words',
      'Bind the Book',
      'The Ink Trail',
    ],
  },
  {
    name: 'The Singing Grove',
    line: 'The wind hums a tune between silver leaves.',
    ink: '#287c76',
    sky: '#9feade',
    symbols: '♪ ♫ ♩ ♬ ♭ ♯',
    games: [
      'A Quiet Note',
      'Duet',
      'The Willow Song',
      'Count the Beats',
      'Melody Lane',
    ],
  },
  {
    name: 'Moonlit Mystery',
    line: 'A silver paw print gleams beside the pond.',
    ink: '#65538b',
    sky: '#d8c4ff',
    symbols: '♢ ♧ ♡ ♤ ♙ ♖',
    games: [
      'Odd Reflection',
      'Mirror Lake',
      'The Owl Calls',
      'Moonrise',
      'Pip’s Footsteps',
    ],
  },
  {
    name: 'The Stray Stars',
    line: 'Five little stars wait for a way home.',
    ink: '#395179',
    sky: '#99bfff',
    symbols: '★ ✦ ☀ ☾ ✧ ☼',
    games: [
      'The North Star',
      'Twin Suns',
      'Sky Signals',
      'Star by Star',
      'Constellation Walk',
    ],
  },
]
export const rules = [
  { hint: 'Choose the one mark that’s different.', targets: [3, 5, 7] },
  { hint: 'Turn over the tiles to pair every mark.', targets: [3, 4, 6] },
  {
    hint: 'Watch the marks light up. Repeat them in order.',
    targets: [3, 5, 7],
  },
  { hint: 'Touch the numbers in order, starting at 1.', targets: [6, 9, 12] },
  {
    hint: 'Guide Pip (●) to the star. Tap a neighbouring square. Avoid the ink.',
    targets: [4, 5, 6],
  },
]
export const difficulties = ['Easy', 'Medium', 'Hard']
export const rewards = [30, 60, 100]
export const wardrobe = {
  dress: ['#f6801c', '#d74263', '#149a91', '#9170dc'],
  ribbon: ['#e13d39', '#ffcc55', '#fbebda', '#11665a'],
  collar: ['#202233', '#2b899f', '#df293c', '#ffa500'],
  coat: ['#b8612c', '#f6cb81', '#462920', '#fff2dc'],
  skin: ['#ffd5b0', '#efab79', '#b76c46', '#743e2c'],
  hair: ['#241b1d', '#452720', '#a44624', '#e7aa4a'],
}
export const initial = {
  dress: '#f6801c',
  ribbon: '#e13d39',
  collar: '#202233',
  coat: '#b8612c',
  skin: '#efab79',
  hair: '#452720',
}
export const key = 'lost-canvas-arcade-v1'
export function load() {
  let blocked = false,
    old: any = {}
  try {
    const raw = localStorage.getItem(key)
    old = JSON.parse(raw || '{}') || {}
    if (raw && old.bookVersion !== 2 && !localStorage.getItem(key + '.backup'))
      localStorage.setItem(key + '.backup', raw)
  } catch {
    blocked = true
  }
  const won: number[] = Array.isArray(old.won)
    ? old.won.filter(
        (id: unknown) =>
          typeof id === 'number' && Number.isInteger(id) && id >= 0 && id < 25,
      )
    : []
  return {
    ...old,
    bookVersion: 2,
    won,
    colour: Number(old.colour ?? old.coins) || 0,
    style: { ...initial, ...old.style },
    open: Math.min(4, Math.max(0, Number(old.open ?? old.unlocked ?? 0) || 0)),
    readLetters: Number.isInteger(old.readLetters)
      ? Math.max(0, Math.min(8, old.readLetters))
      : 0,
    solved:
      Number.isInteger(old.solved) && old.solved === old.readLetters
        ? old.solved
        : -1,
    campX: Number.isFinite(old.campX)
      ? Math.max(20, Math.min(3020, old.campX))
      : 480,
    campY: Number.isFinite(old.campY)
      ? Math.max(20, Math.min(2060, old.campY))
      : 1770,
    trail: Math.max(0, Math.min(3, Math.trunc(Number(old.trail) || 0))),
    music: old.music ?? 0.35,
    effects: old.effects ?? 0.6,
    blocked,
  }
}
export const count = (won: number[], w: number) =>
  new Set(won.filter((id) => Math.floor(id / 5) === w)).size
export function reward(
  save: ReturnType<typeof load>,
  id: number,
  amount: number,
) {
  const won = [...new Set<number>([...save.won, id])]
  const w = Math.floor(id / 5)
  return {
    won,
    colour: save.colour + amount,
    open: Math.max(save.open, count(won, w) >= 2 ? Math.min(w + 1, 4) : w),
  }
}
export const special: Record<
  number,
  { hint: string; targets: number[]; unit: string }
> = {
  5: {
    hint: 'Find the missing first letter of each word from the sketchbook.',
    targets: [3, 5, 7],
    unit: 'words',
  },
  8: {
    hint: 'Bind the painting one fragment at a time, in page number order.',
    targets: [6, 8, 12],
    unit: 'pieces',
  },
  10: {
    hint: 'One note has fallen silent. Tap the key with the flat sound wave.',
    targets: [3, 5, 7],
    unit: 'bars',
  },
  13: {
    hint: 'Fill the empty circles with beats. Each note adds one beat.',
    targets: [3, 4, 6],
    unit: 'bars',
  },
  15: {
    hint: 'Look across the silver line. Which arrow would you see in a mirror?',
    targets: [3, 5, 7],
    unit: 'reflections',
  },
  18: {
    hint: 'Arrange the moons from darkest to brightest.',
    targets: [4, 6, 9],
    unit: 'moons',
  },
  20: {
    hint: 'The sky keeps turning. Find N on the compass to guide the North Star home.',
    targets: [3, 5, 7],
    unit: 'turns',
  },
  23: {
    hint: 'Link the lowest star to the highest, then work inwards. Start with 1.',
    targets: [6, 9, 12],
    unit: 'stars',
  },
  6: {
    hint: 'The books fell off the shelf. Tap two spines to swap them. Put the letters in alphabetical order.',
    targets: [4, 6, 8],
    unit: 'books',
  },
  7: {
    hint: 'Rescue the word. Tap the scattered letters in the order shown on the page.',
    targets: [4, 6, 8],
    unit: 'letters',
  },
  9: {
    hint: 'Join the ink trail from left to right. Tap each broken stroke to turn it upright or sideways.',
    targets: [3, 4, 5],
    unit: 'rows',
  },
  11: {
    hint: 'Two voices make a duet. Pick a pair of notes whose numbers add up to the chord.',
    targets: [3, 5, 7],
    unit: 'chords',
  },
  12: {
    hint: 'Play the ribbon of notes from left to right. Match each mark to a piano key.',
    targets: [5, 8, 12],
    unit: 'notes',
  },
  14: {
    hint: 'The melody climbs. Ring the bells from the shortest to the tallest.',
    targets: [4, 6, 8],
    unit: 'bells',
  },
  16: {
    hint: 'Complete the reflection. Tap the unlit tiles on the right to mirror the left bank.',
    targets: [3, 4, 5],
    unit: 'rows',
  },
  17: {
    hint: 'A little owl is hiding among the branches. Find its bright eyes each time it moves.',
    targets: [3, 5, 8],
    unit: 'sightings',
  },
  19: {
    hint: 'Pip can walk like a chess knight. Move two squares along one axis and one across to reach the star. Lit squares are in reach.',
    targets: [4, 5, 6],
    unit: 'rows',
  },
  21: {
    hint: 'Light every sun. Each tap changes a sun and its neighbours. Tap again to undo.',
    targets: [3, 5, 7],
    unit: 'suns',
  },
  22: {
    hint: 'Read the falling star code. Count the stars in each cluster, then choose the matching number.',
    targets: [3, 5, 7],
    unit: 'signals',
  },
  24: {
    hint: 'Trace a constellation from the gold star. Follow the dotted lines, visiting each star once.',
    targets: [5, 7, 9],
    unit: 'stars',
  },
}
export const whispers = ['MIRA', 'CANVAS', 'NOTEBOOK']
export const initials = [
  'MIRA',
  'PIP',
  'CANVAS',
  'LIBRARY',
  'BOOK',
  'STARS',
  'PAGE',
]
export const beats = [3, 4, 6, 5, 8, 7]
