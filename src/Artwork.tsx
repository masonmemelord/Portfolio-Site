import { useEffect, useRef } from 'react'
import { displayFont, paintLetters } from './lettering'

export function Wordmark() {
  const title = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    document.fonts.load('35px ' + displayFont).then(() => {
      if (title.current) paintLetters(title.current, 'Mason Mitchell', true)
    })
  }, [])
  return (
    <div className="identity">
      <h1>
        <span className="sr-only">Mason Mitchell</span>
        <canvas width={330} height={46} ref={title} className="wordmark" aria-hidden="true" />
      </h1>
      <p>
        <i />
        Computer Science @ Tulane
        <i />
      </p>
    </div>
  )
}

export function ScrollIcon() {
  return (
    <svg className="scroll" viewBox="0 0 60 60" aria-hidden="true">
      <g transform="rotate(13,30,30)" strokeLinejoin="round">
        <path
          d="M16 6H49Q58 6 56 19H47L42 45Q40 55 34 55H8Q1 54 3 39H10L11 14Z"
          fill="#ab5618"
          stroke="#2c1413"
          strokeWidth="6"
        />
        <path d="M14 6H49Q57 6 56 17H16Z" fill="#ffbe47" />
        <path d="M7 51Q11 48 11 36L13 13Q14 6 20 6H50Q45 8 45 18L42 45Q41 53 35 53Z" fill="#fff2b6" />
        <path d="M7 51 16 43 42 35Q43 53 35 53Z" fill="#ffc548" />
        <path d="M3 39H31Q29 52 37 53H10Q3 53 3 39Z" fill="#ed9635" stroke="#71330b" strokeWidth="2.5" />
        <path d="M4 41H30" stroke="#ffe586" strokeWidth="4" />
        <path d="M21 16H38M20 23H37M19 30H31" stroke="#a75a29" strokeWidth="3" />
        <path d="M33 31H41V49L37 45 32 49Z" fill="#b0260a" />
        <circle cx="37" cy="33" r="6" fill="#ff481b" stroke="#ab250c" strokeWidth="2" />
      </g>
    </svg>
  )
}
