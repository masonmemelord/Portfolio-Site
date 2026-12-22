export const gates = [
  { name: 'About Me', id: 'profile', color: 0x19f4ce },
  { name: 'Projects', id: 'work', color: 0xb177ff },
  { name: 'Contact', id: 'contact', color: 0xffa32b },
  { name: 'Skills', id: 'skills', color: 0x52aeff },
  { name: 'Experience', id: 'experience', color: 0xff508d },
  { name: 'Resume', id: 'cv', color: 0xadf35e },
] as const

export const step = (2 * Math.PI) / gates.length
export const gateAngle = (index: number) => (index - 1) * step
export const wrap = (index: number) => ((index % gates.length) + gates.length) % gates.length
export const nearestGate = (yaw: number) => wrap(Math.round(yaw / step) + 1)
export const angleDelta = (from: number, to: number) => Math.atan2(Math.sin(to - from), Math.cos(to - from))

export const radius = 7
export function polar(angle: number, distance: number, height: number): [number, number, number] {
  return [Math.sin(angle) * distance, height, -Math.cos(angle) * distance]
}

export function frame(width: number, height: number) {
  const compact = width / height < 1.1
  const focal = Math.min(height * 0.91, width * (compact ? 1.68 : 0.535))
  return { width, height, compact, focal }
}

export type Frame = ReturnType<typeof frame>
