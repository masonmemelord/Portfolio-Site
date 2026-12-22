import * as THREE from 'three'
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'

export type Point = [number, number, number]
export type Pair = [number, number]
export const tau = 2 * Math.PI

// Use the same layout for the live room and its WebGL-free previews.
export function randomSource(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

export function tint(color: number, amount: number) {
  const channel = (shift: number) => Math.min(255, ((color >> shift) & 255) * amount) << shift
  return channel(16) + channel(8) + channel(0)
}

export function circle(sides: number, radius: number, offset = 0): Pair[] {
  return Array.from({ length: sides }, (_, i) => {
    const angle = (i * tau) / sides + offset
    return [Math.sin(angle) * radius, Math.cos(angle) * radius]
  })
}

const ico = new THREE.IcosahedronGeometry(1).getAttribute('position')

// One buffer per moving part or piece of scenery. Vertices at UV seams
// can still share lighting normals on the rounded parts of the model.
export class Shape {
  positions: number[] = []
  colors: number[] = []
  tiles: number[] = []

  private face(a: Point, b: Point, c: Point, color: number) {
    this.positions.push(...a, ...b, ...c)
    const r = (color >> 16) / 255,
      g = ((color >> 8) & 255) / 255,
      blue = (color & 255) / 255
    this.colors.push(r, g, blue, r, g, blue, r, g, blue)
  }

  tri(a: Point, b: Point, c: Point, color: number) {
    this.face(a, b, c, color)
    this.tiles.push(0, 0, -1, 0, 0, -1, 0, 0, -1)
  }

  // Textured quads start at the upper left. u and v count tile repeats.
  quad(a: Point, b: Point, c: Point, d: Point, color: number, map = -1, u = 1, v = 1) {
    this.face(a, b, c, color)
    this.face(c, d, a, color)
    this.tiles.push(0, 0, map, u, 0, map, u, v, map, u, v, map, 0, v, map, 0, 0, map)
  }

  cap(points: Point[], color: number) {
    for (let i = 2; i < points.length; i++) this.tri(points[0], points[i - 1], points[i], color)
  }

  connect(a: Point[], b: Point[], color: number) {
    for (let i = 0; i < a.length; i++) {
      const next = (i + 1) % a.length
      this.quad(a[i], a[next], b[next], b[i], color)
    }
  }

  rod(from: Point, to: Point, r1: number, r2: number, color: number, sides = 6) {
    const origin = new THREE.Vector3(...from)
    const axis = new THREE.Vector3(...to).sub(origin).normalize()
    const normal = Math.abs(axis.y) > 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0)
    const u = normal.cross(axis).normalize(),
      v = axis.clone().cross(u)
    const ring = (p: Point, r: number) =>
      circle(sides, r).map(([x, y]) =>
        new THREE.Vector3(...p).addScaledVector(u, x).addScaledVector(v, y).toArray(),
      )
    const base = ring(from, r1),
      top = ring(to, r2)
    this.connect(base, top, color)
    this.cap(top, color)
    this.cap(base, color)
  }

  // Small knobs, thumbs and knots.
  ico([x, y, z]: Point, [w, h, d]: Point, color: number) {
    const vertex = (i: number): Point => [x + w * ico.getX(i), y + h * ico.getY(i), z + d * ico.getZ(i)]
    for (let i = 0; i < ico.count; i += 3) this.tri(vertex(i), vertex(i + 1), vertex(i + 2), color)
  }

  mesh(material: THREE.Material, creaseAngle = 0) {
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(this.positions, 3))
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3))
    geometry.setAttribute('tile', new THREE.Float32BufferAttribute(this.tiles, 3))
    geometry.computeVertexNormals()
    if (creaseAngle) {
      geometry.setAttribute('facet', geometry.getAttribute('normal'))
      toCreasedNormals(geometry, creaseAngle)
    }
    return new THREE.Mesh(geometry, material)
  }
}
