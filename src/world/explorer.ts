import * as THREE from 'three'
import { Shape, tint, type Point } from './geometry'
import { tile } from './tiles'

const hair = 0x281637,
  skin = 0xbd6b40,
  jacket = 0xff440e,
  denim = 0x234aa7
const leather = 0x682219,
  gold = 0xffb61b,
  red = 0xe92b13
const sides = [-1, 1]

// Six-point sections, with a broad front and back for painted features.
// The explorer looks down -Z. The back faces the camera in the room.
function section(y: number, w: number, d: number, x = 0, z = 0, flat = 0.62): Point[] {
  return [
    [x - w * flat, y, z + d],
    [x + w * flat, y, z + d],
    [x + w, y, z],
    [x + w * flat, y, z - d],
    [x - w * flat, y, z - d],
    [x - w, y, z],
  ]
}

const smooth = 1.38

function head() {
  const s = new Shape()
  // The brow, cheeks and jaw each have a different outline. A flat center
  // keeps the little eye and mouth texture legible even when the head turns.
  function skull(y: number, w: number, front: number, back: number, side: number): Point[] {
    return [
      [-w * 0.72, y, back],
      [w * 0.72, y, back],
      [w, y, 0.051],
      [w * 0.927, y, -0.123],
      [side, y, front],
      [-side, y, front],
      [-w * 0.927, y, -0.123],
      [-w, y, 0.051],
    ]
  }
  const jaw = skull(-0.255, 0.19, -0.163, 0.136, 0.105)
  const cheeks = skull(-0.149, 0.327, -0.296, 0.242, 0.193)
  const temples = skull(0.142, 0.342, -0.275, 0.263, 0.227)
  s.cap(jaw, 0x9e472d)
  s.connect(cheeks, jaw, skin)
  for (let i = 0; i < temples.length; i++) {
    const j = (i + 1) % temples.length
    const color = i === 4 ? 0xffffff : i < 2 || i === 7 ? hair : skin
    s.quad(temples[i], temples[j], cheeks[j], cheeks[i], color, i === 4 ? tile.face : -1)
  }
  const nose: Point = [0, -0.052, -0.355]
  s.tri([-0.035, -0.071, -0.292], [0, -0.012, -0.285], nose, 0xe7925a)
  s.tri([0.035, -0.071, -0.292], [0, -0.012, -0.285], nose, skin)
  s.tri([-0.035, -0.071, -0.292], [0.035, -0.071, -0.292], nose, 0x984429)
  for (const d of sides) {
    s.tri([d * 0.32, 0.107, -0.135], [d * 0.349, 0.053, -0.045], [d * 0.326, -0.078, -0.091], hair)
    const ear = section(-0.067, 0.086, 0.059, 0.33 * d)
    const top = section(0.018, 0.062, 0.05, 0.333 * d)
    s.cap(top, skin)
    s.connect(top, ear, 0xde8347)
    s.connect(ear, section(-0.137, 0.035, 0.033, 0.329 * d), skin)
  }

  // One irregular crown with a scalloped lower hairline. Each lock shares
  // its root with its neighbors, so the highlights follow the silhouette.
  const rim: Point[] = [
    [-0.16, 0.115, 0.335],
    [0.12, 0.11, 0.351],
    [0.35, 0.07, 0.209],
    [0.39, 0.08, -0.057],
    [0.28, 0.125, -0.285],
    [0.047, 0.09, -0.32],
    [-0.23, 0.099, -0.29],
    [-0.403, 0.076, -0.065],
    [-0.365, 0.105, 0.176],
  ]
  const crown: Point[] = [
    [-0.315, 0.372, 0.245],
    [-0.062, 0.333, 0.384],
    [0.252, 0.39, 0.258],
    [0.417, 0.22, -0.057],
    [0.317, 0.322, -0.219],
    [0.154, 0.426, -0.281],
    [-0.127, 0.334, -0.265],
    [-0.34, 0.336, -0.165],
    [-0.434, 0.207, 0.087],
  ]
  for (let i = 0; i < rim.length; i++) {
    const j = (i + 1) % rim.length
    const tip: Point = [
      (rim[i][0] + rim[j][0]) * 0.536,
      i === 4 || i === 5 ? 0.055 : i % 2 ? 0.002 : -0.058,
      (rim[i][2] + rim[j][2]) * 0.529,
    ]
    const shade = tint(hair, 1 + 0.11 * (i % 3))
    if (i !== 0 && i !== 2) s.tri(crown[i], crown[j], [0, 0.442, 0.048], shade)
    s.tri(rim[i], rim[j], crown[i], tint(hair, 0.82))
    s.tri(rim[j], crown[j], crown[i], shade)
    s.tri(rim[i], rim[j], tip, hair)
  }
  // A pair of swept tufts gives the crown an uneven outline even at 240p.
  for (const [i, peak] of [
    [0, [-0.198, 0.49, 0.19]],
    [2, [0.398, 0.399, 0.106]],
  ] as [number, Point][]) {
    s.tri(crown[i], crown[i + 1], peak, hair)
    s.tri(crown[i + 1], [0, 0.442, 0.048], peak, tint(hair, 1.24))
    s.tri([0, 0.442, 0.048], crown[i], peak, tint(hair, 0.94))
  }
  const band = (y: number, r: number): Point[] => rim.map(([x, , z]) => [x * r, y + 0.032 * x, z * r])
  s.connect(band(0.069, 1.043), band(0.149, 1.066), red)
  s.connect(band(0.149, 1.066), band(0.175, 1.067), gold)
  s.ico([-0.235, 0.112, 0.315], [0.103, 0.103, 0.086], red)
  // Two folded ribbon ends.
  s.quad([-0.22, 0.138, 0.36], [-0.286, 0.072, 0.365], [-0.458, 0.053, 0.4], [-0.461, 0.151, 0.396], jacket)
  s.tri([-0.458, 0.053, 0.4], [-0.461, 0.151, 0.396], [-0.673, 0.059, 0.377], 0xff7113)
  s.quad(
    [-0.209, 0.11, 0.381],
    [-0.251, 0.032, 0.392],
    [-0.388, -0.049, 0.418],
    [-0.417, 0.002, 0.407],
    0xe81906,
  )
  s.tri([-0.388, -0.049, 0.418], [-0.417, 0.002, 0.407], [-0.553, -0.148, 0.391], 0xff4008)
  return s
}

function torso() {
  const s = new Shape()
  const waist = section(0.498, 0.257, 0.211)
  const chest = section(0.816, 0.318, 0.245)
  const hips = section(0.531, 0.26, 0.203)
  const bottom = section(0.379, 0.179, 0.124)
  s.connect(hips, bottom, denim)
  s.cap(bottom, 0x222265)
  s.connect(section(0.474, 0.269, 0.211), section(0.531, 0.266, 0.214), leather)
  for (let i = 0; i < 6; i++) {
    const j = (i + 1) % 6
    s.quad(chest[i], chest[j], waist[j], waist[i], i === 3 ? 0xffffff : jacket, i === 3 ? tile.jacket : -1)
  }
  s.connect(section(0.937, 0.216, 0.168), chest, 0xff6414)
  s.connect(section(0.873, 0.268, 0.243), section(0.99, 0.31, 0.255), 0xfa6410)
  s.connect(section(0.99, 0.31, 0.255), section(1.034, 0.205, 0.158), 0xff9b1c)

  // Tapered satchel. The flap, buckles and compass are painted on one quad.
  const front: [Point, Point, Point, Point] = [
    [-0.2, 0.898, 0.35],
    [0.2, 0.898, 0.35],
    [0.218, 0.479, 0.402],
    [-0.218, 0.479, 0.402],
  ]
  const back: Point[] = [
    [-0.186, 0.923, 0.116],
    [0.186, 0.923, 0.116],
    [0.195, 0.458, 0.114],
    [-0.195, 0.458, 0.114],
  ]
  s.connect(back, front, 0x95351a)
  s.quad(...front, 0xffffff, tile.pack)
  for (const d of sides) {
    s.quad(
      [d * 0.13, 0.94, 0.14],
      [d * 0.205, 0.91, 0.105],
      [d * 0.205, 0.819, 0.357],
      [d * 0.149, 0.819, 0.355],
      leather,
    )
  }
  return s
}

function arm(d: number) {
  const s = new Shape()
  const shoulder = section(0.021, 0.137, 0.145)
  const elbow = section(-0.183, 0.132, 0.138, d * 0.14, 0.047)
  const cuff = section(-0.251, 0.143, 0.154, d * 0.166, -0.028)
  const top = section(0.097, 0.092, 0.096, -d * 0.07)
  s.cap(top, jacket)
  s.connect(top, shoulder, 0xff671b)
  s.connect(shoulder, elbow, jacket)
  s.connect(elbow, cuff, 0xe2220b)
  s.connect(cuff, section(-0.303, 0.133, 0.139, d * 0.167, -0.049), gold)
  const palm = section(-0.371, 0.157, 0.159, d * 0.186, -0.089)
  const fingers = section(-0.47, 0.103, 0.115, d * 0.16, -0.104)
  s.connect(section(-0.294, 0.122, 0.127, d * 0.171, -0.042), palm, 0xa34a21)
  s.connect(palm, fingers, leather)
  s.cap(fingers, 0x471824)
  s.ico([0.095 * d, -0.359, -0.185], [0.072, 0.081, 0.071], 0xcd6525)
  return s
}

function leg(d: number) {
  const s = new Shape()
  const knee = section(-0.119, 0.146, 0.153, d * 0.049, -0.034)
  s.connect(section(0.062, 0.131, 0.159), knee, denim)
  s.connect(knee, section(-0.235, 0.112, 0.12, d * 0.084, 0.02), 0x2242a4)
  const turnup = section(-0.221, 0.129, 0.15, d * 0.077, 0.015)
  s.connect(turnup, section(-0.279, 0.129, 0.15, d * 0.09, 0.018), 0x467ded)
  s.cap(turnup, 0x3667ce)
  // A broad, kicked-out toe with a slanted vamp and one-piece cream sole.
  const outline = [
    [-0.125, 0.177],
    [0.147, 0.177],
    [0.167, -0.19],
    [0.11, -0.305],
    [-0.115, -0.305],
    [-0.162, -0.19],
  ]
  const shoe = (y: number, rx = 1, rz = 1): Point[] =>
    outline.map(([x, z]) => [d * (0.096 + x * rx - z * 0.263), y, z * rz])
  const sole = shoe(-0.45),
    welt = shoe(-0.396),
    top = shoe(-0.245, 0.91, 0.84)
  top[2][1] = top[5][1] = -0.274
  top[3][1] = top[4][1] = -0.305
  s.cap(sole, 0x692d26)
  s.connect(sole, welt, 0xffebbc)
  for (let i = 0; i < 6; i++) {
    const j = (i + 1) % 6
    const stripe = i === 1 || i === 5
    s.quad(top[i], top[j], welt[j], welt[i], stripe ? 0xffffff : red, stripe ? tile.shoe : -1)
  }
  s.cap(top, red)
  s.quad(
    [d * 0.02, -0.294, 0.159],
    [d * 0.1, -0.294, 0.159],
    [d * 0.1, -0.369, 0.174],
    [d * 0.02, -0.369, 0.174],
    gold,
  )
  return s
}

export function explorer(material: THREE.Material) {
  const root = new THREE.Group(),
    upper = new THREE.Group()
  root.add(upper)
  const headMesh = head().mesh(material, smooth)
  headMesh.position.y = 1.193
  upper.add(headMesh, torso().mesh(material, smooth))
  const limbs = sides.map((d) => {
    const foot = leg(d).mesh(material, smooth),
      sleeve = arm(d).mesh(material, smooth)
    foot.position.set(d * 0.123, 0.454, 0.022 * d)
    sleeve.position.set(d * 0.236, 0.815, 0)
    root.add(foot)
    upper.add(sleeve)
    return { foot, sleeve, d }
  })
  return {
    root,
    animate(time: number, yaw: number, walk: number) {
      const stride = Math.sin(time * 16) * walk
      root.rotation.y = yaw
      upper.position.y = 0.013 * Math.sin(time * 2.6) + 0.041 * Math.abs(stride)
      headMesh.rotation.y = 0.18 * Math.sin(time * 1.2) * (1 - walk)
      upper.rotation.x = -0.115 * walk
      upper.rotation.y = -stride * 0.14
      for (const { foot, sleeve, d } of limbs) {
        foot.rotation.x = d * stride * 0.94
        sleeve.rotation.x = -d * stride * 0.91
        sleeve.rotation.z = d * 0.048 * Math.sin(time * 2.6)
      }
    },
  }
}
