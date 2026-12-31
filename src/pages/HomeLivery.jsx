import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useRaceStart, warmMap } from './Home.jsx'
import '../styles/home-start.css'
import '../styles/home-livery.css'
import '../styles/home-start-fx.css'

// Livery-poster trial homes (the main home is untouched), after two team-poster references:
//   ?home=l1 — the RB22 in pure side profile in front of a tall navy MAHAJAN
//   ?home=l2 — the RB22 low front three-quarter in front of a big red Pratik
//   ?home=l1a / l1b / l1c — l1 with the driver photo in front, cropped at the bottom edge:
//     l1a driver select (white, driver right), l1b launch poster (white, driver centred),
//     l1c race day (the site's red, driver left, broadcast name strap)
//   ?home=d1 / d2 / d3 — the white l1 poster with the driver centred as the focus, name and car big behind,
//     and a rare low-signal glitch on the photo: d1 focus pull (background softly blurred),
//     d2 ghost name (pale name, bigger car), d3 camera feed (d1 plus a thin feed frame and signal bars)
//   ?home=e1 / e2 / e3 — no blur, the driver at the live home's exact size and place, the studio floor rising
//     over his base as on the live page: e1 navy name + side car, e2 pale name + side car, e3 navy name + 3/4 car
//   ?home=g1 — e1 made epic and a little game-like: driver-select HUD, a game name plate, a studio vignette,
//     and layers that drift apart with the pointer (name far, car middle, driver near)
//   ?home=g2 / g3 / g4 — g1 copies with more game feel, same pointer drift as g1. g2 title screen (pulsing press-enter prompt, button legend),
//     g3 garage (selection brackets that lock onto the driver, with a P1 tag), g4 grid (a start-light
//     gantry that arms on START hover and runs the real five lights on click)
//   ?home=g7 — g1 as a garage: see-through callouts tie car parts to skills,
//     and a broadcast name banner (P1 · 06) in place of the plate
// White studio, no logos: just the name, the car, the role and START.

const CREDIT = '3D model: “2026 Redbull RB22” by Dave Love, Sketchfab · CC BY'
// the fan-site disclaimer, shown with the model credit at the foot of the landing
const FAN = 'Unofficial fan project, not associated with Formula 1 or any team'
const FONT = 'https://fonts.googleapis.com/css2?family=Antonio:wght@700&display=swap'

// the 1440 × 808 artboard scales to fit the space under the header (desktop and tablet)
function useFit() {
  const box = useRef(null)
  const [k, setK] = useState(1)
  const [gap, setGap] = useState(0)
  useLayoutEffect(() => {
    const el = box.current
    const fit = () => {
      const kk = Math.min(el.clientWidth / 1440, el.clientHeight / 808)
      setK(kk)
      // on screens wider than the artboard, how far (in artboard px) each side sits past it
      setGap(Math.max(0, Math.round((el.clientWidth / kk - 1440) / 2)))
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [box, k, gap]
}

// layers drift apart with the pointer: name far, car middle, driver near (fine pointers, motion allowed)
function useDepth(box, on) {
  useEffect(() => {
    const el = box.current
    if (!on || !el || matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(pointer: fine)').matches) return
    // nx/ny: a slower copy of the same drift, for layers that should glide behind the rest (the g7 name)
    let tx = 0, ty = 0, x = 0, y = 0, nx = 0, ny = 0, raf = 0
    const step = () => {
      x += (tx - x) * 0.07
      y += (ty - y) * 0.07
      nx += (tx - nx) * 0.045
      ny += (ty - ny) * 0.045
      el.style.setProperty('--px', x.toFixed(4))
      el.style.setProperty('--py', y.toFixed(4))
      el.style.setProperty('--nx', nx.toFixed(4))
      el.style.setProperty('--ny', ny.toFixed(4))
      raf = Math.abs(tx - nx) + Math.abs(ty - ny) + Math.abs(tx - x) + Math.abs(ty - y) > 0.001 ? requestAnimationFrame(step) : 0
    }
    const move = (e) => {
      tx = (e.clientX / innerWidth) * 2 - 1
      ty = (e.clientY / innerHeight) * 2 - 1
      if (!raf) raf = requestAnimationFrame(step)
    }
    window.addEventListener('pointermove', move)
    return () => {
      window.removeEventListener('pointermove', move)
      cancelAnimationFrame(raf)
    }
  }, [box, on])
}

// trial START pads (?start=1…6, see home-start-fx.css)
const START_FX = /^[1-6]$/.test(new URLSearchParams(window.location.search).get('start') || '') ? new URLSearchParams(window.location.search).get('start') : null

function Start({ race, kind }) {
  // g7: the A key becomes a real Enter key cap, and the hint says where START goes
  const keycap = kind === 'g7' && !START_FX
  return (
    <div className={`lv-start${START_FX ? ` lv-start--s${START_FX}` : ''}${race.running ? ' is-starting' : ''}`}>
      <div className="lv-pad">
        {START_FX === '3' && (
          <svg className="hp-lap" viewBox="0 0 264 74" preserveAspectRatio="none" aria-hidden="true">
            <rect className="tail" x="1" y="1" width="262" height="72" pathLength="100" />
            <rect className="head" x="1" y="1" width="262" height="72" pathLength="100" />
          </svg>
        )}
        {START_FX === '6' && <span className="hp-lock" aria-hidden="true"><i /><i /><i /><i /></span>}
        <Link
          to="/map"
          className="hp"
          aria-label="Start: lights out, open the circuit map"
          onPointerEnter={() => warmMap('high')}
          onFocus={() => warmMap('high')}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
            e.preventDefault()
            race.start()
          }}
        >
          <span className="hp-logo" aria-hidden="true">
            <img src="/images/f1-logo-red.svg" alt="" />
          </span>
          <span className="hp-word">Start</span>
          {keycap ? <span className="hp-key" aria-hidden="true">↵</span> : <span className="hp-a" aria-hidden="true">A</span>}
          <span className="hp-bars" aria-hidden="true">
            {[1, 2, 3, 4, 5].map((i) => (
              <i key={i} className={race.lit >= i ? 'on' : undefined} style={{ '--i': i }} />
            ))}
          </span>
        </Link>
      </div>
      <p className="lv-key" aria-hidden="true">
        {race.running ? 'Lights out and away we go…' : keycap ? 'Lights out · open the map' : <>or press <kbd>Enter ⏎</kbd></>}
      </p>
    </div>
  )
}

// The car is the live RB22 (rb22-hero.glb: the model with its textures sized for this camera, 5.5 MB instead
// of 15 MB). Until it is ready, a still rendered from the same camera at 2x stands in its place, so the car
// is on screen at once; the swap is invisible because the first 3D frame matches the still.
const P = Math.PI
const L1 = { view: { pos: [0, 0.74, 9.7], look: [0, 0.5, 0] }, fov: 12, turn: -P / 2, shadow: 0.3, reflect: 0.42 }
const L2 = { view: { pos: [0, 0.46, 6.6], look: [0, 0.52, 0] }, fov: 23, turn: -P / 3, shadow: 0.34, reflect: 0.42 }
const SIDE = { ...L1, view: { pos: [0, 0.74, 11.8], look: [0, 0.5, 0] } }
const VIEWS = {
  l1: L1,
  l2: L2,
  l1a: { ...SIDE, x: -0.06 },
  l1c: { ...SIDE, x: 0.06, shadow: 0.36 },
  d2: { ...L1, view: { pos: [0, 0.74, 9.45], look: [0, 0.5, 0] } },
}
const STILL = { l2: 'l2', e3: 'l2', l1a: 'l1a', l1c: 'l1c', d2: 'd2' }
// phones keep the still: the car is small there, and the 3D would cost ~6 MB and a long set-up freeze
const NO_3D = window.matchMedia('(max-width: 760px)').matches
let modelBytes
const loadModel = () => (modelBytes ||= fetch('/models/rb22/rb22-hero.glb').then((r) => r.arrayBuffer()))

const KINDS = ['l1', 'l2', 'l1a', 'l1b', 'l1c', 'd1', 'd2', 'd3', 'e1', 'e2', 'e3', 'g1', 'g2', 'g3', 'g4', 'g7']
let fontReady
const loadFont = () =>
  (fontReady ||= new Promise((done) => {
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = FONT
    link.onload = () => document.fonts.load('700 100px Antonio').then(done, done)
    link.onerror = done
    document.head.appendChild(link)
  }))
// This module is loaded when the site boots, so a livery page's heavy pieces (the car still, the model,
// three.js and the name font) start downloading under the intro instead of when the page mounts after it.
// (the live home, at / with no ?home, is g7)
const BOOT = new URLSearchParams(window.location.search).get('home') || (window.location.pathname === '/' ? 'g7' : null)
if (KINDS.includes(BOOT)) {
  const still = new Image()
  still.fetchPriority = 'high'
  still.src = `/images/livery/rb22-${STILL[BOOT] || 'l1'}.webp`
  if (!NO_3D) {
    loadModel()
    import('../components/home/studio/rb22.js')
  }
  if (BOOT !== 'l2') loadFont()
}

const whenIntroGone = () =>
  new Promise((done) => {
    if (!document.querySelector('.intro')) return done()
    const mo = new MutationObserver(() => {
      if (document.querySelector('.intro')) return
      mo.disconnect()
      done()
    })
    mo.observe(document.body, { childList: true, subtree: true })
  })

// the built 3D stage is kept when the visitor leaves home, and put straight back when they return
let kept = null // { v, stage }

function Car({ kind }) {
  const img = useRef(null)
  const host = useRef(null)
  const v = STILL[kind] || 'l1'
  const reuse = kept?.v === v
  const [ready, setReady] = useState(reuse)
  const [live, setLive] = useState(reuse)
  useLayoutEffect(() => {
    if (img.current?.complete) setReady(true)
    if (NO_3D) return
    if (kept?.v === v) {
      const { stage } = kept
      stage.attach(host.current)
      setLive(true)
      return () => stage.detach()
    }
    let alive = true
    let stage
    const bytes = loadModel()
    // build the 3D only once the intro has gone, so its set-up never stalls the intro; the still covers the car
    whenIntroGone()
      .then(() => import('../components/home/studio/rb22.js'))
      // the camera leans a touch with the pointer, so the car reads as a real object (off with reduced motion);
      // on g7 the car turns a little further with the pointer, the camera tips a touch over or under it with the
      // pointer's height, and the body rides on its springs over the wheels: up lets them out, down presses them in
      .then(({ mount }) => mount(host.current, { drag: false, exposure: 1.05, parallax: true, buffer: bytes, ...VIEWS[v], ...(kind === 'g7' && { leanTurn: 0.12, leanTilt: 0.04, leanRide: 0.032 }) }))
      .then((s) => {
        if (!alive) {
          // left before it finished: keep it for the next visit instead of wasting the work
          s.detach()
          if (kept) kept.stage.dispose()
          kept = { v, stage: s }
          return
        }
        stage = s
        if (kept && kept.stage !== s) kept.stage.dispose()
        kept = { v, stage: s }
        setLive(true)
      })
      .catch(() => {})
    return () => {
      alive = false
      stage?.detach()
    }
  }, [v])
  return (
    <div className={`lv-car${ready || live ? ' is-ready' : ''}${live ? ' is-live' : ''}`} role="img" aria-label="Red Bull RB22 race car">
      <img
        ref={img}
        src={`/images/livery/rb22-${v}.webp`}
        width="2880"
        height={v === 'l2' ? 1040 : 940}
        alt=""
        fetchPriority="high"
        onLoad={() => setReady(true)}
      />
      <div ref={host} className="lv-3d" />
    </div>
  )
}

const DRIVER_ALT = 'Pratik Mahajan in a Red Bull race suit'

// what sits on and in front of the car in each driver version
// the centred driver, with two hidden copies that tear sideways during a glitch
function GlitchDriver() {
  return (
    <div className="lv-drvbox">
      <img className="lv-drvimg" src="/images/driver.webp" alt={DRIVER_ALT} />
      <img className="lv-slice lv-slice--a" src="/images/driver.webp" alt="" aria-hidden="true" />
      <img className="lv-slice lv-slice--b" src="/images/driver.webp" alt="" aria-hidden="true" />
    </div>
  )
}

// g7: each car part stands for a skill. Box (left, top, width) and leader line in artboard px, dot = the part
const PARTS = [
  { n: 1, part: 'Front wing', skill: 'Visual design', line: 'Type, colour and layout with character.', box: [64, 138, 250], d: 'M190 214 V 508 L 150 588', dot: [150, 588] },
  { n: 2, part: 'Tyres', skill: 'User experience', line: 'I find where people get stuck, then fix it.', box: [300, 288, 270], d: 'M372 364 V 468 L 330 548', dot: [330, 548] },
  { n: 3, part: 'Cockpit · driver', skill: 'Product design', line: 'From a messy problem to a clear product.', box: [1040, 104, 270], d: 'M1040 144 H 920 L 842 208', dot: [842, 208] },
  { n: 4, part: 'Rear wing', skill: 'User interface', line: 'Screens that are easy to read and use.', box: [1130, 232, 266], d: 'M1290 308 V 428', dot: [1290, 428] },
  { n: 5, part: 'Diff', skill: 'Games', line: 'Play, feedback and flow.', box: [1000, 338, 196], d: 'M1150 414 L 1230 548', dot: [1230, 548] },
]

// g7 side meters, decorative: a speed tape on the left edge and a brake trace on the right edge
const TAPE = Array.from({ length: 21 }, (_, i) => 330 - i * 2)
function SideMeters() {
  return (
    <>
      <div className="lv-gauge lv-gauge--l" aria-hidden="true">
        <b className="lv-g-lab">Km/h</b>
        {TAPE.map((n, i) => (
          <i key={n} className={`lv-g-tick${i % 5 ? '' : ' is-major'}`} style={{ top: `${22 + i * 13.5}px` }}>
            {/* like a real tape, the number under the readout box is left out */}
            {i % 5 || Math.abs(n - 312) < 4 ? null : <span>{n}</span>}
          </i>
        ))}
        <b className="lv-g-now" style={{ top: `${22 + 9 * 13.5 - 10}px` }}>312</b>
      </div>
      <div className="lv-gauge lv-gauge--r" aria-hidden="true">
        <b className="lv-g-lab">Brk</b>
        <div className="lv-g-bar"><i style={{ height: '18%' }} /></div>
        {Array.from({ length: 11 }, (_, i) => (
          <i key={i} className={`lv-g-tick${i % 5 ? '' : ' is-major'}`} style={{ top: `${22 + 270 - 27 * i}px` }} />
        ))}
        <b className="lv-g-val">18%</b>
      </div>
    </>
  )
}

function GarageParts() {
  return (
    <>
      <div className="lv-parts">
        <svg className="lv-lines" viewBox="0 0 1440 808" aria-hidden="true">
          {PARTS.map((p) => (
            <g key={p.n} className={`lv-ln lv-ln--${p.n}`}>
              <path d={p.d} />
              <circle className="lv-ring" cx={p.dot[0]} cy={p.dot[1]} r="10" />
              <circle className="lv-pt" cx={p.dot[0]} cy={p.dot[1]} r="4" />
            </g>
          ))}
        </svg>
        <ul className="lv-cos" aria-label="Skills, shown as parts of the car">
          {PARTS.map((p) => (
            <li key={p.n} className={`lv-co lv-co--${p.n}`} style={{ left: p.box[0], top: p.box[1], width: p.box[2] }}>
              <p className="lv-co-k"><span aria-hidden="true">{p.n}</span>{p.part}</p>
              <p className="lv-co-s">{p.skill}</p>
              <p className="lv-co-l">{p.line}</p>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}

function DriverSet({ kind, race }) {
  if (kind[0] === 'g')
    return (
      <>
        <GlitchDriver />
        <div className="lv-ffloor" aria-hidden="true" />
        {kind === 'g3' && (
          <div className="lv-pick" aria-hidden="true">
            <i /><i /><i /><i />
            <b className="lv-pick-tag"><span className="lv-dot" />P1 · Selected</b>
          </div>
        )}
        <div className="lv-vig" aria-hidden="true" />
        <div className="lv-hud" aria-hidden="true"><i /><i /><i /><i /></div>
        {kind === 'g2' ? (
          <p className="lv-mode"><b>Player 1</b><span className="lv-ready"><i className="lv-dot" />Ready</span></p>
        ) : kind === 'g3' ? (
          <p className="lv-mode"><b>Garage</b><span>RB22</span></p>
        ) : kind === 'g7' ? (
          <p className="lv-mode"><b>Garage · RB22</b><span>Setup 06</span></p>
        ) : (
          <p className="lv-mode"><b>Driver select</b><span>01 / 01</span></p>
        )}
        <p className="lv-season">Season 2026</p>
        {kind === 'g4' && (
          <div className={`lv-gantry${race.running ? ' is-run' : ''}`} aria-hidden="true">
            {[1, 2, 3, 4, 5].map((i) => (
              <span key={i} className={race.lit >= i ? 'on' : undefined} style={{ '--i': i }}>
                <i /><i />
              </span>
            ))}
          </div>
        )}
        {kind === 'g2' && (
          <div className="lv-attract" aria-hidden="true">
            <p className="lv-press"><span className="lv-press-d">Press <kbd>Enter</kbd> to start</span><span className="lv-press-m">Tap Start to race</span></p>
            <p className="lv-legend"><span><kbd>↵</kbd>Start</span><span><kbd>Tab</kbd>Menu</span><span><kbd>◐</kbd>Move to look</span></p>
          </div>
        )}
        {kind === 'g7' && <GarageParts />}
        {kind === 'g7' && <SideMeters />}
        {kind === 'g7' ? (
          <div className="lv-bn">
            {/* phone only: the callouts are hidden there, so the five skills sit above the name banner */}
            <ul className="lv-bn-skills" aria-label="Skills">
              {PARTS.map((p) => <li key={p.n}><span aria-hidden="true">{p.n}</span>{p.skill}</li>)}
            </ul>
            <p className="lv-bn-row">
              <span className="lv-bn-p">P1</span>
              <span className="lv-bn-no">06</span>
              <span className="lv-bn-nm"><small>Pratik</small> Mahajan</span>
              <span className="lv-bn-fl"><img src="/images/flag-india.svg" alt="India" width="22" height="22" /></span>
            </p>
            <p className="lv-bn-sub"><span className="lv-dot" aria-hidden="true" />Product designer · Available for roles · Pune</p>
          </div>
        ) : (
          <div className="lv-plate">
            <p className="lv-plate-row">
              <span className="lv-plate-no">06</span>
              <span className="lv-plate-nm"><small>Pratik</small><b>Mahajan</b></span>
            </p>
            <p className="lv-plate-sub"><span className="lv-dot" aria-hidden="true" />Product designer · Pune, India · Available</p>
          </div>
        )}
      </>
    )
  if (kind[0] === 'e')
    return (
      <>
        <GlitchDriver />
        <div className="lv-ffloor" aria-hidden="true" />
        {kind === 'e2' ? (
          <div className="lv-card">
            <p className="lv-who">Pratik Mahajan</p>
            <p className="lv-role">Product designer · Pune, India</p>
          </div>
        ) : (
          <div className="lv-no">
            <b>No. 06</b>
            <span>Product designer</span>
          </div>
        )}
      </>
    )
  if (kind[0] === 'd')
    return (
      <>
        <GlitchDriver />
        {kind === 'd3' && (
          <div className="lv-frame" aria-hidden="true">
            <span className="lv-cam"><b />Cam 06</span>
            <span className="lv-sig"><i /><i /><i /><i /></span>
          </div>
        )}
        {kind === 'd2' ? (
          <div className="lv-card">
            <p className="lv-who">Pratik Mahajan</p>
            <p className="lv-role">Product designer · Pune, India</p>
          </div>
        ) : (
          <div className="lv-no">
            <b>No. 06</b>
            <span>Product designer</span>
          </div>
        )}
      </>
    )
  if (kind === 'l1a')
    return (
      <>
        <img className="lv-drv" src="/images/driver.webp" alt={DRIVER_ALT} />
        <div className="lv-card">
          <p className="lv-sel"><span className="lv-dot" aria-hidden="true" />Driver 1 / 1 · Selected</p>
          <p className="lv-who">Pratik Mahajan</p>
          <p className="lv-role">Product designer · Pune, India</p>
        </div>
      </>
    )
  if (kind === 'l1b')
    return (
      <>
        <img className="lv-drv" src="/images/alt-me.webp" alt={DRIVER_ALT} />
        <div className="lv-no">
          <b>No. 06</b>
          <span>Product designer</span>
        </div>
      </>
    )
  return (
    <>
      <img className="lv-drv" src="/images/driver.webp" alt={DRIVER_ALT} />
      <div className="lv-lt">
        <p className="lv-lt-top"><b>06</b><span>Pratik Mahajan</span></p>
        <p className="lv-lt-sub">Product designer · Pune, India</p>
      </div>
    </>
  )
}

const KICK = {
  l1: ['Pratik Mahajan', 'Product designer'],
  l1a: ['Driver select', 'Season 2026'],
  l1b: ['Season 2026', 'Pune, India'],
  l1c: ['Race day', 'Season 2026'],
  d1: ['Pratik Mahajan', 'Product designer'],
  d2: ['Season 2026', 'Pune, India'],
  d3: ['Pratik Mahajan', 'Product designer'],
  e1: ['Pratik Mahajan', 'Product designer'],
  e2: ['Season 2026', 'Pune, India'],
  e3: ['Pratik Mahajan', 'Product designer'],
}

export default function HomeLivery({ variant }) {
  const kind = KINDS.includes(variant) ? variant : 'l1'
  const drv = kind !== 'l1' && kind !== 'l2'
  const ctr = 'deg'.includes(kind[0])
  const live = kind[0] === 'e' || kind[0] === 'g'
  const epic = kind[0] === 'g'
  const duo = epic && kind !== 'g1'
  // a weak stream signal: every few seconds the driver photo tears for a fraction of a second
  const [glitch, setGlitch] = useState(false)
  useEffect(() => {
    if (!ctr || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let t1, t2
    const next = (wait) => {
      t1 = setTimeout(() => {
        setGlitch(true)
        t2 = setTimeout(() => setGlitch(false), 420)
        next(3200 + Math.random() * 4800)
      }, wait)
    }
    next(2800)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [ctr])
  const race = useRaceStart()
  const [box, k, gap] = useFit()
  useDepth(box, epic)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setShown(true), 1500)
    ;(kind === 'l2' ? document.fonts.ready : loadFont()).then(() => setShown(true))
    return () => clearTimeout(t)
  }, [kind])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Enter' || e.target.closest?.('a, button, input, textarea')) return
      e.preventDefault()
      race.start()
    }
    window.addEventListener('keydown', onKey)
    const t = setTimeout(() => warmMap('low'), 1800)
    return () => {
      window.removeEventListener('keydown', onKey)
      clearTimeout(t)
    }
  }, [race])

  return (
    <main className={`hero lv lv--${drv ? 'drv' : kind}${ctr ? ' lv--ctr' : ''}${live ? ' lv--live' : ''}${epic ? ' lv--epic' : ''}${duo ? ' lv--duo' : ''} lv--${kind}${glitch ? ' is-glitch' : ''}${shown ? ' is-in' : ''}`} ref={box} style={{ '--k': k, '--gap': `${gap}px` }}>
      <div className="lv-art">
        <div className="lv-gloss" aria-hidden="true" />
        {/* g7: a deep white garage behind the scene (ceiling lights and floor running back behind the driver) */}
        {kind === 'g7' && <div className="lv-garage" aria-hidden="true"><img src="/images/livery/garage-depth.svg" alt="" decoding="async" /></div>}
        {epic ? (
          <h1 className="lv-name">
            <span className="sr-only">Pratik </span>Mahajan
          </h1>
        ) : kind !== 'l2' ? (
          <>
            <p className="lv-kick">
              {KICK[kind][0]} <i aria-hidden="true" /> {KICK[kind][1]}
            </p>
            <h1 className="lv-name">
              <span className="sr-only">Pratik </span>Mahajan
            </h1>
          </>
        ) : (
          <>
            <p className="lv-kick">
              No. 06 <i aria-hidden="true" /> Pune, India
            </p>
            <h1 className="lv-name">
              Pratik<span className="sr-only"> Mahajan</span>
            </h1>
            <p className="lv-tag">Product designer</p>
          </>
        )}
        <Car kind={kind} />
        {drv && <DriverSet kind={kind} race={race} />}
        <small className="lv-credit">{FAN} · {CREDIT}</small>
        <Start race={race} kind={kind} />
      </div>
    </main>
  )
}
