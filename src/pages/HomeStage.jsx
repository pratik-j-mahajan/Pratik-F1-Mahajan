import { Fragment, Suspense, lazy, useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import { useRaceStart, warmMap } from './Home.jsx'
import '../styles/home-stage.css'
import '../styles/home-select.css'
import '../styles/home-lux.css'
import '../styles/home-type.css'
import '../styles/home-ref.css'
import '../styles/home-main.css'
import '../styles/home-pad.css'
import '../styles/home-info.css'
import '../styles/home-bgfx.css'

// 3D background trials (?home=r3&bg=1 … 5): three.js loads only when one is asked for
const BgFX = lazy(() => import('../components/home/BgFX.jsx'))
const BgFX2 = lazy(() => import('../components/home/BgFX2.jsx'))
const BgLib = lazy(() => import('../components/home/rb/BgLib.jsx'))
const C3 = lazy(() => import('../components/home/rb/C3.jsx'))
const PhotoFX = lazy(() => import('../components/home/BgFX.jsx').then((m) => ({ default: m.PhotoFX })))

// Trial homes on one red stage, the driver photo in the centre (the main home is untouched):
//   ?home=select  — game: driver select. Slanted panel, helmet on / off look switch, tools as loadout
//   ?home=studio  — team launch: the pointer is the studio key light, his shadow moves on the wall
//   ?home=cutscene — game intro: letterbox opens, title card, then the line plays as subtitles

const WHAT = 'I find where people get stuck in everyday apps, then design the simple fix.'
const LINKEDIN = 'https://www.linkedin.com/in/pratik-j-mahajan/'
const INSTAGRAM = 'https://www.instagram.com/productwalaah/'
const TOOLS = [
  ['figma.svg', 'Figma'],
  ['claude.svg', 'Claude'],
  ['chatgpt.svg', 'ChatGPT'],
  ['canva.svg', 'Canva'],
  ['perplexity.svg', 'Perplexity'],
  ['google-flow.png', 'Google Flow'],
]

function useIST() {
  const fmt = () =>
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date())
  const [t, setT] = useState(fmt)
  useEffect(() => {
    const id = setInterval(() => setT(fmt()), 10000)
    return () => clearInterval(id)
  }, [])
  return t
}

// Enter starts the race, as on the main home
function useEnterStart(race) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Enter' || e.target.closest?.('a, button, input, textarea')) return
      e.preventDefault()
      race.start()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [race])
  useEffect(() => {
    const t = setTimeout(() => warmMap('low'), 1800)
    return () => clearTimeout(t)
  }, [])
}

// pointer position over the stage, -0.5 … 0.5 on each axis, smoothed
function usePointer() {
  const reduce = useReducedMotion()
  const nx = useSpring(0, { stiffness: 70, damping: 20, mass: 0.6 })
  const ny = useSpring(0, { stiffness: 70, damping: 20, mass: 0.6 })
  const onMouseMove = (e) => {
    if (reduce) return
    const r = e.currentTarget.getBoundingClientRect()
    nx.set((e.clientX - r.left) / r.width - 0.5)
    ny.set((e.clientY - r.top) / r.height - 0.5)
  }
  const onMouseLeave = () => {
    nx.set(0)
    ny.set(0)
  }
  return { nx, ny, onMouseMove, onMouseLeave }
}

// START: a dark slanted game plate. Hover: the five lights come on one by one and the arrow leans in.
// Click / Enter: the real start (five lights, lights out, go). The plate leans toward the pointer.
export function GameStart({ race, hint = true }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const x = useSpring(0, { stiffness: 260, damping: 20, mass: 0.5 })
  const y = useSpring(0, { stiffness: 260, damping: 20, mass: 0.5 })
  const onMove = (e) => {
    if (reduce || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    x.set((e.clientX - (r.left + r.width / 2)) * 0.1)
    y.set((e.clientY - (r.top + r.height / 2)) * 0.16)
  }
  const reset = () => {
    x.set(0)
    y.set(0)
  }
  return (
    <div className="gs-wrap">
      <motion.div ref={ref} className="gs-mag" style={{ x, y }} onMouseMove={onMove} onMouseLeave={reset}>
        <button
          type="button"
          className={`gs${race.running ? ' is-running' : ''}`}
          onMouseEnter={() => warmMap('high')}
          onFocus={() => warmMap('high')}
          onClick={race.start}
          aria-label="Start: lights out, enter the circuit"
        >
          <span className="gs-in">
            <span className="gs-text">
              <small>Lights out</small>
              <b>Start</b>
            </span>
            <span className="gs-lights" aria-hidden="true">
              {[1, 2, 3, 4, 5].map((i) => (
                <i key={i} className={race.lit >= i ? 'on' : undefined} style={{ '--i': i }} />
              ))}
            </span>
            <span className="gs-key" aria-hidden="true">
              ⏎
            </span>
          </span>
        </button>
      </motion.div>
      {hint && (
        <p className="gs-hint">
          <span className="gs-hint-desk">
            or press <kbd>Enter</kbd> ·{' '}
          </span>
          enter the circuit
        </p>
      )}
    </div>
  )
}

function Social({ className = '' }) {
  return (
    <nav className={`st-social ${className}`} aria-label="Elsewhere">
      <a href={LINKEDIN} target="_blank" rel="noreferrer">
        LinkedIn <span aria-hidden="true">↗</span>
      </a>
      <a href={INSTAGRAM} target="_blank" rel="noreferrer">
        Instagram <span aria-hidden="true">↗</span>
      </a>
    </nav>
  )
}

// the cut-out, with a little red light wrapped onto its edges so it sits in the room
function Driver({ className = '', style, children }) {
  return (
    <motion.div className={`st-driver ${className}`} style={style}>
      <img
        className="st-me"
        src="/images/driver.webp"
        alt="Pratik Mahajan in his race suit"
        width="1122"
        height="1402"
        fetchPriority="high"
      />
      <span className="st-wrap" aria-hidden="true" />
      {children}
    </motion.div>
  )
}

/* ------------------------------------------------------------------ SELECT (game) */

function Select({ race }) {
  const reduce = useReducedMotion()
  const ist = useIST()
  const p = usePointer()
  const [look, setLook] = useState(0) // 0 helmet on, 1 helmet off
  const slabX = useTransform(p.nx, (v) => v * -26)
  const drvX = useTransform(p.nx, (v) => v * -10)

  // he arrives with the helmet on and takes it off as the screen settles
  useEffect(() => {
    const t = setTimeout(() => setLook(1), reduce ? 0 : 1900)
    return () => clearTimeout(t)
  }, [reduce])
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') setLook((l) => 1 - l)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <section className="st st--select" onMouseMove={p.onMouseMove} onMouseLeave={p.onMouseLeave}>
      <div className="st-bg" aria-hidden="true" />
      <motion.div className="sel-slab" aria-hidden="true" style={{ x: slabX }}>
        <span className="sel-slab-num">06</span>
      </motion.div>
      <Driver className={`sel-driver look-${look}`} style={{ x: drvX }}>
        <img className="sel-helmet" src="/images/home-helmet-on.webp" alt="" aria-hidden="true" />
      </Driver>
      <div className="st-grain" aria-hidden="true" />
      <div className="st-dim" aria-hidden="true" />

      <header className="sel-head">
        <p className="sel-title">
          <b>Select driver</b>
          <span>Season 2026</span>
        </p>
        <Social className="sel-social" />
      </header>

      {/* the name, bottom left */}
      <div className="sel-namebox">
        <p className="st-lbl">Driver · No. 06</p>
        <h1 className="st-name sel-name">
          <span>
            <b>Pratik</b>
          </span>{' '}
          <span>
            <b>Mahajan</b>
          </span>
        </h1>
      </div>

      {/* left of the photo: the role and what he does */}
      <div className="sel-info">
        <p className="st-lbl">Role</p>
        <p className="sel-role">Product designer</p>
        <p className="st-what">{WHAT}</p>
        <p className="sel-base">
          <img src="/images/flag-india-round.svg" alt="" width="16" height="16" />
          Pune, India <span className="st-mono">· {ist} IST</span>
        </p>
      </div>

      {/* right of the photo: status, loadout, specialties */}
      <aside className="sel-kit" aria-label="Driver details">
        <p className="st-lbl">Status</p>
        <p className="sel-status">
          <i className="st-live" aria-hidden="true" /> Open to product design roles
        </p>
        <p className="st-lbl">Loadout</p>
        <ul className="sel-tools">
          {TOOLS.map(([file, name], i) => (
            <li key={name} style={{ '--i': i }}>
              <img
                src={`/images/tools/${file}`}
                alt=""
                className={name === 'ChatGPT' || name === 'Google Flow' ? 'inv' : undefined}
              />
              <span>{name}</span>
            </li>
          ))}
        </ul>
        <p className="st-lbl">Specialties</p>
        <p className="sel-spec">Product · UX · UI · Visual</p>
      </aside>

      <div className="sel-switch" role="group" aria-label="Driver look">
        <button type="button" className="sel-arrow" onClick={() => setLook((l) => 1 - l)} aria-label="Previous look">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <p className="sel-look" aria-live="polite">
          <small>Look {look + 1}/2</small>
          {look ? 'Helmet off' : 'Helmet on'}
        </p>
        <button type="button" className="sel-arrow" onClick={() => setLook((l) => 1 - l)} aria-label="Next look">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <div className="st-go">
        <GameStart race={race} />
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ SELECT v3 (game UI system) */

// one panel style for everything: dark glass, fine border, a cut corner, a white corner tick
function Panel({ className = '', label, children, ...rest }) {
  return (
    <div className={`sp-panel ${className}`} {...rest}>
      {label && <p className="sp-h">{label}</p>}
      {children}
    </div>
  )
}

function SelectPro({ race }) {
  const reduce = useReducedMotion()
  const ist = useIST()
  const p = usePointer()
  const [look, setLook] = useState(0) // 0 helmet on, 1 helmet off
  const numX = useTransform(p.nx, (v) => v * -30)
  const numY = useTransform(p.ny, (v) => v * -16)
  const drvX = useTransform(p.nx, (v) => v * -10)

  // he arrives with the helmet on and takes it off as the screen settles
  useEffect(() => {
    const t = setTimeout(() => setLook(1), reduce ? 0 : 2000)
    return () => clearTimeout(t)
  }, [reduce])
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') setLook((l) => 1 - l)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <section className="st sp" onMouseMove={p.onMouseMove} onMouseLeave={p.onMouseLeave}>
      <div className="st-bg" aria-hidden="true" />
      <div className="sp-texture" aria-hidden="true" />
      <motion.svg className="sp-num" viewBox="0 0 1000 640" aria-hidden="true" style={{ x: numX, y: numY }}>
        <text x="500" y="560" textAnchor="middle">
          06
        </text>
      </motion.svg>
      <Driver className={`sp-driver look-${look}`} style={{ x: drvX }}>
        <img className="sel-helmet" src="/images/home-helmet-on.webp" alt="" aria-hidden="true" />
      </Driver>
      <div className="sp-ground" aria-hidden="true" />
      <div className="st-grain" aria-hidden="true" />
      <div className="st-dim" aria-hidden="true" />

      <header className="sp-head">
        <p className="sp-crumb">
          <b>Select driver</b>
          <span>Season 2026</span>
        </p>
        <Social className="sp-social" />
      </header>

      {/* either side of the photo; one grid so both panels always share a height */}
      <div className="sp-sides">
        <Panel className="sp-left" label="Profile">
          <p className="sp-role">Product designer</p>
          <p className="sp-what">{WHAT}</p>
          <div className="sp-cells">
            <div>
              <small>Base</small>
              <span>
                <img src="/images/flag-india-round.svg" alt="" width="14" height="14" /> Pune, India
              </span>
            </div>
            <div>
              <small>Local time</small>
              <span className="st-mono">{ist} IST</span>
            </div>
          </div>
          <p className="sp-h sp-h--gap">Currently</p>
          <p className="sp-now">UX breakdowns of everyday apps, on LinkedIn and Instagram</p>
        </Panel>

        {/* right of the photo: status, kit, specialties */}
        <Panel className="sp-right" label="Status" aria-label="Driver details">
          <p className="sp-status">
            <i className="st-live" aria-hidden="true" /> Open to product design roles
          </p>
          <p className="sp-h">Loadout</p>
          <ul className="sp-tools">
            {TOOLS.map(([file, name], i) => (
              <li key={name} style={{ '--i': i }}>
                <img src={`/images/tools/${file}`} alt="" />
                <span>{name}</span>
              </li>
            ))}
          </ul>
          <p className="sp-h">Specialties</p>
          <ul className="sp-tags">
            {['Product', 'UX', 'UI', 'Visual'].map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </Panel>
      </div>

      {/* bottom left: the driver nameplate */}
      <div className="sp-plate">
        <span className="sp-plate-num" aria-hidden="true">
          <b>06</b>
        </span>
        <div className="sp-plate-body">
          <p className="sp-plate-lbl">
            Driver <img src="/images/flag-india-round.svg" alt="" width="13" height="13" /> India
          </p>
          <h1 className="st-name sp-name">
            <span>
              <b>Pratik</b>
            </span>{' '}
            <span>
              <b>Mahajan</b>
            </span>
          </h1>
        </div>
      </div>

      <div className="sp-switch" role="group" aria-label="Driver look">
        <button type="button" className="sp-arrow" onClick={() => setLook((l) => 1 - l)} aria-label="Previous look">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <p className="sp-look" aria-live="polite">
          <small>Look {look + 1} / 2</small>
          {look ? 'Helmet off' : 'Helmet on'}
        </p>
        <button type="button" className="sp-arrow" onClick={() => setLook((l) => 1 - l)} aria-label="Next look">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <div className="st-go sp-go">
        <GameStart race={race} />
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ SELECT v4 (cinematic) */

function SelectLux({ race }) {
  const reduce = useReducedMotion()
  const ist = useIST()
  const p = usePointer()
  const [look, setLook] = useState(0) // 0 helmet on, 1 helmet off
  const numX = useTransform(p.nx, (v) => v * -34)
  const numY = useTransform(p.ny, (v) => v * -14)
  const drvX = useTransform(p.nx, (v) => v * -8)
  const spotX = useTransform(p.nx, (v) => v * 120)

  useEffect(() => {
    const t = setTimeout(() => setLook(1), reduce ? 0 : 2100)
    return () => clearTimeout(t)
  }, [reduce])
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') setLook((l) => 1 - l)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <section className="st lx" onMouseMove={p.onMouseMove} onMouseLeave={p.onMouseLeave}>
      <div className="lx-bg" aria-hidden="true" />
      <motion.div className="lx-spot" aria-hidden="true" style={{ x: spotX }} />
      <motion.p className="lx-num" aria-hidden="true" style={{ x: numX, y: numY }}>
        06
      </motion.p>
      <Driver className={`lx-driver look-${look}`} style={{ x: drvX }}>
        <img className="sel-helmet" src="/images/home-helmet-on.webp" alt="" aria-hidden="true" />
      </Driver>
      <div className="lx-fade" aria-hidden="true" />
      <div className="lx-vignette" aria-hidden="true" />
      <div className="st-grain" aria-hidden="true" />
      <div className="st-dim" aria-hidden="true" />
      <div className="lx-wake" aria-hidden="true" />

      <header className="lx-head">
        <p className="lx-lbl">
          Select driver <i aria-hidden="true" /> Season 2026
        </p>
        <Social className="lx-social" />
      </header>

      {/* left of the photo */}
      <div className="lx-side lx-left">
        <p className="lx-lbl">Role</p>
        <p className="lx-role">Product designer</p>
        <p className="lx-what">{WHAT}</p>
        <p className="lx-base">
          <img src="/images/flag-india-round.svg" alt="" width="14" height="14" /> Pune, India
          <span className="st-mono">{ist} IST</span>
        </p>
      </div>

      {/* right of the photo */}
      <div className="lx-side lx-right">
        <p className="lx-lbl">Status</p>
        <p className="lx-status">
          <i className="st-live" aria-hidden="true" /> Open to product design roles
        </p>
        <p className="lx-lbl">Tools</p>
        <ul className="lx-tools">
          {TOOLS.map(([file, name]) => (
            <li key={name} title={name}>
              <img src={`/images/tools/${file}`} alt={name} />
            </li>
          ))}
        </ul>
        <p className="lx-lbl">Specialties</p>
        <p className="lx-spec">Product · UX · UI · Visual</p>
      </div>

      {/* the name, F1 broadcast style: light first name, wide bold surname */}
      <div className="lx-name">
        <p className="lx-lbl lx-lbl--red">
          <b>06</b> Driver · India
        </p>
        <h1>
          <span className="lx-first">Pratik</span> <span className="lx-last">Mahajan</span>
        </h1>
      </div>

      <div className="lx-switch" role="group" aria-label="Driver look">
        <button type="button" onClick={() => setLook((l) => 1 - l)} aria-label="Previous look">
          ‹
        </button>
        <p aria-live="polite">{look ? 'Helmet off' : 'Helmet on'}</p>
        <button type="button" onClick={() => setLook((l) => 1 - l)} aria-label="Next look">
          ›
        </button>
      </div>

      <div className="st-go lx-go">
        <GameStart race={race} />
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ SELECT · 4 type + START designs */
// ?home=t1 Lights out (start gantry) · t2 Launch control (shift lights) · t3 Press start · t4 Pit exit

// shared hover/click behaviour for every START: warm the map, lean toward the pointer, run the start
function useStartPlate(race) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const x = useSpring(0, { stiffness: 260, damping: 20, mass: 0.5 })
  const y = useSpring(0, { stiffness: 260, damping: 20, mass: 0.5 })
  const wrap = {
    ref,
    style: { x, y },
    onMouseMove: (e) => {
      if (reduce || !ref.current) return
      const r = ref.current.getBoundingClientRect()
      x.set((e.clientX - (r.left + r.width / 2)) * 0.08)
      y.set((e.clientY - (r.top + r.height / 2)) * 0.12)
    },
    onMouseLeave: () => {
      x.set(0)
      y.set(0)
    },
  }
  const button = {
    type: 'button',
    onMouseEnter: () => warmMap('high'),
    onFocus: () => warmMap('high'),
    onClick: race.start,
    'aria-label': 'Start: lights out, enter the circuit',
  }
  return { wrap, button }
}

// 1 · the start gantry: five pods, two lights each. Hover lights them pod by pod; click runs the start.
function StartGantry({ race }) {
  const { wrap, button } = useStartPlate(race)
  return (
    <motion.div className="ty-mag" {...wrap}>
      <button {...button} className={`g1${race.running ? ' is-running' : ''}`}>
        <span className="g1-rig" aria-hidden="true">
          {[1, 2, 3, 4, 5].map((i) => (
            <span key={i} className={`g1-pod${race.lit >= i ? ' on' : ''}`} style={{ '--i': i }}>
              <i />
              <i />
            </span>
          ))}
        </span>
        <span className="g1-foot">
          <b>Start</b>
          <small>
            Lights out <kbd>⏎</kbd>
          </small>
        </span>
      </button>
    </motion.div>
  )
}

// 2 · the steering-wheel display: shift lights rev across on hover, gear N → 1
function StartWheel({ race }) {
  const { wrap, button } = useStartPlate(race)
  const leds = Array.from({ length: 15 }, (_, i) => i)
  const lit = race.running ? race.lit * 3 : 0
  return (
    <motion.div className="ty-mag" {...wrap}>
      <button {...button} className={`g2${race.running ? ' is-running' : ''}`}>
        <span className="g2-leds" aria-hidden="true">
          {leds.map((i) => (
            <i
              key={i}
              className={`${i < 5 ? 'g' : i < 10 ? 'r' : 'b'}${lit > i ? ' on' : ''}`}
              style={{ '--i': i }}
            />
          ))}
        </span>
        <span className="g2-row">
          <span className="g2-gear" aria-hidden="true">
            <small>Gear</small>
            <b>
              <span className="n">N</span>
              <span className="one">1</span>
            </b>
          </span>
          <span className="g2-word">
            <small>Launch</small>
            <b>Start</b>
          </span>
          <kbd aria-hidden="true">⏎</kbd>
        </span>
      </button>
    </motion.div>
  )
}

// 3 · the title screen prompt: PRESS START pulses; hover locks it in between closing brackets
function StartPress({ race }) {
  const { wrap, button } = useStartPlate(race)
  return (
    <motion.div className="ty-mag" {...wrap}>
      <button {...button} className={`g3${race.running ? ' is-running' : ''}`}>
        <i className="g3-br g3-br--a" aria-hidden="true" />
        <i className="g3-br g3-br--b" aria-hidden="true" />
        <span className="g3-key" aria-hidden="true">
          <kbd>Enter</kbd>
        </span>
        <span className="g3-word">
          Press <b>Start</b>
        </span>
        <span className="g3-dots" aria-hidden="true">
          {[1, 2, 3, 4, 5].map((i) => (
            <i key={i} className={race.lit >= i ? 'on' : undefined} />
          ))}
        </span>
      </button>
    </motion.div>
  )
}

// 4 · the pit exit light: red while you wait, green when you point at it — then you're released
function StartPit({ race }) {
  const { wrap, button } = useStartPlate(race)
  return (
    <motion.div className="ty-mag" {...wrap}>
      <button {...button} className={`g4${race.running ? ' is-running' : ''}`}>
        <span className="g4-light" aria-hidden="true">
          <i className="red" />
          <i className="green" />
        </span>
        <span className="g4-word">
          <small>
            Pit exit <span className="closed">· closed</span>
            <span className="open">· open</span>
          </small>
          <b>Start</b>
        </span>
        <kbd aria-hidden="true">⏎</kbd>
      </button>
    </motion.div>
  )
}

const START_BY_TYPE = { 1: StartGantry, 2: StartWheel, 3: StartPress, 4: StartPit }

function SelectType({ race, n }) {
  const reduce = useReducedMotion()
  const ist = useIST()
  const p = usePointer()
  const [look, setLook] = useState(0)
  const numX = useTransform(p.nx, (v) => v * -34)
  const numY = useTransform(p.ny, (v) => v * -14)
  const drvX = useTransform(p.nx, (v) => v * -8)
  const spotX = useTransform(p.nx, (v) => v * 120)
  const Start = START_BY_TYPE[n] || StartGantry

  useEffect(() => {
    const t = setTimeout(() => setLook(1), reduce ? 0 : 2100)
    return () => clearTimeout(t)
  }, [reduce])
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') setLook((l) => 1 - l)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <section className={`st lx ty ty--${n}`} onMouseMove={p.onMouseMove} onMouseLeave={p.onMouseLeave}>
      <div className="lx-bg" aria-hidden="true" />
      <motion.div className="lx-spot" aria-hidden="true" style={{ x: spotX }} />
      <motion.p className="lx-num" aria-hidden="true" style={{ x: numX, y: numY }}>
        06
      </motion.p>
      <Driver className={`lx-driver look-${look}`} style={{ x: drvX }}>
        <img className="sel-helmet" src="/images/home-helmet-on.webp" alt="" aria-hidden="true" />
      </Driver>
      <div className="lx-fade" aria-hidden="true" />
      <div className="lx-vignette" aria-hidden="true" />
      <div className="st-grain" aria-hidden="true" />
      <div className="st-dim" aria-hidden="true" />
      <div className="lx-wake" aria-hidden="true" />

      <header className="lx-head ty-head">
        <p className="ty-lbl">
          Select driver <i aria-hidden="true" /> Season 2026
        </p>
        <Social className="lx-social" />
      </header>

      {/* left of the photo: what he does */}
      <div className="ty-side ty-left">
        <p className="ty-lbl">What I do</p>
        <p className="ty-what">{WHAT}</p>
        <p className="ty-role">
          <span>Product designer</span>
          <span className="ty-sep" aria-hidden="true" />
          <span>Product · UX · UI · Visual</span>
        </p>
      </div>

      {/* right of the photo: status, base, tools */}
      <div className="ty-side ty-right">
        <p className="ty-lbl">Status</p>
        <p className="ty-status">
          <i className="st-live" aria-hidden="true" /> Open to product design roles
        </p>
        <p className="ty-lbl">Base</p>
        <p className="ty-base">
          <img src="/images/flag-india-round.svg" alt="" width="14" height="14" /> Pune, India
          <span className="st-mono">{ist} IST</span>
        </p>
        <p className="ty-lbl">Tools</p>
        <ul className="lx-tools ty-tools">
          {TOOLS.map(([file, name]) => (
            <li key={name} title={name}>
              <img src={`/images/tools/${file}`} alt={name} />
            </li>
          ))}
        </ul>
      </div>

      {/* the name */}
      <div className="ty-name">
        <p className="ty-tag">
          <b>06</b> Driver
        </p>
        <h1>
          <span className="ty-first">Pratik</span> <span className="ty-last">Mahajan</span>
        </h1>
      </div>

      <div className="lx-switch ty-switch" role="group" aria-label="Driver look">
        <button type="button" onClick={() => setLook((l) => 1 - l)} aria-label="Previous look">
          ‹
        </button>
        <p aria-live="polite">{look ? 'Helmet off' : 'Helmet on'}</p>
        <button type="button" onClick={() => setLook((l) => 1 - l)} aria-label="Next look">
          ›
        </button>
      </div>

      <div className="ty-go">
        <Start race={race} />
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ SELECT · 4 reference-led directions */
// ?home=r1 Visor (landonorris.com) · r2 Behind the name (Pinterest driver posters, charlesleclerc.com)
// ?home=r3 Game menu (EA F1 22 menus) · r4 Vertical name (Pinterest driver posters)

// r1 · hold to launch: hold the button like the clutch at a race start; the revs fill, five lights come on,
// let go early and it resets. Enter (or a keyboard click) starts at once.
function StartHold({ race }) {
  const reduce = useReducedMotion()
  const [hold, setHold] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  const down = (e) => {
    if (race.running || (e.button !== undefined && e.button !== 0)) return
    warmMap('high')
    setHold(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      setHold(false)
      race.start()
    }, reduce ? 0 : 1000)
  }
  const up = () => {
    clearTimeout(timer.current)
    setHold(false)
  }
  return (
    <button
      type="button"
      className={`hb${hold ? ' is-hold' : ''}${race.running ? ' is-running' : ''}`}
      onPointerDown={down}
      onPointerUp={up}
      onPointerLeave={up}
      onPointerCancel={up}
      onMouseEnter={() => warmMap('high')}
      onClick={(e) => {
        if (e.detail === 0) race.start()
      }}
      onContextMenu={(e) => e.preventDefault()}
      aria-label="Start: hold to launch, or press Enter"
    >
      <span className="hb-top" aria-hidden="true">
        <small>{hold ? 'Keep holding' : 'Hold to launch'}</small>
        <span className="hb-lights">
          {[1, 2, 3, 4, 5].map((i) => (
            <i key={i} className={race.lit >= i ? 'on' : undefined} style={{ '--i': i }} />
          ))}
        </span>
      </span>
      <b aria-hidden="true">Start</b>
      <span className="hb-rev" aria-hidden="true">
        <i />
      </span>
      <span className="hb-foot" aria-hidden="true">
        or press <kbd>Enter</kbd>
      </span>
    </button>
  )
}

// r3 · the selected tile of a game menu: dark until it's the selection, then white with the red bar
function StartTile({ race }) {
  const { wrap, button } = useStartPlate(race)
  return (
    <motion.div className="ty-mag" {...wrap}>
      <button {...button} className={`g5${race.running ? ' is-running' : ''}`}>
        <span className="g5-text">
          <small>Race weekend · Round 1</small>
          <b>Start race</b>
        </span>
        <span className="g5-lights" aria-hidden="true">
          {[1, 2, 3, 4, 5].map((i) => (
            <i key={i} className={race.lit >= i ? 'on' : undefined} style={{ '--i': i }} />
          ))}
        </span>
      </button>
    </motion.div>
  )
}

// START options for the main demo, in the pad style: ?home=r3&start=1 … 6
// 1 Pad · 2 Split · 3 Night · 4 Gantry · 5 Chamfer · 6 Outline. Size: the START RACE tile +10% wide, +3% tall.
function StartPadX({ race, v }) {
  // no magnetic pull: the button stays put under the cursor
  const { button } = useStartPlate(race)
  const lights = [1, 2, 3, 4, 5].map((i) => (
    <i key={i} className={race.lit >= i ? 'on' : undefined} style={{ '--i': i }} />
  ))
  return (
    <div className="ty-mag">
      <button {...button} className={`px px--${v}${race.running ? ' is-running' : ''}`}>
        <span className="px-fill" aria-hidden="true" />
        <span className="px-logo" aria-hidden="true">
          <img src="/images/f1-logo-red.svg" alt="" />
        </span>
        <span className="px-word">
          <b>Start</b>
        </span>
        {v === 4 && (
          <span className="px-dots" aria-hidden="true">
            {lights}
          </span>
        )}
        <span className="px-a" aria-hidden="true">
          A
        </span>
        {v !== 4 && (
          <span className="px-bars" aria-hidden="true">
            {lights}
          </span>
        )}
      </button>
    </div>
  )
}

/* Driver info options for the main demo (?home=r3&info=1 … 3) */
const FLAG = <img src="/images/flag-india-round.svg" alt="" width="14" height="14" />

function Clock({ ist }) {
  const [h, m] = String(ist).split(':')
  return (
    <span className="di-clock">
      <b>{h}</b>
      <i className="di-colon" aria-hidden="true">:</i>
      <b>{m}</b>
    </span>
  )
}

function ToolNames() {
  return (
    <ul className="di-tools">
      {TOOLS.map(([file, name]) => (
        <li key={name}>
          <img src={`/images/tools/${file}`} alt="" />
          {name === 'Google Flow' ? 'Flow' : name}
        </li>
      ))}
    </ul>
  )
}

function DriverInfo({ v, ist }) {
  if (v === 2) {
    // timing tower: one white plate per fact, wiping in like the F1 TV leaderboard
    const rows = [
      ['Status', <><i className="st-live" aria-hidden="true" /> Open to roles</>],
      ['Role', 'Product designer'],
      ['Focus', 'Product · UX · UI · Visual'],
      ['Base', <>{FLAG} Pune, India</>],
      ['Time', <span className="st-mono">{ist} IST</span>],
      ['Tools', <Tools className="di-ink" />],
    ]
    return (
      <section className="di di--2" aria-label="Driver info">
        <p className="di-h" style={{ '--r': 0 }}>Driver info</p>
        <dl>
          {rows.map(([k, val], i) => (
            <div key={k} style={{ '--r': i + 1 }} className={k === 'Status' ? 'is-status' : undefined}>
              <dt>{k}</dt>
              <dd>{val}</dd>
            </div>
          ))}
        </dl>
      </section>
    )
  }
  if (v === 3) {
    // local clock: the live time in Pune leads, like the broadcast "local time" graphic
    return (
      <section className="di di--3" aria-label="Driver info">
        <p className="di-lbl" style={{ '--r': 0 }}>
          Local time · {FLAG} Pune, India
        </p>
        <p className="di-time" style={{ '--r': 1 }}>
          <Clock ist={ist} /> <small>IST</small>
        </p>
        <div className="di-who" style={{ '--r': 2 }}>
          <p className="di-status">
            <i className="st-live" aria-hidden="true" /> Open to roles
          </p>
          <p className="di-big">Product designer</p>
          <p className="di-sub">Product · UX · UI · Visual</p>
        </div>
        <div className="di-foot" style={{ '--r': 3 }}>
          <p className="di-lbl">Tools</p>
          <Tools className="di-icons" />
        </div>
      </section>
    )
  }
  // 1 · status first: availability, then the role, then where and when, then the tools by name
  return (
    <section className="di di--1" aria-label="Driver info">
      <header className="di-h" style={{ '--r': 0 }}>
        <p>Driver info</p>
        <p className="di-status">
          <i className="st-live" aria-hidden="true" /> Open to roles
        </p>
      </header>
      <div className="di-role" style={{ '--r': 1 }}>
        <p className="di-big">Product designer</p>
        <p className="di-sub">Product · UX · UI · Visual</p>
      </div>
      <dl className="di-pair" style={{ '--r': 2 }}>
        <div>
          <dt>Base</dt>
          <dd>
            {FLAG} Pune, India
          </dd>
        </div>
        <div>
          <dt>Local time</dt>
          <dd className="st-mono">{ist} IST</dd>
        </div>
      </dl>
      <div className="di-foot" style={{ '--r': 3 }}>
        <p className="di-lbl">Tools</p>
        <ToolNames />
      </div>
    </section>
  )
}

function Tools({ className = '' }) {
  return (
    <ul className={`lx-tools ${className}`}>
      {TOOLS.map(([file, name]) => (
        <li key={name} title={name}>
          <img src={`/images/tools/${file}`} alt={name} />
        </li>
      ))}
    </ul>
  )
}

function SelectRef({ race, n }) {
  const reduce = useReducedMotion()
  const ist = useIST()
  const p = usePointer()
  // the main demo (r3) opens with his face showing: no helmet coming off on load
  const [look, setLook] = useState(n === 3 ? 1 : 0)
  const [xray, setXray] = useState(false)
  const [fxReady, setFxReady] = useState(false)
  const numX = useTransform(p.nx, (v) => v * -30)
  const numY = useTransform(p.ny, (v) => v * -12)
  const drvX = useTransform(p.nx, (v) => v * -8)
  const bigX = useTransform(p.nx, (v) => v * 26)
  const spotX = useTransform(p.nx, (v) => v * 120)

  useEffect(() => {
    if (n === 3) return undefined
    const t = setTimeout(() => setLook(1), reduce ? 0 : 2100)
    return () => clearTimeout(t)
  }, [reduce, n])
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') setLook((l) => 1 - l)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [n])

  // r1: the helmet shows through a soft window wherever the pointer is
  const onMove = (e) => {
    p.onMouseMove(e)
    if (n !== 1) return
    const d = e.currentTarget.querySelector('.rf-driver')
    if (!d) return
    const r = d.getBoundingClientRect()
    d.style.setProperty('--mx', `${e.clientX - r.left}px`)
    d.style.setProperty('--my', `${e.clientY - r.top}px`)
    if (!xray && e.pointerType !== 'touch') setXray(true)
  }
  const onLeave = (e) => {
    p.onMouseLeave(e)
    setXray(false)
  }

  const qs = new URLSearchParams(window.location.search)
  const padV = Number(qs.get('start'))
  const infoV = Number(qs.get('info'))
  const info = n === 3 && infoV >= 1 && infoV <= 3
  const bgRaw = Number(qs.get('bg'))
  const bgV = n === 3 && bgRaw >= 1 && bgRaw <= 8 ? bgRaw : 0
  const photoFx = (bgV === 4 || bgV === 5) && !reduce
  const rbRaw = Number(qs.get('rb'))
  const rbV = n === 3 && rbRaw >= 1 && rbRaw <= 10 ? rbRaw : 0
  const c3Raw = Number(qs.get('c3'))
  const c3V = n === 3 && c3Raw >= 1 && c3Raw <= 4 ? c3Raw : 0
  const Start = n === 1 ? StartHold : n === 2 ? StartGantry : n === 3 ? StartTile : StartWheel
  // the main demo uses the Pad START; &start=2 … 6 still shows the other options
  const pad = n === 3
  const padPick = padV >= 1 && padV <= 6 ? padV : 1

  return (
    <section
      className={`st lx ty rf rf--${n}${bgV ? ` has-fx fx--${bgV}` : ''}${rbV ? ` has-rb rb--${rbV}` : ''}`}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <div className="lx-bg" aria-hidden="true" />
      <motion.div className="lx-spot" aria-hidden="true" style={{ x: spotX }} />
      {bgV >= 1 && bgV <= 3 && (
        <Suspense fallback={null}>
          <BgFX v={bgV} race={race} />
        </Suspense>
      )}
      {bgV >= 6 && (
        <Suspense fallback={null}>
          <BgFX2 v={bgV} race={race} />
        </Suspense>
      )}
      {rbV > 0 && (
        <Suspense fallback={null}>
          <BgLib v={rbV} race={race} />
        </Suspense>
      )}
      {c3V > 0 && (
        <Suspense fallback={null}>
          <C3 v={c3V} />
        </Suspense>
      )}
      {n !== 2 && n !== 4 && bgV !== 2 && bgV !== 3 && bgV < 6 && (
        <motion.p className="lx-num" aria-hidden="true" style={{ x: numX, y: numY }}>
          06
        </motion.p>
      )}
      {n === 2 && (
        <motion.p className="rf-big" aria-hidden="true" style={{ x: bigX }}>
          Mahajan
        </motion.p>
      )}
      <Driver
        className={`rf-driver lx-driver look-${look}${xray ? ' is-xray' : ''}${photoFx && fxReady ? ' fx-on' : ''}`}
        style={{ x: drvX }}
      >
        {photoFx && (
          <Suspense fallback={null}>
            <PhotoFX v={bgV} race={race} onReady={() => setFxReady(true)} />
          </Suspense>
        )}
        <img className="sel-helmet rf-visor" src="/images/home-helmet-on.webp" alt="" aria-hidden="true" />
      </Driver>
      <div className="lx-fade" aria-hidden="true" />
      <div className="lx-vignette" aria-hidden="true" />
      <div className="st-grain" aria-hidden="true" />
      <div className="st-dim" aria-hidden="true" />
      <div className="lx-wake" aria-hidden="true" />

      {/* ---------------- 1 · VISOR ---------------- */}
      {n === 1 && (
        <>
          <header className="lx-head rf-head">
            <p className="ty-lbl">
              <b className="rf-06">06</b> Product designer <i aria-hidden="true" /> Pune, India
            </p>
            <Social className="lx-social" />
          </header>
          <p className="rf-hint" aria-hidden="true">
            <span className="rf-hint-ring" /> Point at my face
          </p>
          <div className="rf-l rf-what">
            <p className="ty-lbl">What I do</p>
            <p className="rf-say">{WHAT}</p>
          </div>
          <div className="rf-r rf-cards">
            <div className="rf-card">
              <p className="ty-lbl">Status</p>
              <p className="ty-status">
                <i className="st-live" aria-hidden="true" /> Open to product design roles
              </p>
            </div>
            <div className="rf-card">
              <p className="ty-lbl">
                Local time <span className="st-mono">{ist} IST</span>
              </p>
              <Tools />
            </div>
          </div>
          <div className="rf-name">
            <h1>
              <span className="rf-first">Pratik</span> <span className="rf-last">Mahajan</span>
            </h1>
          </div>
        </>
      )}

      {/* ---------------- 2 · BEHIND THE NAME ---------------- */}
      {n === 2 && (
        <>
          <header className="lx-head rf-head">
            <p className="ty-lbl">
              <b className="rf-06">06</b> Driver <i aria-hidden="true" /> India
            </p>
            <Social className="lx-social" />
          </header>
          <h1 className="rf-sign">
            <span>Pratik</span> <span className="sr-only">Mahajan</span>
          </h1>
          <div className="rf-low">
            <p className="rf-role">Product designer</p>
            <p className="rf-line">{WHAT}</p>
            <p className="ty-status">
              <i className="st-live" aria-hidden="true" /> Open to product design roles
              <span className="rf-dot" aria-hidden="true" /> Pune <span className="st-mono">{ist} IST</span>
            </p>
          </div>
        </>
      )}

      {/* ---------------- 3 · GAME MENU ---------------- */}
      {n === 3 && (
        <>
          <header className="rf-crumb">
            <p className="rf-crumb-tag">My driver</p>
            <p className="rf-crumb-title">Driver profile</p>
          </header>
          <p className="rf-season ty-lbl">Season 2026</p>
          {info ? (
            <DriverInfo v={infoV} ist={ist} />
          ) : (
            <div className="rf-sheet">
              <p className="rf-sheet-h">Driver info</p>
              <dl>
                <div>
                  <dt>Role</dt>
                  <dd>Product designer</dd>
                </div>
                <div>
                  <dt>Focus</dt>
                  <dd>Product · UX · UI · Visual</dd>
                </div>
                <div>
                  <dt>Base</dt>
                  <dd>
                    <img src="/images/flag-india-round.svg" alt="" width="14" height="14" /> Pune, India
                  </dd>
                </div>
                <div>
                  <dt>Local time</dt>
                  <dd className="st-mono">{ist} IST</dd>
                </div>
                <div>
                  <dt>Status</dt>
                  <dd>
                    <i className="st-live" aria-hidden="true" /> Open to roles
                  </dd>
                </div>
                <div>
                  <dt>Tools</dt>
                  <dd>
                    <Tools />
                  </dd>
                </div>
              </dl>
            </div>
          )}
          <div className="rf-gname">
            <p className="rf-gtag">
              <b>06</b> <img src="/images/flag-india-round.svg" alt="" width="16" height="16" /> India
            </p>
            <h1>
              <span className="rf-first">Pratik</span> <span className="rf-last">Mahajan</span>
            </h1>
            <p className="rf-line">{WHAT}</p>
          </div>
          <footer className="rf-legend">
            <p className="rf-legend-who">Pratik Mahajan · Product designer</p>
            <div className="rf-legend-keys">
              <span>
                <kbd>⏎</kbd> Start race
              </span>
              <button type="button" onClick={() => setLook((l) => 1 - l)}>
                <kbd>←</kbd>
                <kbd>→</kbd> Helmet {look ? 'off' : 'on'}
              </button>
              <a href={LINKEDIN} target="_blank" rel="noreferrer">
                <kbd>in</kbd> LinkedIn
              </a>
              <a href={INSTAGRAM} target="_blank" rel="noreferrer">
                <kbd>ig</kbd> Instagram
              </a>
            </div>
          </footer>
        </>
      )}

      {/* ---------------- 4 · VERTICAL ---------------- */}
      {n === 4 && (
        <>
          <header className="lx-head rf-head rf-head--4">
            <p className="ty-lbl">
              Select driver <i aria-hidden="true" /> Season 2026
            </p>
            <Social className="lx-social" />
          </header>
          <h1 className="rf-vert">
            <span className="rf-vfirst">
              <b>06</b> Pratik
            </span>{' '}
            <span className="rf-vlast">Mahajan</span>
          </h1>
          <div className="rf-l rf-l--4">
            <p className="rf-role">Product designer</p>
            <p className="rf-line">{WHAT}</p>
          </div>
          <div className="ty-side ty-right rf-r4">
            <p className="ty-lbl">Status</p>
            <p className="ty-status">
              <i className="st-live" aria-hidden="true" /> Open to product design roles
            </p>
            <p className="ty-lbl">Base</p>
            <p className="ty-base">
              <img src="/images/flag-india-round.svg" alt="" width="14" height="14" /> Pune, India
              <span className="st-mono">{ist} IST</span>
            </p>
            <p className="ty-lbl">Tools</p>
            <Tools className="ty-tools" />
          </div>
        </>
      )}

      <div className={`ty-go rf-go rf-go--${n}`}>
        {pad ? <StartPadX race={race} v={padPick} /> : <Start race={race} />}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ GAME MENU · 3 upgrades of ?home=r3 */
// ?home=m1 Lights out (broadcast)  · m2 Title screen (game menu)  · m3 Pit wall
// All three: brighter red that falls into shadow, a new name + "what I do", a START with the F1 logo,
// a new driver info block, and their own motion. ?home=r3 stays as the reference.

const SCRAMBLE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'

// letters shuffle, then lock in left to right (like a timing screen settling)
function useScramble(text, delay = 0, dur = 900) {
  const reduce = useReducedMotion()
  const [out, setOut] = useState(reduce ? text : text.replace(/\S/g, '\u00a0'))
  useEffect(() => {
    if (reduce) {
      setOut(text)
      return undefined
    }
    let raf = 0
    let t0 = 0
    let last = 0
    const tick = (t) => {
      if (!t0) t0 = t
      const p = (t - t0 - delay) / dur
      if (p >= 1) return setOut(text)
      if (p >= 0 && t - last > 45) {
        last = t
        const lock = Math.floor(p * text.length)
        setOut(
          text
            .split('')
            .map((c, i) => (i < lock || c === ' ' ? c : SCRAMBLE[(Math.random() * SCRAMBLE.length) | 0]))
            .join(''),
        )
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [text, delay, dur, reduce])
  return out
}

function Scramble({ text, delay, className = '' }) {
  const out = useScramble(text, delay)
  return (
    <span className={`mx-scr ${className}`}>
      <span className="mx-scr-size">{text}</span>
      <span className="mx-scr-live" aria-hidden="true">
        {out}
      </span>
    </span>
  )
}

// types the line out with a block caret; the rest of the line holds its space so nothing jumps
function useTyped(text, delay = 0, cps = 42) {
  const reduce = useReducedMotion()
  const [n, setN] = useState(reduce ? text.length : 0)
  useEffect(() => {
    if (reduce) {
      setN(text.length)
      return undefined
    }
    let i = 0
    let id = 0
    const t = setTimeout(() => {
      id = setInterval(() => {
        i += 1
        setN(i)
        if (i >= text.length) clearInterval(id)
      }, 1000 / cps)
    }, delay)
    return () => {
      clearTimeout(t)
      clearInterval(id)
    }
  }, [text, delay, cps, reduce])
  return n
}

// the line, split into words; the two that matter are marked
const WHAT_WORDS = [
  ['I'],
  ['find'],
  ['where'],
  ['people'],
  ['get stuck', 1],
  ['in'],
  ['everyday'],
  ['apps,'],
  ['then'],
  ['design'],
  ['the simple fix.', 1],
]

function Words({ base = 0, step = 70 }) {
  return WHAT_WORDS.map(([w, mark], i) => (
    <Fragment key={i}>
      <span className={`mx-w${mark ? ' is-mark' : ''}`} style={{ '--d': `${base + i * step}ms` }}>
        {w}
      </span>{' '}
    </Fragment>
  ))
}

// m1 · the real start gantry: the F1 plate on top, five pods of two lights
function StartGantryF1({ race }) {
  const { wrap, button } = useStartPlate(race)
  return (
    <motion.div className="ty-mag" {...wrap}>
      <button {...button} className={`sg${race.running ? ' is-running' : ''}`}>
        <span className="sg-beam" aria-hidden="true">
          <img src="/images/f1-logo-white.svg" alt="" />
        </span>
        <span className="sg-rig" aria-hidden="true">
          {[1, 2, 3, 4, 5].map((i) => (
            <span key={i} className={`sg-pod${race.lit >= i ? ' on' : ''}`} style={{ '--i': i }}>
              <i />
              <i />
            </span>
          ))}
        </span>
        <span className="sg-foot">
          <b>Start</b>
          <small aria-hidden="true">
            Lights out <kbd>⏎</kbd>
          </small>
        </span>
      </button>
    </motion.div>
  )
}

// m2 · the title screen: F1 logo, PRESS ENTER TO START pulsing under it
function StartTitle({ race }) {
  const { wrap, button } = useStartPlate(race)
  return (
    <motion.div className="ty-mag" {...wrap}>
      <button {...button} className={`sx${race.running ? ' is-running' : ''}`}>
        <span className="sx-top" aria-hidden="true">
          <img src="/images/f1-logo-white.svg" alt="" />
          <span className="sx-lights">
            {[1, 2, 3, 4, 5].map((i) => (
              <i key={i} className={race.lit >= i ? 'on' : undefined} style={{ '--i': i }} />
            ))}
          </span>
        </span>
        <span className="sx-press">
          Press <kbd aria-hidden="true">⏎</kbd> to start
        </span>
      </button>
    </motion.div>
  )
}

// m3 · a pad button: F1 logo, START, the A button. Hover fills it red from the edge.
function StartPad({ race }) {
  const { wrap, button } = useStartPlate(race)
  return (
    <motion.div className="ty-mag" {...wrap}>
      <button {...button} className={`sp3${race.running ? ' is-running' : ''}`}>
        <span className="sp3-fill" aria-hidden="true" />
        <img className="sp3-logo" src="/images/f1-logo-red.svg" alt="" aria-hidden="true" />
        <span className="sp3-word">
          <small aria-hidden="true">Lights out</small>
          <b>Start</b>
        </span>
        <span className="sp3-a" aria-hidden="true">
          A
        </span>
        <span className="sp3-lights" aria-hidden="true">
          {[1, 2, 3, 4, 5].map((i) => (
            <i key={i} className={race.lit >= i ? 'on' : undefined} style={{ '--i': i }} />
          ))}
        </span>
      </button>
    </motion.div>
  )
}

const MX_TABS = ['Profile', 'Tools', 'Contact']

function SelectMain({ race, n }) {
  const reduce = useReducedMotion()
  const ist = useIST()
  const p = usePointer()
  const [look, setLook] = useState(0)
  const [tab, setTab] = useState(0)
  const typed = useTyped(WHAT, 1500)
  const numX = useTransform(p.nx, (v) => v * -30)
  const numY = useTransform(p.ny, (v) => v * -12)
  const drvX = useTransform(p.nx, (v) => v * -8)
  const spotX = useTransform(p.nx, (v) => v * 120)

  useEffect(() => {
    const t = setTimeout(() => setLook(1), reduce ? 0 : 2100)
    return () => clearTimeout(t)
  }, [reduce])
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest?.('input, textarea')) return
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') setLook((l) => 1 - l)
      if (n === 2 && (e.key === 'q' || e.key === 'Q')) setTab((t) => (t + 2) % 3)
      if (n === 2 && (e.key === 'e' || e.key === 'E')) setTab((t) => (t + 1) % 3)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [n])

  const Start = n === 1 ? StartGantryF1 : n === 2 ? StartTitle : StartPad
  const rows = [
    ['Role', 'Product designer'],
    ['Focus', 'Product · UX · UI · Visual'],
    [
      'Base',
      <>
        <img src="/images/flag-india-round.svg" alt="" width="14" height="14" /> Pune, India
      </>,
    ],
    ['Local time', <span className="st-mono">{ist} IST</span>],
    [
      'Status',
      <>
        <b className="mx-open">Open</b> to product design roles
      </>,
    ],
  ]

  return (
    <section
      className={`st lx ty rf rf--3 mx mx--${n}`}
      onMouseMove={p.onMouseMove}
      onMouseLeave={p.onMouseLeave}
    >
      <div className="lx-bg mx-bg" aria-hidden="true" />
      <motion.div className="lx-spot" aria-hidden="true" style={{ x: spotX }} />
      <motion.p className="lx-num" aria-hidden="true" style={{ x: numX, y: numY }}>
        06
      </motion.p>
      <Driver className={`lx-driver look-${look}`} style={{ x: drvX }}>
        <img className="sel-helmet" src="/images/home-helmet-on.webp" alt="" aria-hidden="true" />
      </Driver>
      <div className="lx-fade mx-fade" aria-hidden="true" />
      <div className="lx-vignette" aria-hidden="true" />
      <div className="st-grain" aria-hidden="true" />
      <div className="st-dim" aria-hidden="true" />
      <div className="lx-wake" aria-hidden="true" />

      <header className="rf-crumb">
        <p className="rf-crumb-tag">My driver</p>
        <p className="rf-crumb-title">Driver profile</p>
      </header>
      <p className="rf-season ty-lbl">Season 2026</p>

      {/* ---------------- the name + what he does ---------------- */}
      {n === 1 && (
        <div className="mx-name mx-name--1">
          <svg className="mx-06" viewBox="0 0 200 150" aria-hidden="true">
            <text x="4" y="132">
              06
            </text>
          </svg>
          <div>
            <h1 aria-label="Pratik Mahajan">
              <Scramble className="mx-first" text="PRATIK" delay={650} />
              <Scramble className="mx-last" text="MAHAJAN" delay={800} />
            </h1>
          </div>
        </div>
      )}
      {n === 2 && (
        <div className="mx-name mx-name--2">
          <h1>
            <span className="mx-first">Pratik</span>{' '}
            <span className="mx-plate">
              <b aria-hidden="true">06</b>
              <span className="mx-last">Mahajan</span>
            </span>
          </h1>
          <p className="mx-bio">
            <span className="mx-bio-tag" aria-hidden="true">
              Bio
            </span>
            <span className="sr-only">{WHAT}</span>
            <span aria-hidden="true">
              {WHAT.slice(0, typed)}
              <i className={`mx-caret${typed >= WHAT.length ? ' is-done' : ''}`} />
              <span className="mx-ghost">{WHAT.slice(typed)}</span>
            </span>
          </p>
        </div>
      )}
      {n === 3 && (
        <div className="mx-name mx-name--3">
          <p className="mx-say">
            <Words base={1150} step={60} />
          </p>
          <h1 aria-label="Pratik Mahajan">
            <span className="mx-first" aria-hidden="true">
              Pratik
            </span>
            <span className="mx-last" aria-hidden="true">
              {'MAHAJAN'.split('').map((c, i) => (
                <span key={i} style={{ '--i': i }}>
                  {c}
                </span>
              ))}
            </span>
          </h1>
          <p className="mx-bar">
            <b>06</b> Driver <i aria-hidden="true" /> India
          </p>
        </div>
      )}

      {/* m1: what he does, as a team radio message */}
      {n === 1 && (
        <figure className="mx-radio">
          <figcaption>
            <span className="mx-radio-tag">Radio</span> 06 · Mahajan
            <span className="mx-wave" aria-hidden="true">
              {Array.from({ length: 14 }, (_, i) => (
                <i key={i} style={{ '--i': i }} />
              ))}
            </span>
          </figcaption>
          <blockquote>
            <Words base={1300} step={80} />
          </blockquote>
        </figure>
      )}

      {/* ---------------- driver info ---------------- */}
      {n === 1 && (
        <div className="mx-tower" role="group" aria-label="Driver info">
          <p className="mx-tower-h">
            <img src="/images/f1-logo-white.svg" alt="" /> Driver info
          </p>
          <ol>
            {rows.map(([k, v], i) => (
              <li key={k} style={{ '--i': i }}>
                <span className="mx-pos" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="mx-k">{k}</span>
                <span className="mx-v">
                  {k === 'Status' ? (
                    <>
                      <b className="mx-open">Open</b> to roles
                    </>
                  ) : (
                    v
                  )}
                </span>
              </li>
            ))}
            <li style={{ '--i': 5 }}>
              <span className="mx-pos" aria-hidden="true">
                6
              </span>
              <span className="mx-k">Tools</span>
              <span className="mx-v">
                <Tools />
              </span>
            </li>
          </ol>
        </div>
      )}
      {n === 2 && (
        <div className="mx-tabbox">
          <div className="mx-tabs" role="tablist" aria-label="Driver info">
            <kbd aria-hidden="true">Q</kbd>
            {MX_TABS.map((t, i) => (
              <button
                key={t}
                type="button"
                role="tab"
                id={`mx-tab-${i}`}
                aria-selected={tab === i}
                aria-controls="mx-panel"
                tabIndex={tab === i ? 0 : -1}
                onClick={() => setTab(i)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                    e.stopPropagation()
                    const next = (tab + (e.key === 'ArrowRight' ? 1 : 2)) % 3
                    setTab(next)
                    document.getElementById(`mx-tab-${next}`)?.focus()
                  }
                }}
              >
                {t}
              </button>
            ))}
            <kbd aria-hidden="true">E</kbd>
            <i className="mx-tabs-bar" style={{ '--t': tab }} aria-hidden="true" />
          </div>
          <div className="mx-panel" id="mx-panel" role="tabpanel" aria-labelledby={`mx-tab-${tab}`} key={tab}>
            {tab === 0 && (
              <dl>
                {rows.map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            )}
            {tab === 1 && (
              <ul className="mx-toolgrid">
                {TOOLS.map(([file, name]) => (
                  <li key={name}>
                    <img src={`/images/tools/${file}`} alt="" /> {name}
                  </li>
                ))}
              </ul>
            )}
            {tab === 2 && (
              <div className="mx-contact">
                <p>
                  <b className="mx-open">Open</b> to product design roles
                </p>
                <a href={LINKEDIN} target="_blank" rel="noreferrer">
                  LinkedIn <span aria-hidden="true">↗</span>
                </a>
                <a href={INSTAGRAM} target="_blank" rel="noreferrer">
                  Instagram <span aria-hidden="true">↗</span>
                </a>
              </div>
            )}
          </div>
        </div>
      )}
      {n === 3 && (
        <div className="mx-pit" role="group" aria-label="Driver info">
          <p className="mx-pit-h">
            <span>Pit board</span>
            <span className="st-mono">{ist} IST</span>
          </p>
          <ul>
            <li style={{ '--i': 0 }}>
              <small>Role</small> Product designer
            </li>
            <li style={{ '--i': 1 }}>
              <small>Focus</small> UX · UI · Visual
            </li>
            <li style={{ '--i': 2 }}>
              <small>Base</small> Pune, India
            </li>
            <li style={{ '--i': 3 }} className="is-go">
              <small>Status</small> Open to roles
            </li>
            <li style={{ '--i': 4 }} className="mx-pit-tools">
              <small>Tools</small> <Tools />
            </li>
          </ul>
        </div>
      )}

      <footer className="rf-legend mx-legend">
        <i className="mx-load" aria-hidden="true" />
        <p className="rf-legend-who">Pratik Mahajan · Product designer</p>
        <div className="rf-legend-keys">
          <span>
            <kbd>⏎</kbd> Start race
          </span>
          {n === 2 && (
            <span>
              <kbd>Q</kbd>
              <kbd>E</kbd> Driver info
            </span>
          )}
          <button type="button" onClick={() => setLook((l) => 1 - l)}>
            <kbd>←</kbd>
            <kbd>→</kbd> Helmet {look ? 'off' : 'on'}
          </button>
          <a href={LINKEDIN} target="_blank" rel="noreferrer">
            <kbd>in</kbd> LinkedIn
          </a>
          <a href={INSTAGRAM} target="_blank" rel="noreferrer">
            <kbd>ig</kbd> Instagram
          </a>
        </div>
      </footer>

      <div className={`ty-go rf-go rf-go--3 mx-go mx-go--${n}`}>
        <Start race={race} />
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ STUDIO (team launch) */

function Studio({ race }) {
  const p = usePointer()
  const ist = useIST()
  // the key light follows the pointer; his shadow falls the other way across the wall
  const lightX = useTransform(p.nx, (v) => `${v * 70}vw`)
  const lightY = useTransform(p.ny, (v) => `${v * 50}vh`)
  const shX = useTransform(p.nx, (v) => 70 - v * 150)
  const shY = useTransform(p.ny, (v) => 14 - v * 30)
  const drvX = useTransform(p.nx, (v) => v * -6)

  return (
    <section className="st st--studio" onMouseMove={p.onMouseMove} onMouseLeave={p.onMouseLeave}>
      <div className="st-bg" aria-hidden="true" />
      <motion.div className="stu-light" aria-hidden="true" style={{ x: lightX, y: lightY }} />
      <motion.img
        className="stu-shadow"
        src="/images/driver.webp"
        alt=""
        aria-hidden="true"
        style={{ x: shX, y: shY }}
      />
      <Driver className="stu-driver" style={{ x: drvX }} />
      <div className="st-grain" aria-hidden="true" />
      <div className="st-dim" aria-hidden="true" />

      <div className="stu-id">
        <p className="st-lbl">Team 06 · 2026 driver launch</p>
        <h1 className="st-name stu-name">
          <span>
            <b>Pratik</b>
          </span>{' '}
          <span>
            <b>Mahajan</b>
          </span>
        </h1>
        <p className="stu-role">Product designer</p>
      </div>

      <dl className="stu-meta">
        <div>
          <dt>Base</dt>
          <dd>
            <img src="/images/flag-india-round.svg" alt="" width="15" height="15" /> Pune, India · {ist} IST
          </dd>
        </div>
        <div>
          <dt>Status</dt>
          <dd>
            <i className="st-live" aria-hidden="true" /> Open to product design roles
          </dd>
        </div>
      </dl>

      <blockquote className="stu-quote">
        <p>
          {WHAT.split(' ').map((w, i) => (
            <Fragment key={i}>
              <span style={{ '--i': i }}>{w}</span>{' '}
            </Fragment>
          ))}
        </p>
      </blockquote>

      <Social className="stu-social" />
      <div className="st-go">
        <GameStart race={race} />
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ CUTSCENE (game intro) */

function Subtitle({ text, delay }) {
  const reduce = useReducedMotion()
  const [n, setN] = useState(reduce ? text.length : 0)
  useEffect(() => {
    if (reduce) return
    let id
    const t = setTimeout(() => {
      id = setInterval(() => setN((v) => (v >= text.length ? (clearInterval(id), v) : v + 1)), 24)
    }, delay)
    return () => {
      clearTimeout(t)
      clearInterval(id)
    }
  }, [text, delay, reduce])
  return (
    <p className="cut-sub" aria-label={text}>
      <b>Pratik</b>
      <span aria-hidden="true">
        {text.slice(0, n)}
        <i className={n < text.length ? 'typing' : undefined} />
      </span>
    </p>
  )
}

function Cutscene({ race }) {
  const p = usePointer()
  const ist = useIST()
  const drvX = useTransform(p.nx, (v) => v * -12)
  const drvY = useTransform(p.ny, (v) => v * -6)
  return (
    <section className="st st--cut" onMouseMove={p.onMouseMove} onMouseLeave={p.onMouseLeave}>
      <div className="cut-scene">
        <div className="st-bg" aria-hidden="true" />
        <Driver className="cut-driver" style={{ x: drvX, y: drvY }} />
        <div className="st-grain" aria-hidden="true" />
        <div className="st-dim" aria-hidden="true" />
        {/* the title card: arrives large over the scene, then gives way to the lower third */}
        <p className="cut-title" aria-hidden="true">
          <span>Pratik Mahajan</span>
          <small>Product designer</small>
        </p>
        <div className="cut-third">
          <p className="st-lbl">
            <img src="/images/flag-india-round.svg" alt="" width="15" height="15" /> No. 06 · Pune, India
          </p>
          <h1 className="st-name cut-name">
            <span>
              <b>Pratik</b>
            </span>{' '}
            <span>
              <b>Mahajan</b>
            </span>
          </h1>
          <p className="cut-role">Product designer</p>
        </div>
      </div>

      <div className="cut-bar cut-bar--top">
        <p className="cut-chapter">
          <b>Chapter 06</b> The product designer
        </p>
        <p className="cut-meta">
          <span className="st-mono">{ist} IST</span>
          <span>
            <i className="st-live" aria-hidden="true" /> Open to product design roles
          </span>
        </p>
      </div>
      <div className="cut-bar cut-bar--bot">
        <Social className="cut-social" />
        <Subtitle text={WHAT} delay={2600} />
        <div className="cut-go">
          <GameStart race={race} hint={false} />
        </div>
      </div>
    </section>
  )
}

export default function HomeStage({ variant }) {
  const race = useRaceStart()
  useEnterStart(race)
  const View =
    variant === 'studio' ? Studio : variant === 'cutscene' ? Cutscene : variant === 'hud' ? SelectPro : /^t[1-4]$/.test(variant) ? SelectType : /^r[1-4]$/.test(variant) ? SelectRef : /^m[1-3]$/.test(variant) ? SelectMain : SelectLux
  return (
    <div className={`st-root${race.running ? ' is-running' : ''}`} style={{ '--lit': race.lit }}>
      <View race={race} n={Number(String(variant).slice(1))} />
    </div>
  )
}
