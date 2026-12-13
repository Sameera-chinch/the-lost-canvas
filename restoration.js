import * as T from 'three'
import { actor, group, part, box } from './actors'
import { texture, glow } from './forest'

// Ink drawings on the easels recover their colours with the first deduction.
export function print(parent, i) {
  const art = texture((c, n) => {
    const sky = c.createLinearGradient(0, 0, 0, n)
    sky.addColorStop(0, ['#295465', '#565992', '#664557'][i % 3])
    sky.addColorStop(1, '#ffba63')
    c.fillStyle = sky
    c.fillRect(0, 0, n, n)
    c.fillStyle = '#ffe09f'
    c.beginPath()
    c.arc(n * 0.55, n * 0.37, n * 0.2, 0, Math.PI * 2)
    c.fill()
    for (let j = 0; j < 4; j++) {
      c.fillStyle = ['#b35a52', '#79304a', '#402c53', '#132f31'][j]
      c.beginPath()
      c.moveTo(0, n)
      for (let k = 0; k <= n; k += 4)
        c.lineTo(
          k,
          n * (0.5 + j * 0.117 + Math.sin(k * 0.012 + j * 1.42 + i) * 0.09),
        )
      c.lineTo(n, n)
      c.fill()
    }
    c.fillStyle = '#193031'
    for (const x of [22, 78, 397, 480]) {
      const y = 122 + Math.sin(i + x) * 55
      c.fillRect(x, y, 13, 350)
      for (let k = 0; k < 7; k++) {
        c.beginPath()
        c.moveTo(x + 6, y + k * 30 - 100)
        c.lineTo(x - 34 - k * 7, y + k * 30)
        c.lineTo(x + 52 + k * 7, y + k * 30)
        c.fill()
      }
    }
  }, 512)
  const m = new T.MeshBasicMaterial({
    map: art,
    transparent: true,
    opacity: 0.22,
  })
  part(parent, m, 0, 1.15, 0.1, 1.35, 1.76, 1, new T.PlaneGeometry())
  return m
}
export function returns(root, index, style) {
  const sprinkles = [],
    companions = []
  if ([4, 6].includes(index)) {
    for (let j = 0; j < 3; j++) {
      const pet = actor(root, true, {
        ...style,
        coat: ['#f9e2c2', '#5d382a', '#df8e38'][j],
        collar: '#2f8a8c',
      })
      pet.scale.setScalar(0.66 + j * 0.045)
      pet.visible = false
      companions.push(pet)
    }
  }
  const characters = ['✿', 'Aa', '♫', '◴', '♡', '✧', '✦']
  const stamps = characters.map((s, i) => {
    if (index !== 6 && i !== index) return
    const map = texture((c, n) => {
      c.fillStyle = [
        '#ff9f73',
        '#ffdc98',
        '#95f4ff',
        '#fcdd81',
        '#ffe7c6',
        '#ffc1f8',
        '#fffce3',
      ][i]
      c.font = 'bold 148px Georgia'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(s, n / 2, n / 2)
    }, 256)
    return new T.SpriteMaterial({ map, transparent: true, depthWrite: false })
  })
  for (let j = 0; j < 27; j++) {
    const stamp = new T.Sprite(stamps[index === 6 ? j % 7 : index])
    stamp.scale.setScalar(0.45 + (j % 3) * 0.08)
    root.add(stamp)
    sprinkles.push(stamp)
  }
  const mirror =
    index === 5
      ? actor(root, false, { ...style, dress: '#4a7d9a', ribbon: '#b5efff' })
      : null
  if (mirror)
    mirror.traverse((m) => {
      if (m.isMesh) {
        m.material.transparent = true
        m.material.opacity = 0.74
      }
    })
  const glass =
    index === 6
      ? actor(root, true, { ...style, coat: '#aedbea', collar: '#d7f5fc' })
      : null
  if (glass) glass.position.set(0, 0.28, -24.22)
  const sunlight = new T.PointLight('#ffc988', 0, 9)
  sunlight.position.set(-2, 3, -20)
  root.add(sunlight)
  return (time, solved, end, frame) => {
    if (glass) glass.visible = !solved
    sunlight.intensity = end ? 14 : 0
    if (mirror) {
      mirror.visible = !solved
      mirror.position.set(-1.4, 0, -12)
      mirror.userData.animate(time, 0, 0, '', 0)
    }
    sprinkles.forEach((s, j) => {
      s.visible = solved
      if (!solved) return
      s.position.set(
        3.8 * Math.sin(j * 2.4 + time * 0.52),
        0.5 + ((time * 0.68 + j * 0.413) % 4.55),
        -25 + (j % 5) * 0.9,
      )
      s.material.rotation = 0.24 * Math.sin(time + j)
    })
    companions.forEach((pet, j) => {
      pet.visible = solved && (index === 4 || frame >= 2)
      if (!pet.visible) return
      const a = time * 0.82 + j * 2.1
      pet.position.set(Math.cos(a) * 2.27, 0, -22.8 + Math.sin(a) * 1.62)
      pet.rotation.y = -a
      pet.userData.animate(time, 9 * time + j, 0.9, '', 0)
    })
  }
}
