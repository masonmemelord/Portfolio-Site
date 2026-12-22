import { paintLetters } from '../lettering'
import * as THREE from 'three'
import { circle, Shape, type Point, tau } from './geometry'
import { gates, polar, gateAngle, radius } from './layout'
import { vertex } from './shaders'

// A flat, ten-sided shadow sits directly below the explorer's feet.
export function footShadow() {
  const disc = new THREE.CircleGeometry(0.52, 10)
  disc.rotateX(-Math.PI / 2)
  disc.scale(1, 1, 0.68)
  return new THREE.Mesh(
    disc,
    new THREE.MeshBasicMaterial({ color: 0x100821, opacity: 0.64, transparent: true, depthWrite: false }),
  )
}

export function flame(x: number, y: number, z: number, scene: THREE.Group, emissive: THREE.Material) {
  const shape = new Shape()
  const cone = (cx: number, cz: number, w: number, h: number, lean: number, color: number) => {
    const ring = (r: number, dy: number, dx: number): Point[] =>
      circle(4, r).map(([u, v]) => [cx + u + dx, dy, cz + v])
    const a = ring(w * 0.74, -0.06, 0),
      b = ring(w, h * 0.22, 0),
      c = ring(w * 0.51, h * 0.59, -lean * 0.38)
    shape.connect(a, b, color)
    shape.connect(b, c, color)
    for (let i = 0; i < c.length; i++) shape.tri(c[i], c[(i + 1) % c.length], [cx + lean, h, cz], color)
  }
  cone(0, 0, 0.253, 0.85, 0.086, 0xff4305)
  cone(-0.137, 0.08, 0.127, 0.59, -0.09, 0xff8712)
  cone(0.152, 0.083, 0.094, 0.48, 0.084, 0xff9206)
  cone(0, 0.107, 0.192, 0.63, 0.044, 0xffd123)
  cone(0.04, 0.213, 0.122, 0.41, -0.096, 0xfffdb5)
  const mesh = shape.mesh(emissive)
  mesh.position.set(x, y, z)
  scene.add(mesh)
  return (time: number) => {
    mesh.scale.y = 0.94 + 0.097 * Math.sin(12 * time + x) + 0.056 * Math.sin(time * 24 + x)
    mesh.rotation.z = Math.sin(time * 5.78 + x) * 0.132
  }
}

// A recessed, twelve-sided funnel. Each blade is folded down the center
// and tapers into the throat, leaving the crystal clear of the inner tips.
export function vortex(color: number, material: THREE.Material) {
  const count = 12
  const paint = (brightness: number) => {
    const hue = new THREE.Color(color)
    return brightness > 1
      ? hue.lerp(new THREE.Color(0xffffff), brightness - 1).getHex()
      : hue.multiplyScalar(brightness).getHex()
  }
  const point = (a: number, r: number, z: number): Point => [Math.cos(a) * r, Math.sin(a) * r, z]
  const angle = (i: number) => (i * tau) / count
  const throat = new Shape()
  const band = (from: Point, to: Point, shades: number[]) => {
    const at = (i: number, [radius, z, twist]: Point) => point(angle(i) + twist, radius, z)
    for (let i = 0; i < count; i++) {
      const a = at(i, from),
        b = at(i + 1, from),
        c = at(i + 1, to),
        d = at(i, to)
      const shade = shades[i % shades.length]
      throat.tri(a, b, d, paint(shade))
      throat.tri(b, c, d, paint(shade * 0.69))
    }
  }
  const core: Point = [0.674, -1, 0.74],
    wall: Point = [1.31, -0.44, 0]
  const ridge: Point = [1.409, -0.272, 0.031],
    edge: Point = [1.566, -0.491, 0.049]
  throat.cap(
    Array.from({ length: count }, (_, i) => point(angle(i) + core[2], core[0], core[1])),
    paint(0.009),
  )
  band(core, wall, [0.07, 0.178, 0.287])
  band(wall, ridge, [1.76, 1.05, 0.97, 1.37])
  band(ridge, edge, [0.66, 0.43, 0.28, 0.41])
  const ring = throat.mesh(material)

  const swirl = new Shape()
  for (let i = 0; i < 3; i++) {
    const origin = (i * tau) / 3
    // Angle, radius, depth, half width. Short straight sections preserve
    // the corners as the three spiral arms sweep past the doorway.
    const stations = [
      [0, 1.378, -0.187, 0],
      [0.51, 1.19, -0.162, 0.142],
      [1.09, 1.058, -0.191, 0.186],
      [1.65, 0.933, -0.218, 0.14],
      [2.13, 0.856, -0.31, 0.076],
      [2.68, 0.724, -0.406, 0],
    ]
    const inner = [1.14, 1.98, 1.68, 1.24, 1.06],
      outer = [0.69, 0.92, 0.78, 0.64, 0.39]
    for (let j = 1; j < stations.length; j++) {
      const tip = (k: number, d: number) => {
        const [a, r, z, w] = stations[k]
        return point(origin + a, r + d * w, z + 0.44 * w * (1 - Math.abs(d)))
      }
      for (const d of [-1, 1]) {
        const light = d < 0 ? inner : outer
        const a = tip(j - 1, 0),
          b = tip(j - 1, d),
          c = tip(j, d),
          e = tip(j, 0)
        if (j > 1) swirl.tri(a, b, c, paint(light[j - 1]))
        if (j < stations.length - 1) swirl.tri(a, c, e, paint(light[j - 1]))
      }
    }
  }
  const blades = swirl.mesh(material)
  ring.add(blades)
  ring.position.y = 1.953
  return {
    ring,
    turn(time: number, phase: number, selection: number) {
      ring.rotation.z = phase - time * 0.148
      blades.rotation.z = time * 0.794 + phase * 0.5
      ring.scale.setScalar(0.956 + selection * 0.048)
    },
  }
}

// Six flat-shaded facets, with a separate band of highlights.
export function crystal(color: number, material: THREE.Material) {
  const gem = new Shape()
  const ring = (r: number, h: number): Point[] => circle(6, r).map(([x, z]) => [x, h, z])
  const a = ring(0.42, 0.12),
    b = ring(0.255, 0.48)
  function facet(shade: number) {
    const base = new THREE.Color(color)
    return (shade > 1 ? base.lerp(new THREE.Color(0xffffff), shade - 1) : base.multiplyScalar(shade)).getHex()
  }
  for (let i = 0; i < 6; i++) {
    const j = (i + 1) % 6
    gem.tri([0, -0.76, 0], a[i], a[j], facet([0.16, 0.52, 0.08, 0.91, 0.18, 1.31][i]))
    gem.quad(a[i], a[j], b[j], b[i], facet([1.33, 0.62, 1.9, 1.16, 0.32, 0.96][i]))
    gem.tri(b[i], b[j], [0, 0.72, 0], facet(i % 2 ? 1.84 : 1.2))
  }
  return gem.mesh(material)
}

export function inscription(name: string) {
  const label = document.createElement('canvas')
  label.width = 160
  label.height = 40
  paintLetters(label, name)
  const map = new THREE.CanvasTexture(label)
  map.magFilter = THREE.NearestFilter
  map.minFilter = THREE.LinearMipmapLinearFilter
  // Bend the lettering around the frieze, including the ends of long names.
  const geometry = new THREE.PlaneGeometry(4.38, 1.04, 16)
  const points = geometry.getAttribute('position')
  const r = radius - 0.32
  for (let i = 0; i < points.count; i++) {
    const theta = points.getX(i) / r
    points.setX(i, Math.sin(theta) * r)
    points.setZ(i, r * (1 - Math.cos(theta)))
  }
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.ShaderMaterial({
      uniforms: { map: { value: map }, brightness: { value: 1 } },
      transparent: true,
      depthWrite: false,
      vertexShader: vertex,
      // Preserve ink edges when a distant letter is only a few texels wide.
      fragmentShader: /* glsl */ `
        uniform sampler2D map;
        uniform float brightness;
        varying vec2 vUv;
        void main() {
          vec4 glyph=texture2D(map,vUv,-.34);
          vec3 ink=clamp((glyph.rgb-.4)*1.28+.4,0.,1.);
          gl_FragColor=vec4(ink*brightness, smoothstep(.15,.85,glyph.a));
        }`,
    }),
  )
  mesh.position.set(0, 4.93, 0.32)
  return mesh
}

export function pointer(material: THREE.Material) {
  const shape = new Shape()
  shape.tri([-0.295, 0.17, 0], [0.295, 0.17, 0], [0, -0.23, 0], 0x2d1221)
  shape.tri([-0.245, 0.146, 0.02], [0.245, 0.146, 0.02], [0, 0.06, 0.13], 0xffffba)
  shape.tri([-0.245, 0.146, 0.02], [0, 0.06, 0.13], [0, -0.158, 0.02], 0xffdf34)
  shape.tri([0.245, 0.146, 0.02], [0, 0.06, 0.13], [0, -0.158, 0.02], 0xff8e0e)
  return shape.mesh(material)
}

// A brass orrery is suspended over the central dais. The six small stones
// follow the same directions and colors as their corresponding doors.
export function orrery(scene: THREE.Scene, emissive: THREE.Material) {
  const group = new THREE.Group()
  group.position.y = 8.42
  scene.add(group)
  const jewel = crystal(0x38baff, emissive)
  jewel.scale.setScalar(1.63)
  group.add(jewel)
  const armature = new Shape()
  for (const [r, y] of [
    [1.88, 0],
    [1.36, 0.41],
    [1.06, 0.72],
  ]) {
    const ring = (radius: number, height: number): Point[] =>
      circle(12, radius).map(([x, z]) => [x, y + height, z])
    armature.connect(ring(r - 0.055, -0.048), ring(r + 0.055, -0.048), 0xf9ba55)
    armature.connect(ring(r + 0.055, -0.048), ring(r + 0.055, 0.047), 0xb46d31)
    armature.connect(ring(r - 0.055, -0.048), ring(r - 0.055, 0.047), 0x78432a)
  }
  for (const [i, gate] of gates.entries()) {
    const angle = gateAngle(i)
    armature.rod(polar(angle, 1.88, 0), polar(angle, 0.85, 0.95), 0.038, 0.064, 0xc18b3d, 4)
    armature.rod(polar(angle, 0.85, 0.95), polar(angle, 0.85, 2), 0.057, 0.052, 0x976134, 4)
    const satellite = crystal(gate.color, emissive)
    satellite.scale.setScalar(0.46)
    satellite.position.set(...polar(angle, 1.88, -0.2))
    group.add(satellite)
  }
  group.add(armature.mesh(emissive))
  return (t: number) => {
    jewel.position.y = 0.13 * Math.sin(t * 1.4) - 0.15
    jewel.rotation.y = t * 0.85
  }
}
