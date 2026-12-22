import * as THREE from 'three'
import { vertex } from './shaders'

// The 3D picture and the browser UI have independent resolutions. Extend
// a 320 x 240 frame horizontally on widescreens and vertically on phones.
export function videoOutput(renderer: THREE.WebGLRenderer) {
  const buffer = new THREE.WebGLRenderTarget(320, 240, {
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
  })
  const size = { value: new THREE.Vector2(320, 240) }
  const screen = new THREE.Scene()
  const lens = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 2)
  const quad = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      uniforms: { picture: { value: buffer.texture }, size },
      vertexShader: vertex,
      depthTest: false,
      depthWrite: false,
      fragmentShader: /* glsl */ `
      uniform vec2 size;
      uniform sampler2D picture;
      varying vec2 vUv;

      // Read one low-resolution pixel and dither to five bits per channel.
      void main(){
        vec3 color=texture2D(picture,vUv).rgb;
        vec2 q=mod(floor(vUv*size),2.);
        float d=(q.x*2.+q.y*3.-4.*q.x*q.y+.5)*.25;
        gl_FragColor=vec4(floor(color*31.+d)/31.,1.);
      }`,
    }),
  )
  screen.add(quad)
  return {
    resize(width: number, height: number) {
      const density = Math.min(1, Math.max(240 / height, 224 / width))
      const w = Math.round(width * density),
        h = Math.round(height * density)
      buffer.setSize(w, h)
      size.value.set(w, h)
      const scale = Math.min(window.devicePixelRatio, 1080 / height, 1920 / width)
      renderer.setSize(Math.round(width * scale), Math.round(height * scale), false)
    },
    render(scene: THREE.Scene, camera: THREE.Camera) {
      renderer.setRenderTarget(buffer)
      renderer.render(scene, camera)
      renderer.setRenderTarget(null)
      renderer.render(screen, lens)
    },
    dispose() {
      buffer.dispose()
      quad.geometry.dispose()
      quad.material.dispose()
    },
  }
}
