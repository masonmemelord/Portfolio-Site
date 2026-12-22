import * as THREE from 'three'
import { randomSource } from './geometry'
import { angleDelta, gateAngle, gates, polar, radius, type Frame } from './layout'
import { tileSheet } from './tiles'
import { bakeRoomLighting, scenery } from './shaders'
import { alcove, chamber, pier, pierAngle } from './temple'
import { ivy } from './jungle'
import { vortex, flame, footShadow, crystal, inscription, pointer, orrery } from './effects'
import { videoOutput } from './video'
import { explorer } from './explorer'

export interface View {
  selected: number
  open: boolean
  reduced: boolean
  frame: Frame
  look: { yaw: number; pitch: number; dragging: boolean }
}

// Project the door corners through the same camera as the scene. The native
// buttons stay keyboard accessible and only receive clicks over visible doors.
function positionButtons(buttons: HTMLButtonElement[], camera: THREE.PerspectiveCamera, yaw: number) {
  const corner = new THREE.Vector3()
  buttons.forEach((button, i) => {
    const a = gateAngle(i)
    let left = 1,
      right = -1,
      top = 1,
      bottom = -1
    if (Math.abs(angleDelta(yaw, a)) < Math.PI * 0.56) {
      for (const x of [-2.14, 2.14])
        for (const y of [0.12, 5.45]) {
          corner.set(...polar(a, radius - 0.4, y))
          corner.x += x * Math.cos(a)
          corner.z += x * Math.sin(a)
          corner.project(camera)
          left = Math.min(left, corner.x)
          right = Math.max(right, corner.x)
          top = Math.min(top, -corner.y)
          bottom = Math.max(bottom, -corner.y)
        }
    }
    const visible = left < 1 && right > -1 && top < 1 && bottom > -1
    button.style.setProperty('--visible', visible ? 'block' : 'none')
    if (visible) {
      button.style.setProperty(
        '--area',
        [top, -right, -bottom, left].map((v) => 50 * (v + 1) + '%').join(' '),
      )
    }
  })
}

export function createWorld(canvas: HTMLCanvasElement, view: View, buttons: HTMLButtonElement[] = []) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    alpha: false,
    powerPreference: 'low-power',
  })
  const output = videoOutput(renderer)
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x0b071c)
  const camera = new THREE.PerspectiveCamera(55, 1, 0.055, 34)
  const random = randomSource(826)
  const sheet = tileSheet()
  const material = scenery(sheet)
  const emissive = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    vertexShader: `
      attribute vec3 color;
      varying vec3 vColor;
      void main() {
        vColor=color*.88;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `varying vec3 vColor; void main(){gl_FragColor=vec4(vColor,1.);}`,
  })
  scene.add(chamber().mesh(material))

  const portals = gates.map(({ name, color }, i) => {
    const angle = gateAngle(i)
    const group = new THREE.Group()
    group.position.set(...polar(angle, radius, 0))
    group.rotation.y = -angle
    scene.add(group)
    const stone = alcove()
    ivy(stone, random)
    group.add(stone.mesh(material))
    const label = inscription(name)
    group.add(label)

    const selection = { value: Number(i === view.selected) }
    const { ring, turn } = vortex(color, emissive)
    group.add(ring)
    const gem = crystal(color, emissive)
    const marker = pointer(emissive)
    group.add(gem, marker)
    const column = new THREE.Group()
    column.rotation.y = -pierAngle(i)
    column.add(pier().mesh(material))
    scene.add(column)
    const flicker = flame(0, 1.615, -5.85, column, emissive)
    return { gem, marker, label, selection, flicker, turn }
  })
  const ceiling = orrery(scene, emissive)
  bakeRoomLighting(scene, material)
  const player = explorer(scenery(sheet, true))
  player.root.scale.setScalar(1.07)
  scene.add(player.root)
  const shadow = footShadow()
  scene.add(shadow)

  let t = 0,
    last = 0,
    tick = 0,
    progress = 0
  let yaw = view.look.yaw,
    pitch = view.look.pitch
  let previousFrame: Frame | undefined
  let previousSelected = -1,
    previousOpen = false,
    previousReduced = false
  function render(now: number) {
    tick = requestAnimationFrame(render)
    const { frame, selected, reduced, open, look } = view
    const { width, height, focal } = frame
    const resized = frame !== previousFrame
    const changed =
      resized || previousSelected !== selected || previousOpen !== open || previousReduced !== reduced
    const turning = Math.abs(look.yaw - yaw) + Math.abs(look.pitch - pitch) > 0.0001
    if (!changed && !turning && (document.hidden || reduced || progress === 1 || now - last < 1000 / 30 - 1))
      return
    const dt = Math.min((now - last) / 1000, 0.12)
    last = now
    if (!reduced) t += dt
    if (resized) {
      output.resize(width, height)
      camera.aspect = width / height
      camera.fov = (2 * Math.atan(height / (2 * focal)) * 180) / Math.PI
      camera.updateProjectionMatrix()
    }
    previousFrame = frame
    previousSelected = selected
    const wasMoving = progress > 0
    previousOpen = open
    previousReduced = reduced
    const follow = reduced || look.dragging ? 1 : 1 - Math.exp(-dt * 10)
    yaw += (look.yaw - yaw) * follow
    pitch += (look.pitch - pitch) * follow
    progress = reduced ? Number(open) : THREE.MathUtils.clamp(progress + (open ? dt * 1.68 : -dt * 3.7), 0, 1)
    const travel = progress * progress * (3 - 2 * progress)
    const heading = yaw + angleDelta(yaw, gateAngle(selected)) * travel
    const distance = (radius - 0.13) * travel
    const stepHeight =
      0.17 * (1 - Math.min(1, distance / 2.2)) + 0.32 * THREE.MathUtils.smoothstep(distance, 5.45, 6.65)
    player.root.position.set(...polar(heading, distance, stepHeight))
    shadow.position.copy(player.root.position)
    shadow.position.y += 0.018
    shadow.rotation.y = -heading
    player.animate(t, -heading, Math.sin(progress * Math.PI))
    camera.position.set(...polar(heading, -5.84 + distance * 1.19, 3.64 - travel * 1.55))
    camera.rotation.set(-0.145 + pitch * (1 - travel), -heading, 0, 'YXZ')
    camera.updateMatrixWorld()
    if (changed || turning || progress > 0 || wasMoving) positionButtons(buttons, camera, heading)
    for (const [i, { gem, marker, label, selection, flicker, turn }] of portals.entries()) {
      selection.value += (Number(i === selected) - selection.value) * follow
      turn(t, i * 2.68, selection.value)
      gem.position.set(0, 1.94 + 0.081 * Math.sin(t * 2 + i), -0.086)
      gem.rotation.y = t * 1.15 + i
      gem.scale.setScalar(0.87 + 0.21 * selection.value)
      marker.visible = i === selected
      marker.position.set(0, 3.616 + 0.058 * Math.cos(3 * t), 1.1)
      marker.scale.setScalar(1.25)
      label.material.uniforms.brightness.value = 0.76 + 0.18 * selection.value
      flicker(t + i)
    }
    ceiling(t)
    output.render(scene, camera)
  }
  render(performance.now())
  return () => {
    cancelAnimationFrame(tick)
    const materials = new Set<THREE.Material>()
    scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose()
        materials.add(object.material)
      }
    })
    for (const item of materials) item.dispose()
    for (const { label } of portals) label.material.uniforms.map.value.dispose()
    sheet.dispose()
    output.dispose()
    renderer.dispose()
  }
}
