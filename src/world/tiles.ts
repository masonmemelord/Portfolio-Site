import * as THREE from 'three'
import { randomSource } from './geometry'

// Each entry occupies one independently repeating 32 x 32 tile. Draw the
// palette art once, then share the sheet across the whole room and explorer.
export const tile = {
  paving: 0,
  blocks: 1,
  stone: 2,
  carving: 3,
  trim: 4,
  frieze: 5,
  pack: 6,
  face: 7,
  jacket: 8,
  shoe: 9,
} as const

export function tileSheet() {
  const sheet = document.createElement('canvas')
  sheet.width = 32
  sheet.height = 32 * Object.keys(tile).length
  const ctx = sheet.getContext('2d')!
  const random = randomSource(279)
  function start(index: number, color: string) {
    ctx.setTransform(1, 0, 0, 1, 0, index * 32)
    rect(color, 0, 0, 32, 32)
  }
  function rect(color: string, x: number, y: number, w: number, h: number) {
    ctx.fillStyle = color
    ctx.fillRect(x, y, w, h)
  }
  function poly(color: string, ...xy: number[]) {
    ctx.fillStyle = color
    ctx.beginPath()
    for (let i = 0; i < xy.length; i += 2) ctx.lineTo(xy[i], xy[i + 1])
    ctx.fill()
  }
  function diamond(color: string, x: number, y: number, w: number, h: number) {
    poly(color, x - w, y, x, y - h, x + w, y, x, y + h)
  }
  function wear(n: number) {
    for (let i = 0; i < n; i++) {
      const x = Math.floor(random() * 31),
        y = Math.floor(random() * 32)
      rect(i % 2 ? '#0b08201c' : '#fff7dd1f', x, y, 1 + Math.floor(random() * 3), 1)
    }
  }
  // The mortar, lit lips and shadows are in the art, not separate bricks.
  function brick(x: number, y: number, w: number, h: number, fill: string) {
    rect(fill, x, y, w, h)
    rect('#ffffff50', x, y, w - 1, 1)
    rect('#fff6e735', x, y + 1, 1, h - 2)
    rect('#190f3444', x + w - 1, y, 1, h)
    rect('#140b2866', x, y + h - 1, w, 1)
    poly('#170e2930', x, y + h - 1, x + w - 1, y + h - 3, x + w - 1, y + h - 1)
  }
  start(tile.paving, '#474057')
  for (let y = 0; y < 2; y++)
    for (let x = 0; x < 2; x++) {
      brick(x * 16, y * 16, 16, 16, x === y ? '#dfddeb' : '#8b879e')
    }
  wear(60)
  start(tile.blocks, '#373141')
  for (let y = 0; y < 4; y++)
    for (let x = 0; x <= 2; x++) {
      const left = x * 16 - (y % 2) * 8
      brick(left, y * 8, 15, 7, ['#cdcbd3', '#a5abb3', '#b9babe', '#b7b2bb'][(y * 3 + (x % 2)) % 4])
    }
  wear(102)
  start(tile.stone, '#aaa9ba')
  brick(0, 0, 32, 32, '#d9d9da')
  poly('#60607955', 0, 7, 7, 1, 13, 1, 0, 16)
  poly('#60597444', 8, 31, 31, 13, 31, 21, 19, 31)
  poly('#271f3c98', 18, 0, 16, 6, 18, 9, 11, 14, 16, 9, 15, 6, 16, 0)
  poly('#fff9d990', 19, 0, 17, 6, 19, 9, 12, 14, 18, 9, 16, 6, 18, 0)
  wear(96)

  // Incised stepped chevrons, with a gold center line.
  start(tile.carving, '#343248')
  for (const x of [1, 28]) rect('#9594a1', x, 0, 3, 32)
  for (const y of [-9, 7, 23]) {
    poly('#bbbcc0', 5, y - 5, 16, y + 2, 27, y - 5, 27, y + 2, 16, y + 10, 5, y + 2)
    poly('#797587', 16, y + 2, 27, y - 5, 27, y + 2, 16, y + 10)
    poly('#edaa47', 5, y + 4, 16, y + 12, 27, y + 4, 27, y + 6, 16, y + 14, 5, y + 6)
  }
  wear(35)
  start(tile.trim, '#603428')
  rect('#c37b36', 0, 1, 32, 30)
  rect('#502327', 0, 3, 32, 26)
  for (const [r, c] of [
    [15, '#a8632d'],
    [12, '#ffce62'],
    [8, '#422132'],
    [4, '#ef912a'],
  ] as const)
    diamond(c, 16, 16, r, r - 1)
  poly('#ffed9b', 1, 16, 16, 2, 31, 16, 16, 7)
  start(tile.frieze, '#454151')
  brick(0, 0, 32, 32, '#b1bac2')
  rect('#24233d55', 0, 1, 32, 5)
  rect('#fff7df41', 0, 27, 32, 2)
  wear(68)

  start(tile.pack, '#4b1820')
  rect('#ac411a', 2, 1, 28, 29)
  rect('#e6791c', 3, 2, 26, 25)
  rect('#ffb137', 5, 19, 22, 6)
  for (const x of [5, 23]) {
    rect('#672024', x, 13, 4, 17)
    rect('#ffc246', x, 21, 4, 4)
    rect('#97381e', x + 1, 22, 2, 2)
  }
  poly('#722118', 1, 3, 31, 3, 31, 15, 16, 21, 1, 15)
  poly('#ffb32d', 2, 1, 30, 1, 30, 13, 16, 18, 2, 13)
  rect('#ffdd72', 3, 2, 26, 2)
  diamond('#6a1915', 16, 12, 9, 8)
  diamond('#953a18', 16, 12, 7, 6)
  poly('#fff8ae', 16, 5, 18, 10, 23, 12, 18, 14, 16, 19, 14, 14, 9, 12, 14, 10)
  diamond('#ffb019', 16, 12, 2, 3)

  start(tile.face, '#c57446')
  rect('#ac5231', 0, 0, 32, 5)
  for (let i = 0; i < 2; i++) {
    ctx.save()
    if (i) {
      ctx.translate(32, 0)
      ctx.scale(-1, 1)
    }
    poly('#fff5df', 4, 19, 4, 11, 7, 8, 12, 9, 14, 14, 13, 20, 7, 20)
    rect('#4a2520', 8, 10, 5, 9)
    rect('#211624', 9, 11, 4, 6)
    rect('#ffffff', 9, 11, 2, 3)
    poly('#291728', 2, 8, 5, 4, 10, 4, 14, 8, 12, 9, 8, 7, 5, 7)
    rect('#b95a36', 2, 21, 6, 2)
    ctx.restore()
  }
  poly('#652221', 9, 24, 15, 25, 23, 23, 19, 28, 14, 28)
  poly('#ffffcf', 11, 24, 16, 25, 22, 23, 19, 26, 14, 26)

  start(tile.jacket, '#ef3b0d')
  for (const x of [2, 25]) {
    rect('#67241a', x, 0, 5, 32)
    rect('#b4451d', x + 1, 0, 3, 32)
    rect('#ffb33d', x, 18, 5, 4)
  }
  rect('#98210c', 15, 0, 2, 32)
  rect('#ffb93b', 14, 4, 4, 6)
  start(tile.shoe, '#df170c')
  rect('#ff5623', 0, 0, 32, 5)
  poly('#fff6c6', 0, 23, 9, 21, 21, 9, 32, 8, 32, 14, 22, 15, 10, 27, 0, 28)
  rect('#99241e', 0, 29, 32, 3)

  const map = new THREE.CanvasTexture(sheet)
  map.flipY = false
  map.generateMipmaps = false
  map.magFilter = map.minFilter = THREE.NearestFilter
  return map
}
