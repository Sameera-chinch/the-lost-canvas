// Coordinates are shared by the landscape, navigation and proximity checks.
export const sites = [
  {
    x: 480,
    y: 1440,
    name: 'Butterfly Mill',
    task: 'Wings of light',
    clue: 'From the southern camp, walk north to the sails that turn without a ship.',
  },
  {
    x: 980,
    y: 900,
    name: 'Library of Whispers',
    task: 'The jumbled shelf',
    clue: 'A wing left a scrap of paper. Follow the road northeast to the house where a thousand stories sleep.',
  },
  {
    x: 440,
    y: 420,
    name: 'Singing Grove',
    task: 'The firefly waltz',
    clue: 'Between two pages lies a silver leaf. Look northwest for the trees that sing.',
  },
  {
    x: 1770,
    y: 380,
    name: 'Moonwatch Tower',
    task: 'The missing page',
    clue: 'A blue feather floats east over the river. Find the tower that watches the moon.',
  },
  {
    x: 2510,
    y: 910,
    name: 'Star Kennels',
    task: 'A trail of paws',
    clue: 'The jay saw three puppies racing southeast. Find the little red roofs under a star.',
  },
  {
    x: 2070,
    y: 1540,
    name: 'Twin Bells',
    task: 'Side by side',
    clue: 'Two collars chime together. Go southwest to the hill where two bells hang.',
  },
  {
    x: 1310,
    y: 1510,
    name: 'Music Corner',
    task: 'The lost refrain',
    clue: 'One bell keeps singing. Cross the southern bridge west to the little music box.',
  },
  {
    x: 1900,
    y: 960,
    name: 'Message Tree',
    task: 'The journey home',
    clue: 'Follow the refrain northeast to the tree that grows envelopes instead of fruit.',
  },
  { x: 1040, y: 350, name: 'Memory Garden' },
  { x: 2590, y: 350, name: 'Pip’s Dig' },
  { x: 480, y: 1770, name: 'Camp' },
]
export const W = 3040,
  H = 2080

type Point = { x: number; y: number }
function road(from: number, to: number, bend = '') {
  const a = sites[from],
    b = sites[to]
  const path = 'M' + a.x + ' ' + a.y + ' ' + bend + ' ' + b.x + ' ' + b.y
  const shape = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  shape.setAttribute('d', path)
  const length = shape.getTotalLength()
  const steps = Math.ceil(length / 50)
  const points = Array.from({ length: steps }, (_, i) =>
    shape.getPointAtLength((length * i) / steps),
  )
  return { from, to, path, length, points: [...points, b] }
}
export const roads = [
  road(10, 0, 'Q390 1570'),
  road(0, 1, 'Q570 1310'),
  road(1, 2, 'Q500 830'),
  road(2, 8, 'Q660 290'),
  road(8, 3),
  road(3, 4, 'Q2310 410'),
  road(4, 5, 'Q2570 1370'),
  road(5, 6),
  road(6, 7, 'Q1710 1280'),
  road(7, 3),
  road(0, 6, 'Q850 1600'),
  road(6, 1),
  road(1, 8),
  road(1, 7),
  road(7, 4),
  road(4, 9),
  road(5, 7),
  road(2, 0, 'Q100 920'),
]
// Free movement stays direct. Long walks between landmarks follow the shortest road.
export function route(start: Point, goal: Point) {
  let from = sites.findIndex(
    (p) => Math.hypot(p.x - start.x, p.y - start.y) < 125,
  )
  const to = sites.findIndex((p) => p.x === goal.x && p.y === goal.y)
  if (to < 0 || from === to) return [goal]
  if (from < 0) {
    const d = sites.map((p) => Math.hypot(p.x - start.x, p.y - start.y))
    from = d.indexOf(Math.min(...d))
    if (from === to) return [goal]
  }
  const distance = sites.map((_, i) => (i === from ? 0 : Infinity))
  const trips: Point[][] = sites.map(() => [])
  const queue = [from]
  while (queue.length) {
    const i = queue.shift()!
    for (const r of roads) {
      if (i !== r.from && i !== r.to) continue
      const next = i === r.from ? r.to : r.from
      if (distance[next] <= distance[i] + r.length) continue
      distance[next] = distance[i] + r.length
      trips[next] = trips[i].concat(
        i === r.from ? r.points : r.points.slice().reverse(),
      )
      queue.push(next)
    }
  }
  return trips[to]
}
export function landscape(canvas: HTMLCanvasElement) {
  const c = canvas.getContext('2d')!
  let seed = 173
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  function oval(x: number, y: number, w: number, h: number, ink: string) {
    c.fillStyle = ink
    c.beginPath()
    c.ellipse(x, y, w, h, 0, 0, 7)
    c.fill()
  }
  function line(d: string, ink: string, width: number) {
    c.strokeStyle = ink
    c.lineWidth = width
    c.stroke(new Path2D(d))
  }
  function fill(d: string, ink: string) {
    c.fillStyle = ink
    c.fill(new Path2D(d))
  }
  c.lineCap = 'round'
  const wash = c.createLinearGradient(300, 1900, 2000, 0)
  ;['#d1b75b', '#92b45d', '#76a578', '#6e9297', '#847ca0'].forEach((s, i) =>
    wash.addColorStop(i / 4, s),
  )
  c.fillStyle = wash
  c.fillRect(0, 0, W, H)
  for (let i = 0; i < 6500; i++)
    oval(
      rand() * W,
      rand() * H,
      rand() * 80,
      rand() * 44,
      rand() < 0.5 ? '#fff6b609' : '#0a46440a',
    )
  const river = 'M1550 -80 Q1320 290 1510 700 T1640 1320 Q1520 1660 1780 2160'
  for (const [ink, w] of [
    ['#426750', 162],
    ['#ebd898', 150],
    ['#3c878b', 134],
    ['#68b2ae', 110],
  ] as const)
    line(river, ink, w)
  const paths = roads.map((r) => r.path)
  const mask = document.createElement('canvas')
  mask.width = W / 4
  mask.height = H / 4
  const brush = mask.getContext('2d')!
  brush.scale(0.25, 0.25)
  brush.lineWidth = 130
  for (const path of paths) brush.stroke(new Path2D(path))
  const roadPixels = brush.getImageData(0, 0, mask.width, mask.height).data
  for (const d of paths) {
    line(d, '#69513043', 65)
    line(d, '#edcc89', 55)
    c.setLineDash([4, 15])
    line(d, '#9b663d77', 4)
    c.setLineDash([])
  }
  for (const [x, y, a] of [
    [1410, 365, 0.04],
    [1590, 940, 0.06],
    [1630, 1522, 0.04],
    [1640, 1280, -0.72],
  ]) {
    c.save()
    c.translate(x, y)
    c.rotate(a)
    for (let i = -6; i <= 6; i++) {
      c.fillStyle = '#623e32'
      c.fillRect(i * 16, -48, 16, 96)
      c.fillStyle = i % 2 ? '#bf7643' : '#d49254'
      c.fillRect(i * 16, -44, 14, 88)
    }
    for (const j of [-38, 38]) line('M-96 ' + j + 'h208', '#734129', 7)
    c.restore()
  }
  function tree(x: number, y: number, s: number, shade: string) {
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    oval(6, 1, 34, 12, '#15333144')
    fill('M-8 0L-3 -60H4L9 0Z', '#643c2a')
    for (const [a, b] of [
      [-14, -38],
      [14, -40],
      [0, -60],
    ]) {
      oval(a, b, 23, 25, '#254f44')
      oval(a - 2, b - 6, 22, 22, shade)
      oval(a - 8, b - 13, 12, 10, '#fff09838')
    }
    c.restore()
  }
  for (let i = 0; i < 15500; i++) {
    const x = rand() * W,
      y = rand() * H
    if (Math.abs(x - 1550) < 215) continue
    oval(x, y, rand() * 3 + 1, 2, rand() < 0.35 ? '#fff3acaa' : '#24463944')
  }
  for (let y = 60; y < H + 80; y += 24)
    for (let x = 20; x < W; x += 29) {
      const a = x + rand() * 27,
        b = y + rand() * 22
      if (
        Math.abs(a - 1550) < 230 ||
        sites.some((p) => Math.hypot(a - p.x, b - p.y) < 174) ||
        rand() > 0.31 + 0.18 * Math.sin(x / 120)
      )
        continue
      if (
        roadPixels[4 * (Math.floor(b / 4) * mask.width + Math.floor(a / 4)) + 3]
      )
        continue
      tree(
        a,
        b,
        0.55 + rand() * 0.86,
        [
          a > 1700 ? '#39566a' : '#397450',
          y > 1100 ? '#bc7338' : '#4d8460',
          '#789648',
        ][Math.floor(rand() * 3)],
      )
    }
  for (let i = 0; i < 55000; i++)
    oval(rand() * W, rand() * H, 1, 1, '#fff6bc30')
  sites.forEach(({ x, y }, i) => {
    c.save()
    c.translate(x, y)
    oval(0, 0, 122, 55, '#fff2bc42')
    oval(4, 1, 85, 24, '#193f3e55')
    function house(a: number, b: number, s: number, color: string) {
      c.save()
      c.translate(a, b)
      c.scale(s, s)
      fill('M-48 0V-62L0 -105L48 -62V0Z', '#ffe3a0')
      fill('M0 -104L48 -62V0H30V-58Z', '#d49865')
      fill('M-62 -54L-4 -118Q7 -127 62 -54L46 -57L0 -95L-44 -56Z', color)
      fill('M-12 0V-26A12 12 0 0 1 12 -26V0Z', '#553931')
      for (const u of [-30, 30]) {
        oval(u, -36, 9, 13, '#6c452b')
        oval(u, -37, 6, 10, '#ffce52')
      }
      oval(0, -66, 11, 11, color)
      oval(0, -66, 7, 7, '#ffe9a1')
      c.restore()
    }
    function glyph(s: string, x: number, y: number, size: number) {
      c.font = 'bold ' + size + 'px serif'
      c.textAlign = 'center'
      c.fillStyle = '#513237'
      c.fillText(s, x + 2, y + 3)
      c.fillStyle = '#ffe798'
      c.fillText(s, x, y)
    }
    switch (i) {
      case 0:
        house(0, 0, 1.28, '#91382a')
        c.translate(0, -90)
        for (let n = 0; n < 4; n++) {
          c.rotate(Math.PI / 2)
          fill('M0 0L-45 -78L-22 -92L5 0Z', '#71432f')
          fill('M-8 -19L-40 -76L-23 -85Z', '#fff5cc')
        }
        oval(0, 0, 11, 11, '#f8b841')
        break
      case 1:
        house(-52, 0, 0.89, '#934334')
        house(52, 0, 0.89, '#934334')
        house(0, 0, 1.24, '#733336')
        glyph('✒', 0, -78, 42)
        break
      case 2:
      case 7:
      case 8:
        tree(0, 0, 2, i === 7 ? '#bc5063' : i === 8 ? '#d69849' : '#347772')
        glyph(['♫', '✉', '❀'][i === 2 ? 0 : i === 7 ? 1 : 2], 0, -70, 64)
        break
      case 3:
        fill('M-36 0L-26 -120H26L36 0Z', '#433759')
        house(0, -80, 0.74, '#302646')
        glyph('☾', 0, -37, 50)
        break
      case 4:
        for (let j = -1; j <= 1; j++) house(j * 61, 0, 0.66, '#b83628')
        glyph('★', 0, -80, 56)
        break
      case 5:
        for (const j of [-42, 42]) {
          house(j, 0, 0.9, '#286361')
          c.save()
          c.translate(j, -43)
          fill(
            'M-19 0Q-12 -6 -12 -17A12 12 0 0 1 12 -17Q12 -6 19 0Z',
            '#e19123',
          )
          oval(0, 2, 5, 5, '#7b4726')
          c.restore()
        }
        break
      case 6:
        fill('M-58 0V-56L-72 -106H56L58 -56V0Z', '#753f38')
        line('M-55 -52H54', '#e99b35', 8)
        glyph('♪', 0, -51, 72)
        glyph('✦', 0, -10, 32)
        break
      case 9:
        oval(0, 0, 51, 24, '#5e4431')
        glyph('⚑', 0, -10, 76)
        break
      default:
        fill('M-70 0L-10 -99L70 0Z', '#a44730')
        fill('M-70 0L-10 -99L20 0Z', '#ffe2a3')
        fill('M-40 0L-13 -62L0 0Z', '#522814')
    }
    c.restore()
  })
}

// The five games in each district share the same coordinates as their lanterns.
export const lanterns = sites.slice(0, 5).flatMap(({ x, y }, district) =>
  Array.from({ length: 5 }, (_, game) => {
    const angle = (game - 2) * 0.86
    return {
      x: x + Math.sin(angle) * 83,
      y: y + Math.cos(angle) * 83,
      id: district * 5 + game,
    }
  }),
)
