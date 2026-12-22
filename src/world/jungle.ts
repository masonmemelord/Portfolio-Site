import { Shape, tint, type Point } from './geometry'

// A folded kite uses four triangles, including the drooping tip.
function leaf(
  s: Shape,
  [x, y, z]: Point,
  dx: number,
  dy: number,
  dz: number,
  rise: number,
  w: number,
  color: number,
) {
  const mid: Point = [x + dx * 0.5, y + dy * 0.5 + rise, z + dz * 0.5]
  const tip: Point = [x + dx, y + dy, z + dz]
  for (const d of [-1, 1]) {
    const side: Point = [mid[0] + d * w, mid[1] - w * 0.61, mid[2] - 0.14 * d]
    const shade = tint(color, d === 1 ? 1 : 0.73)
    s.tri([x, y, z], mid, side, shade)
    s.tri(mid, tip, side, tint(shade, 1.19))
  }
}

export function ivy(s: Shape, random: () => number) {
  for (const d of [-1, 1]) {
    const x = d * 2.676
    for (let i = 0; i < 7; i++) {
      const a = i * 2.38
      leaf(
        s,
        [x, 0.075, 1.057],
        0.76 * Math.sin(a),
        0.21 + random() * 0.627,
        0.659 * Math.cos(a),
        0.241,
        0.219,
        i % 2 === 1 ? 0x579d3d : 0x348c61,
      )
    }
    for (let i = 0; i < 2; i++) {
      const start = (1.802 + 0.553 * i) * d,
        end = start + d * 0.341
      const length = 0.574 + random() * 0.691
      s.quad(
        [start, 4.302, 0.791],
        [start + 0.074, 4.302, 0.791],
        [end + 0.043, 4.302 - length, 0.793],
        [end, 4.302 - length, 0.793],
        0x335924,
      )
      for (let j = 0; j < 5; j++) {
        const t = j * 0.192
        leaf(
          s,
          [start + (end - start) * t, 4.304 - t * length, 0.823],
          (j % 2 ? -0.297 : 0.279) * d,
          -0.347,
          0.113,
          0.102,
          0.148,
          j % 2 ? 0x387634 : 0x67a23c,
        )
      }
    }
  }
}
