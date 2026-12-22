import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Download,
  Maximize,
  Minimize,
  Mouse,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { angleDelta, frame, gateAngle, gates, nearestGate, wrap } from './world/layout'
import type { View } from './world/world'
import { Portfolio } from './Portfolio'
import { displayFont } from './lettering'
import { ScrollIcon, Wordmark } from './Artwork'
import { playCue, type Cue } from './sound'
import resume from './assets/CSResume.pdf'
import './App.css'

const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
const measure = () => frame(window.innerWidth, window.innerHeight)
const currentSection = () => gates.findIndex((gate) => location.hash === '#' + gate.id)

function World({ portals, ...props }: View & { portals: RefObject<HTMLElement | null> }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const view = useRef({ ...props })
  useEffect(() => {
    Object.assign(view.current, props)
  }, [props])
  useEffect(() => {
    const element = canvas.current!
    let disposed = false
    let dispose: (() => void) | undefined
    function showPoster() {
      element.hidden = true
    }
    function showScene() {
      element.hidden = false
    }
    element.addEventListener('webglcontextlost', showPoster)
    element.addEventListener('webglcontextrestored', showScene)
    if (element.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' })) {
      Promise.all([import('./world/world'), document.fonts.load('34px ' + displayFont)])
        .then(([{ createWorld }]) => {
          if (!disposed) {
            dispose = createWorld(
              element,
              view.current,
              Array.from(portals.current!.querySelectorAll('button')),
            )
            showScene()
          }
        })
        .catch((error) => console.warn('Using the still view of the warp room.', error))
    }
    return () => {
      disposed = true
      dispose?.()
      element.removeEventListener('webglcontextlost', showPoster)
      element.removeEventListener('webglcontextrestored', showScene)
    }
  }, [portals])
  return <canvas className="room" hidden ref={canvas} aria-hidden="true" />
}

function App() {
  const [size, setSize] = useState(measure)
  const [reduced, setReduced] = useState(motion.matches)
  const [panel, setPanel] = useState(currentSection)
  const [selected, setSelected] = useState(panel < 0 ? 1 : panel)
  const [fullscreen, setFullscreen] = useState(Boolean(document.fullscreenElement))
  const [sound, setSound] = useState(false)
  const audio = useRef<AudioContext | null>(null)
  const portals = useRef<HTMLElement>(null)
  const [look, setLook] = useState({ yaw: gateAngle(selected), pitch: 0, dragging: false })
  const drag = useRef<{ id: number; x: number; y: number; yaw: number; pitch: number } | null>(null)
  const moved = useRef(false)
  const { compact, focal } = size
  const open = panel >= 0

  function cue(name: Cue) {
    if (sound && audio.current) playCue(audio.current, name)
  }
  function toggleSound() {
    if (!sound) {
      audio.current ??= new AudioContext()
      void audio.current.resume()
      playCue(audio.current, 'enter')
    }
    setSound(!sound)
  }
  async function toggleFullscreen() {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  }
  function select(index: number) {
    if (index !== selected) {
      cue('move')
      setSelected(index)
    }
  }
  function turnTo(index: number) {
    select(index)
    setLook((previous) => ({
      yaw: previous.yaw + angleDelta(previous.yaw, gateAngle(index)),
      pitch: 0,
      dragging: false,
    }))
  }
  function move(direction: number) {
    turnTo(wrap(selected + direction))
  }
  function orient(yaw: number, pitch: number, dragging = false) {
    select(nearestGate(yaw))
    setLook({ yaw, pitch: Math.max(-0.36, Math.min(0.88, pitch)), dragging })
  }
  function begin(event: ReactPointerEvent<HTMLElement>) {
    moved.current = false
    if (!event.isPrimary || event.button !== 0 || open) return
    if ((event.target as Element).closest('.hud,.instructions')) return
    drag.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      yaw: look.yaw,
      pitch: look.pitch,
    }
  }
  function rotate(event: ReactPointerEvent<HTMLElement>) {
    const start = drag.current
    if (!start || event.pointerId !== start.id || open) return
    const dx = event.clientX - start.x,
      dy = event.clientY - start.y
    if (!moved.current && Math.hypot(dx, dy) < 6) return
    moved.current = true
    event.currentTarget.setPointerCapture(event.pointerId)
    orient(
      start.yaw - (dx * (compact ? 1.85 : 2.94)) / size.width,
      start.pitch + (dy * 0.9) / size.height,
      true,
    )
  }
  function release(event: ReactPointerEvent<HTMLElement>) {
    if (drag.current?.id !== event.pointerId) return
    drag.current = null
    if (moved.current) setLook((previous) => ({ ...previous, dragging: false }))
  }
  function enter(index: number) {
    cue('enter')
    setSelected(index)
    setLook((prev) => ({ yaw: prev.yaw + angleDelta(prev.yaw, gateAngle(index)), pitch: 0, dragging: false }))
    history.pushState({ fromRoom: true }, '', '#' + gates[index].id)
    setPanel(index)
  }
  function close() {
    cue('back')
    if (history.state?.fromRoom) history.back()
    else {
      history.replaceState(null, '', location.pathname + location.search)
      setPanel(-1)
    }
  }

  useEffect(() => {
    const resize = () => setSize(measure())
    const screenChange = () => setFullscreen(Boolean(document.fullscreenElement))
    const motionChange = () => setReduced(motion.matches)
    const navigate = () => {
      const current = currentSection()
      if (current >= 0) {
        setSelected(current)
        setLook((prev) => ({
          yaw: prev.yaw + angleDelta(prev.yaw, gateAngle(current)),
          pitch: 0,
          dragging: false,
        }))
      }
      setPanel(current)
    }
    window.addEventListener('resize', resize)
    window.addEventListener('hashchange', navigate)
    document.addEventListener('fullscreenchange', screenChange)
    motion.addEventListener('change', motionChange)
    return () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('hashchange', navigate)
      document.removeEventListener('fullscreenchange', screenChange)
      motion.removeEventListener('change', motionChange)
      void audio.current?.close()
    }
  }, [])

  useEffect(() => {
    function key(event: KeyboardEvent) {
      if (open || event.altKey || event.ctrlKey || event.metaKey) return
      const key = event.key.toLowerCase()
      if (key === 'arrowleft' || key === 'arrowright') {
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
        event.preventDefault()
        move(key === 'arrowleft' ? -1 : 1)
      } else if (key === 'arrowup' || key === 'arrowdown' || key === 'w' || key === 's') {
        event.preventDefault()
        orient(look.yaw, look.pitch + (key === 'arrowup' || key === 'w' ? 1 : -1) * 0.065)
      } else if (key === 'a' || key === 'd') {
        orient(look.yaw + (key === 'a' ? -1 : 1) * 0.13, look.pitch)
      } else if (key === 'home') {
        event.preventDefault()
        turnTo(1)
      } else if (
        key === 'enter' &&
        (event.target === document.body || portals.current?.contains(document.activeElement))
      ) {
        event.preventDefault()
        enter(selected)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })

  const poster = new URL(`${import.meta.env.BASE_URL}room-${selected}.webp`, document.baseURI)
  const styles = {
    '--scale': focal / 865,
    '--poster-width': `${focal * 2.5}px`,
    '--poster': `url("${poster.href}")`,
  } as CSSProperties
  return (
    <main
      className={`game ${Math.abs(look.pitch) > 0.09 ? 'looking' : ''} ${compact ? 'compact' : ''} ${open ? 'entered' : ''} ${look.dragging ? 'dragging' : ''}`}
      style={styles}
      onPointerDown={begin}
      onPointerMove={rotate}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={(event) => {
        if (event.target === event.currentTarget) release(event)
      }}
      onClickCapture={(e) => {
        if (moved.current && e.detail > 0) {
          e.stopPropagation()
          e.preventDefault()
          moved.current = false
        }
      }}
    >
      <World selected={selected} frame={size} open={open} reduced={reduced} look={look} portals={portals} />
      <div className="vignette" />
      <div className="interface">
        <header className="hud">
          <a
            className="resume"
            href={resume}
            download="Mason_Mitchell_Resume.pdf"
            aria-label="Download résumé"
          >
            <ScrollIcon />
            Resume <Download size={19} strokeWidth={3} />
          </a>
          <div>
            {window.AudioContext && (
              <button
                type="button"
                className="hud-control"
                onClick={toggleSound}
                aria-label={sound ? 'Mute sound' : 'Enable sound'}
                title={sound ? 'Mute sound' : 'Enable sound'}
                aria-pressed={sound}
              >
                {sound ? <Volume2 /> : <VolumeX />}
              </button>
            )}
            {document.fullscreenEnabled && (
              <button
                type="button"
                className="hud-control"
                onClick={toggleFullscreen}
                aria-label={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                title={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
              >
                {fullscreen ? <Minimize /> : <Maximize />}
              </button>
            )}
          </div>
        </header>
        <Wordmark />
        <nav ref={portals} className="portals" aria-label="Portfolio sections">
          {gates.map((gate, i) => (
            <button
              type="button"
              key={gate.id}
              data-offset={wrap(i - selected)}
              className={`portal ${i === selected ? 'selected' : ''}`}
              aria-label={gate.name}
              aria-haspopup="dialog"
              aria-current={i === selected}
              onFocus={(event) => {
                if (event.target.matches(':focus-visible') && !drag.current) turnTo(i)
              }}
              onPointerUp={(event) => {
                if (event.pointerType !== 'touch' || moved.current || drag.current?.id !== event.pointerId)
                  return
                // Some browsers suppress the compatibility click after a swipe.
                // Handle a stationary tap here and swallow any subsequent click.
                drag.current = null
                moved.current = true
                enter(i)
              }}
              onClick={() => enter(i)}
            >
              <span className="sr-only">{gate.name}</span>
            </button>
          ))}
        </nav>
        <div className="instructions">
          <span className="drag-hint">
            <Mouse />
            Drag to look
          </span>
          <i />
          <button type="button" aria-label="Previous portal" onClick={() => move(-1)}>
            {compact ? <ChevronLeft /> : <ArrowLeft />}
          </button>
          <button type="button" aria-label="Next portal" onClick={() => move(1)}>
            {compact ? <ChevronRight /> : <ArrowRight />}
          </button>
          <span className="turn-hint">Turn</span>
          <i />
          <button type="button" className="go" aria-live="polite" onClick={() => enter(selected)}>
            <kbd>Enter</kbd> {gates[selected].name}
          </button>
        </div>
      </div>
      {open && <Portfolio index={panel} close={close} />}
    </main>
  )
}
export default App
