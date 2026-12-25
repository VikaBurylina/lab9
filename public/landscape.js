
const canvas = document.querySelector('canvas')
canvas.width = 1200
canvas.height = 1300

const ctx = canvas.getContext('2d')
const W = canvas.width
const H = canvas.height

const chars = '01ABCDEF<>/{}#$'
const columns = Array.from({ length: 48 }, () => ({
  y: Math.random() * H,
  speed: 1 + Math.random() * 3
}))

function ellipse(x, y, rx, ry, color) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  ctx.fill()
}

function shape(points, color) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(...points[0])
  points.slice(1).forEach(p => ctx.lineTo(...p))
  ctx.closePath()
  ctx.fill()
}

function draw(time) {
  const bg = ctx.createRadialGradient(600, 800, 30, 600, 700, 950)
  bg.addColorStop(0, '#174d35')
  bg.addColorStop(.5, '#092b20')
  bg.addColorStop(1, '#020e0b')

  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  ctx.font = '19px monospace'

  columns.forEach((col, i) => {
    for (let j = 0; j < 18; j++) {
      const y = (col.y - j * 26 + H) % H
      ctx.fillStyle = `rgba(104,255,153,${.22 * (1-j/18)})`
      const index = (i * 7 + j * 3 + Math.floor(time / 180)) % chars.length
      ctx.fillText(chars[index], i * 26, y)
    }

    if (!reducedMotion) col.y = (col.y + col.speed) % H
  })

  ctx.strokeStyle = '#60e69b18'
  ctx.lineWidth = 1

  for (let i = 0; i < W; i += 65) {
    ctx.beginPath()
    ctx.moveTo(i, 420)
    ctx.lineTo(i, H)
    ctx.stroke()
  }

  for (let i = 420; i < H; i += 65) {
    ctx.beginPath()
    ctx.moveTo(0, i)
    ctx.lineTo(W, i)
    ctx.stroke()
  }

  ctx.shadowColor = '#43ff8b'
  ctx.shadowBlur = 65
  ctx.strokeStyle = '#52e69b44'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.arc(600, 790, 350, 0, Math.PI * 2)
  ctx.stroke()
  ctx.shadowBlur = 0

  ellipse(600, 1190, 430, 65, '#00000055')

  const hoodie = ctx.createLinearGradient(300, 700, 900, 1250)
  hoodie.addColorStop(0, '#203c32')
  hoodie.addColorStop(.5, '#101e19')
  hoodie.addColorStop(1, '#040c09')

  ellipse(600, 1060, 350, 260, hoodie)
  ellipse(600, 785, 305, 340, hoodie)

  ctx.strokeStyle = '#365c48'
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.ellipse(600, 785, 270, 300, 0, 0, Math.PI * 2)
  ctx.stroke()

  shape([
    [385, 745], [350, 505],
    [520, 640]
  ], '#080f0d')

  shape([
    [815, 745], [850, 505],
    [680, 640]
  ], '#080f0d')

  shape([
    [391, 665], [379, 555],
    [476, 647]
  ], '#345b47')

  shape([
    [809, 665], [821, 555],
    [724, 647]
  ], '#345b47')

  ellipse(600, 790, 240, 205, '#080f0d')
  ellipse(600, 870, 150, 105, '#0e1914')

  const blink = !reducedMotion && time % 5200 > 5000
  const eyeHeight = blink ? 3 : 43

  ctx.shadowColor = '#9cff72'
  ctx.shadowBlur = 35

  ellipse(500, 775, 59, eyeHeight, '#c5ff83')
  ellipse(700, 775, 59, eyeHeight, '#c5ff83')

  ctx.shadowBlur = 0

  if (!blink) {
    ellipse(510, 775, 13, 37, '#07140d')
    ellipse(690, 775, 13, 37, '#07140d')
    ellipse(485, 758, 9, 9, '#ffffff')
    ellipse(675, 758, 9, 9, '#ffffff')
  }

  shape([
    [580, 850], [620, 850], [600, 870]
  ], '#799b83')

  ctx.strokeStyle = '#587c66'
  ctx.lineWidth = 3

  ctx.beginPath()
  ctx.moveTo(600, 870)
  ctx.quadraticCurveTo(580, 900, 555, 880)
  ctx.moveTo(600, 870)
  ctx.quadraticCurveTo(620, 900, 645, 880)
  ctx.stroke()

  for (let i = 0; i < 3; i++) {
    ctx.beginPath()
    ctx.moveTo(460, 850 + i * 15)
    ctx.lineTo(330, 830 + i * 30)
    ctx.moveTo(740, 850 + i * 15)
    ctx.lineTo(870, 830 + i * 30)
    ctx.stroke()
  }

  ctx.strokeStyle = '#72917d'
  ctx.lineWidth = 7
  ctx.beginPath()
  ctx.moveTo(475, 965)
  ctx.lineTo(450, 1080)
  ctx.moveTo(725, 965)
  ctx.lineTo(750, 1080)
  ctx.stroke()

  ellipse(350, 1115, 105, 60, '#101e17')
  ellipse(850, 1115, 105, 60, '#101e17')

  const laptop = ctx.createLinearGradient(300, 950, 900, 1250)
  laptop.addColorStop(0, '#355346')
  laptop.addColorStop(1, '#101e18')

  ctx.shadowColor = '#000'
  ctx.shadowBlur = 30

  shape([
    [280, 970], [920, 970],
    [860, 1200], [340, 1200]
  ], laptop)

  ctx.shadowBlur = 0

  ctx.strokeStyle = '#709d82'
  ctx.lineWidth = 3
  ctx.strokeRect(340, 990, 520, 175)

  ctx.shadowColor = '#8dff9d'
  ctx.shadowBlur = 25
  ctx.fillStyle = '#c5ff83'
  ctx.font = 'bold 85px monospace'
  ctx.textAlign = 'center'
  ctx.fillText('</>', 600, 1105)
  ctx.shadowBlur = 0

  shape([
    [340, 1200], [860, 1200],
    [960, 1230], [240, 1230]
  ], '#597467')

  ctx.textAlign = 'left'
  ctx.font = '21px monospace'
  ctx.fillStyle = '#a0ffc0'

  const lines = [
    '> initializing cat.exe',
    '> accessing student projects',
    '> deploying chaos...',
    '> system online'
  ]

  const line = lines[Math.floor(time / 2800) % lines.length]
  const typed = reducedMotion ? line : line.slice(0, Math.floor(time % 2800 / 65))

  ctx.fillStyle = '#03140dcc'
  ctx.fillRect(95, 370, 1010, 65)

  ctx.fillStyle = '#a0ffc0'
  ctx.fillText(typed + (time % 900 < 450 ? '_' : ''), 120, 410)
}

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

draw(0)

const banner = document.querySelector('.banner')

if (banner) {
  banner.style.backgroundImage =
    'linear-gradient(90deg,#06241fee,#06241f55),url(' +
    canvas.toDataURL('image/jpeg', .92) + ')'
}

function animate(time) {
  draw(time)
  requestAnimationFrame(animate)
}

if (!reducedMotion) requestAnimationFrame(animate)
