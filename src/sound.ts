export type Cue = 'move' | 'enter' | 'back'

export function playCue(context: AudioContext, cue: Cue) {
  const notes = { move: [494, 659], enter: [392, 494, 587, 784, 988], back: [587, 392] }
  const now = context.currentTime
  notes[cue].forEach((frequency, i) => {
    const start = now + i * (cue === 'move' ? 0.046 : 0.078)
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = 'triangle'
    oscillator.frequency.value = frequency
    gain.gain.setValueAtTime(0.001, start)
    gain.gain.exponentialRampToValueAtTime(0.14, start + 0.009)
    gain.gain.exponentialRampToValueAtTime(0.001, start + (cue === 'enter' ? 0.54 : 0.2))
    oscillator.connect(gain).connect(context.destination)
    oscillator.start(start)
    oscillator.stop(start + 0.56)
  })
}
