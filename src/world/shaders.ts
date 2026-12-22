import { gateAngle, gates, polar } from './layout'
import { pierAngle } from './temple'
import * as THREE from 'three'

export const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }`

// Three-point filtering in tile space. Wrap each tap before looking it
// up in the sheet so a repeating masonry texture never samples its neighbor.
const filter = /* glsl */ `
  uniform sampler2D sheet;
  vec3 texel(vec2 p, float layer) {
    vec2 coord=mod(p,32.)+vec2(.5,32.*layer+.5);
    return texture2D(sheet,coord/vec2(textureSize(sheet,0))).rgb;
  }
  vec3 sampleTile(vec3 tile) {
    if(tile.z < 0.) return vec3(1.);
    vec2 p=tile.xy*32.-.5;
    vec2 d=fract(p);
    d-=step(1.,d.x+d.y);
    vec2 base=floor(p-d+.5);
    vec2 dir=sign(d);
    float layer=floor(tile.z+.5);
    vec3 a=texel(base,layer);
    vec3 b=texel(base+vec2(dir.x,0.),layer);
    vec3 c=texel(base+vec2(0.,dir.y),layer);
    return a+(b-a)*abs(d.x)+(c-a)*abs(d.y);
  }`

// Paint the static room once in display space. Only the vertices receive
// color, so a patch of torchlight follows the triangles in the masonry.
export function bakeRoomLighting(scene: THREE.Scene, material: THREE.Material) {
  const torch = new THREE.Vector3(1.26, 0.51, 0.074)
  const sources = gates.flatMap(({ color }, i) => [
    {
      at: new THREE.Vector3(...polar(gateAngle(i), 6.62, 1.87)),
      reach: 3.25,
      tint: new THREE.Vector3()
        .setFromColor(new THREE.Color(color).convertLinearToSRGB())
        .multiplyScalar(0.81),
    },
    { at: new THREE.Vector3(...polar(pierAngle(i), 5.85, 2.03)), reach: 2.3, tint: torch },
  ])
  const p = new THREE.Vector3(),
    light = new THREE.Vector3()
  const sunlight = new THREE.Vector3(0.59, 0.306, 0.078)
  const moonlight = new THREE.Vector3(0.076, 0.12, 0.28)
  const { smoothstep } = THREE.MathUtils
  scene.updateMatrixWorld()
  scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh) || object.material !== material) return
    const { position, normal, color } = object.geometry.attributes
    for (let i = 0; i < position.count; i++) {
      p.fromBufferAttribute(position, i).applyMatrix4(object.matrixWorld)
      // Both windings occur in the double-sided stonework. Only the tilt
      // matters for the painted contrast between treads and risers.
      const tilt = Math.abs(normal.getY(i))
      const trim = smoothstep(p.y, 3.85, 4.75)
      light.set(
        0.212 + 0.046 * tilt + 0.142 * trim,
        0.254 + 0.052 * tilt + 0.178 * trim,
        0.384 + 0.065 * tilt + 0.245 * trim,
      )
      light.multiplyScalar(1 - 0.56 * smoothstep(p.y, 5.15, 8.7))
      const center = 1 - smoothstep(Math.hypot(p.x, p.z), 0.35, 3.42)
      light.addScaledVector(p.y < 1 ? sunlight : moonlight, center)
      for (const { at, reach, tint } of sources) {
        const strength = Math.max(0, 1 - p.distanceToSquared(at) / (reach * reach)) ** 2
        light.addScaledVector(tint, strength)
      }
      color.setXYZ(i, color.getX(i) * light.x, color.getY(i) * light.y, color.getZ(i) * light.z)
    }
  })
}

export function scenery(sheet: THREE.Texture, character = false) {
  return new THREE.ShaderMaterial({
    uniforms: { sheet: { value: sheet } },
    side: THREE.DoubleSide,
    defines: character ? { PLAYER: true } : {},
    vertexShader: /* glsl */ `
      attribute vec3 color,tile;
      #ifdef PLAYER
        attribute vec3 facet;
      #endif
      varying vec3 shade;
      varying vec3 uvTile;
      void main() {
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        uvTile=tile;
        #ifdef PLAYER
          vec3 n=normalize(normalMatrix*normal);
          vec3 eye=-(modelViewMatrix*vec4(position,1.)).xyz;
          n*=sign(dot(normalMatrix*facet,eye));
          float light=dot(n,normalize(vec3(-.55,.69,.46)));
          shade=color*(vec3(.64,.60,.7)+.42*light);
          shade+=vec3(.074,.076,.17)*max(0.,n.y);
        #else
          shade=color;
        #endif
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 shade;
      varying vec3 uvTile;
      ${filter}
      void main() {
        gl_FragColor=vec4(shade*sampleTile(uvTile),1.);
      }`,
  })
}
