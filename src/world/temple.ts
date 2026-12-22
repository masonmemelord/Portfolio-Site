import { circle, Shape, tau, tint, type Point } from './geometry'
import { gateAngle, gates, polar, radius, step } from './layout'
import { tile } from './tiles'

const basalt = 0x444057
const slate = 0x85859a
const stone = 0xacbcb6
const brass = 0xffb93c
const bronze = 0x99502a
const shadow = 0x211b31

// Revolve only the visible faces of the profile. The lintel is three
// segments per door, with its seams centered on the dividing piers.
export function chamber() {
  const shape = new Shape()
  function band(
    r1: number,
    y1: number,
    r2: number,
    y2: number,
    color: number,
    map = -1,
    n = 18,
    repeats = 1,
  ) {
    for (let i = 0; i < n; i++) {
      const a = (tau * (i - 0.5)) / n,
        b = (tau * (i + 0.5)) / n
      shape.quad(polar(a, r1, y1), polar(b, r1, y1), polar(b, r2, y2), polar(a, r2, y2), color, map, repeats)
    }
  }
  // A tiled plane with enough corners to carry the individual portal lights.
  const size = 2.18
  for (let x = -4; x < 4; x++)
    for (let z = -4; z < 4; z++) {
      const a = size * x,
        b = size * z
      shape.quad(
        [a, 0, b],
        [a + size, 0, b],
        [a + size, 0, b + size],
        [a, 0, b + size],
        0xa4919e,
        tile.paving,
      )
    }

  // A twelve-sided bronze dais with pairs of light and dark sun-ray facets.
  const n = 12
  band(2.16, 0.128, 2.24, 0, basalt, -1, n)
  band(2.07, 0.143, 2.16, 0.128, brass, -1, n)
  band(1.56, 0.145, 2.07, 0.143, 0xdda075, tile.trim, n, 2)
  band(1.46, 0.15, 1.56, 0.145, brass, -1, n)
  band(0.68, 0.15, 1.46, 0.15, 0x382841, -1, n)
  band(0.65, 0.167, 0.71, 0.151, brass, -1, n)
  shape.cap(
    circle(n, 0.65, Math.PI / n).map(([x, z]) => [x, 0.167, z]),
    0xa55626,
  )
  for (let i = 0; i < n; i++) {
    const at = (r: number, da: number) => polar((i * tau) / n + da, r, 0.154)
    for (const d of [-1, 1]) {
      shape.tri(at(1.401, 0), at(0.69, d * 0.231), at(0.69, 0), d < 0 ? 0xf4971c : 0xffec72)
      shape.tri(at(1.04, 0.262 * d), at(0.836, d * 0.175), at(0.69, d * 0.262), d < 0 ? 0xb45416 : brass)
    }
  }
  for (let i = 0; i < gates.length; i++) {
    // Separate the brass from the stone inset to prevent flicker on a turn.
    const at = (r: number, da: number, y = 0.024) => polar(gateAngle(i) + da, r, y)
    shape.quad(at(2.66, 0, 0.01), at(3.24, -0.132, 0.01), at(4.18, 0, 0.01), at(3.24, 0.132, 0.01), 0x60313a)
    for (const d of [-1, 1]) shape.tri(at(2.78, 0), at(3.24, d * 0.088), at(3.925, 0), d > 0 ? brass : bronze)
  }

  band(6.91, 4.35, 7.17, 4.04, basalt)
  band(6.79, 4.37, 6.8, 4.265, brass)
  band(6.8, 4.265, 7.4, 4.06, bronze)
  band(6.91, 5.49, 6.91, 4.37, 0xa0afb9, tile.frieze)
  band(6.8, 5.59, 6.79, 5.49, brass)
  band(6.79, 5.49, 6.91, 5.49, bronze)
  band(6.67, 5.86, 6.8, 5.59, slate, tile.stone)
  band(6.68, 6.56, 6.67, 5.86, 0x656573, tile.trim, 18, 3)
  band(6.5, 6.85, 6.68, 6.56, slate)
  band(7.13, 6.85, 6.5, 6.85, basalt)
  band(7.13, 8.71, 7.13, 6.85, slate, tile.blocks)
  band(6.82, 8.58, 7.13, 8.71, brass)
  band(4.69, 9.57, 6.82, 8.58, slate, tile.stone)
  band(4.54, 9.8, 4.69, 9.57, brass)
  band(2.08, 10.37, 4.54, 9.8, basalt, tile.frieze)
  band(1.87, 10.4, 2.08, 10.37, brass)
  shape.cap(
    circle(18, 1.87, Math.PI / 18).map(([x, z]) => [x, 10.4, z]),
    shadow,
  )
  return shape
}

// A tapered architectural section. Capping only the exposed ledge saves
// faces on the bottoms of steps and the joints between courses.
function plinth(
  s: Shape,
  x: number,
  z: number,
  y: number,
  w: number,
  d: number,
  top: number,
  tw: number,
  td: number,
  color: number,
  map = -1,
) {
  const ring = (h: number, a: number, b: number): Point[] => [
    [x - a, h, z + b],
    [x + a, h, z + b],
    [x + a, h, z - b],
    [x - a, h, z - b],
  ]
  const lower = ring(y, w, d),
    upper = ring(top, tw, td)
  for (const i of [0, 1, 3]) {
    const j = (i + 1) % 4
    s.quad(upper[i], upper[j], lower[j], lower[i], i === 0 ? color : tint(color, 0.72), map)
  }
  s.cap(upper, tint(color, 1.08))
}

// The front of each opening is at local z=0. A few large trapezoids form
// the receding arch, with painted stone joints in the surrounding wall.
export function alcove() {
  const s = new Shape()
  const arch = (r: number, z: number, y: number, corner: number): Point[] => [
    [-r, 0.26, z],
    [-r, y - corner, z],
    [-r + corner, y, z],
    [r - corner, y, z],
    [r, y - corner, z],
    [r, 0.26, z],
  ]
  const edge = (outer: Point[], inner: Point[], color: number, map = -1) => {
    for (let i = 0; i < 5; i++) {
      s.quad(
        outer[i],
        outer[i + 1],
        inner[i + 1],
        inner[i],
        i % 2 ? tint(color, 0.84) : color,
        map,
        i === 2 ? 2 : 1,
      )
    }
  }
  const back = arch(1.63, -1.42, 3.49, 0.73)
  const inner = arch(1.82, 0.17, 3.61, 0.72)
  const lip = arch(1.89, 0.59, 3.72, 0.75)
  const rim = arch(2, 0.61, 3.82, 0.77)
  const front = arch(2.52, 0.53, 4.246, 1.02)
  edge(inner, back, 0x57506d, tile.blocks)
  edge(lip, inner, basalt)
  edge(rim, lip, brass)
  edge(front, rim, stone, tile.stone)
  edge(front, arch(2.52, -0.28, 4.246, 1.02), basalt)
  s.cap(back, shadow)

  // The split capstone catches the light over the entrance.
  for (const d of [-1, 1]) {
    s.quad(
      [0, 4.255, 0.86],
      [0.52 * d, 4.255, 0.65],
      [0.316 * d, 3.61, 0.67],
      [0, 3.51, 0.91],
      d < 0 ? 0x8e8377 : 0x4a4351,
    )
    s.tri([0, 4.2, 0.891], [0.199 * d, 3.984, 0.822], [0, 3.734, 0.931], d < 0 ? brass : bronze)
    s.quad(
      [0.52 * d, 4.255, 0.65],
      [0.56 * d, 4.255, 0.36],
      [0.31 * d, 3.66, 0.35],
      [0.316 * d, 3.61, 0.67],
      bronze,
    )
    s.quad(
      [1.5 * d, 4.325, -0.17],
      [3.99 * d, 4.325, -0.17],
      [3.99 * d, 0, -0.17],
      [1.5 * d, 0, -0.17],
      0x858598,
      tile.blocks,
      1,
      2,
    )
    const x = d * 2.223
    plinth(s, x, 0.486, 0.255, 0.508, 0.487, 0.673, 0.436, 0.4, basalt, tile.stone)
    plinth(s, x, 0.485, 0.673, 0.436, 0.4, 0.824, 0.356, 0.354, brass)
    plinth(s, x, 0.46, 0.824, 0.351, 0.345, 2.865, 0.285, 0.244, stone, tile.carving)
    plinth(s, x, 0.45, 2.865, 0.293, 0.265, 2.979, 0.39, 0.324, brass)
    plinth(s, x, 0.45, 2.979, 0.39, 0.324, 3.245, 0.499, 0.407, slate, tile.stone)
    for (const [r, z, color] of [
      [0.239, 0.728, shadow],
      [0.149, 0.754, brass],
    ]) {
      s.cap(
        circle(4, r).map(([u, v]) => [d * 2.38 + u, 4.93 + v * 1.5, z]),
        color,
      )
    }
  }

  for (let i = 0; i < 3; i++) {
    const w = 2.65 - i * 0.211,
      z = 1.74 - i * 0.43,
      h = i * 0.104,
      back = i === 2 ? -1.42 : z - 0.43
    // A center seam lets each portal tint the middle of the steps.
    for (const left of [-w, 0]) {
      const right = left + w
      s.quad([left, h + 0.104, z], [right, h + 0.104, z], [right, h, z], [left, h, z], basalt, tile.stone, 2)
      s.quad(
        [left, h + 0.104, back],
        [right, h + 0.104, back],
        [right, h + 0.104, z],
        [left, h + 0.104, z],
        0x9996ac,
        tile.frieze,
        2,
      )
    }
    for (const d of [-1, 1])
      s.quad([w * d, h + 0.104, back], [w * d, h + 0.104, z], [w * d, h, z], [w * d, h, back], basalt)
  }
  return s
}

// The faces are carved directly into the sides of the fire pedestals.
export function pier() {
  const s = new Shape()
  const z = -radius
  s.quad(
    [-1.32, 5.65, z - 0.07],
    [1.32, 5.65, z - 0.07],
    [1.32, 0, z - 0.07],
    [-1.32, 0, z - 0.07],
    slate,
    tile.blocks,
    1,
    2,
  )
  plinth(s, 0, z, 0.004, 0.985, 0.86, 0.469, 0.91, 0.78, basalt, tile.stone)
  plinth(s, 0, z, 0.469, 0.91, 0.78, 0.63, 0.744, 0.668, brass)
  plinth(s, 0, z, 0.63, 0.744, 0.668, 3.633, 0.663, 0.567, 0x787889, tile.blocks)
  plinth(s, 0, z, 3.633, 0.663, 0.567, 3.945, 0.894, 0.804, slate, tile.stone)
  plinth(s, 0, z, 3.945, 0.894, 0.804, 4.049, 0.904, 0.811, brass)
  plinth(s, 0, z, 4.049, 0.904, 0.811, 4.304, 1.052, 0.898, basalt)
  s.quad(
    [-0.561, 5.484, z + 0.501],
    [0.561, 5.484, z + 0.501],
    [0.561, 4.383, z + 0.501],
    [-0.561, 4.383, z + 0.501],
    0xf9ebdb,
    tile.trim,
  )

  // Relief mask with a long wedge nose, heavy eyebrows and gold eyes.
  const mask = (x: number, y: number, r: number): Point => [x, y, z + r]
  s.quad(
    mask(-0.607, 3.619, 0.63),
    mask(0.607, 3.619, 0.63),
    mask(0.522, 2.372, 0.713),
    mask(-0.522, 2.372, 0.713),
    shadow,
  )
  for (const d of [-1, 1]) {
    const p = (x: number, y: number, r = 0.795) => mask(d * x, y, r)
    s.quad(p(0.012, 3.44, 1.05), p(0.676, 3.658, 0.914), p(0.571, 3.332), p(0.057, 3.105, 0.93), stone)
    s.tri(p(0.012, 3.44, 1.05), p(0.676, 3.658, 0.914), p(0, 3.641, 0.611), slate)
    s.tri(p(0, 3.264, 1.077), p(0.207, 2.764, 0.824), p(0, 2.81, 1.159), d < 0 ? stone : slate)
    s.tri(p(0.203, 3.062), p(0.453, 3.196), p(0.399, 3.008), brass)
    s.quad(p(0.437, 2.915), p(0.653, 3.19, 0.654), p(0.502, 2.563, 0.748), p(0.26, 2.671, 0.883), slate)
    s.tri(p(0.089, 2.678), p(0.255, 2.678), p(0.136, 2.405), stone)
  }

  const bowl = (r1: number, y1: number, r2: number, y2: number, color: number, map = -1) => {
    const rim = (r: number, y: number): Point[] =>
      circle(6, r, Math.PI / 6).map(([x, dz]) => [x, y, -5.85 + dz])
    const top = rim(r2, y2),
      bottom = rim(r1, y1)
    for (let i = 0; i < 6; i++) {
      const j = (i + 1) % 6
      s.quad(top[i], top[j], bottom[j], bottom[i], i === 0 ? color : tint(color, 0.73), map)
    }
    return top
  }
  bowl(0.625, 0.003, 0.565, 0.267, basalt, tile.stone)
  bowl(0.565, 0.267, 0.385, 0.409, brass)
  bowl(0.385, 0.409, 0.304, 1.038, 0xba8764, tile.trim)
  bowl(0.304, 1.038, 0.647, 1.421, basalt)
  bowl(0.647, 1.421, 0.647, 1.538, brass)
  s.cap(bowl(0.647, 1.538, 0.573, 1.61, bronze), shadow)
  return s
}

export const pierAngle = (i: number) => gateAngle(i) + step / 2
