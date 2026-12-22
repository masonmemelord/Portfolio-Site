export const displayFont = '"Relic 64", sans-serif'

export function paintLetters(canvas: HTMLCanvasElement, name: string, title = false) {
  const ctx = canvas.getContext('2d')!
  const { width, height } = canvas
  const text = name.toUpperCase()
  const em = title ? 33 : 32
  ctx.font = `${em}px ${displayFont}`
  ctx.lineJoin = 'round'
  ctx.clearRect(0, 0, width, height)
  const advance = Array.from(text, (letter) => ctx.measureText(letter).width)
  const span = advance.reduce((a, b) => a + b, 0)
  ctx.save()
  ctx.translate(width / 2, 0)
  ctx.scale(Math.min(0.997, (width - 14) / span), 1)
  const ink = (fill: string | CanvasGradient, dy: number, stroke: number) => {
    let x = -span / 2
    for (const [i, letter] of Array.from(text).entries()) {
      const center = x + advance[i] / 2
      const t = center / (span / 2)
      ctx.save()
      ctx.translate(center, (title ? 31 + 5 * t * t : 32) + dy)
      if (title) ctx.rotate(0.098 * t + 0.026 * Math.sin(i * 3.8))
      if (stroke) {
        ctx.lineWidth = stroke
        ctx.strokeStyle = fill
        ctx.strokeText(letter, -advance[i] / 2, 0)
      }
      ctx.fillStyle = fill
      ctx.fillText(letter, -advance[i] / 2, 0)
      ctx.restore()
      x += advance[i]
    }
  }
  const gradient = ctx.createLinearGradient(0, -0.8 * em, 0, 0)
  gradient.addColorStop(0, title ? '#fff47c' : '#fffdd1')
  gradient.addColorStop(0.42, title ? '#ffcc26' : '#ffe275')
  gradient.addColorStop(1, title ? '#ff710c' : '#ffa426')
  ink('#100a18', title ? 4 : 1.8, 7)
  ink('#100913', 0, 7)
  if (title) ink('#982807', 1.75, 1.45)
  ink(gradient, 0, 0.3)
  ctx.restore()
}
