import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useRaceStart, warmMap } from './Home.jsx'
import CarStage from '../components/home/studio/CarStage.jsx'
import '../styles/home-studio.css'

// White-studio trial homes with the RB22 (the main home is untouched):
//   ?home=sb — car launch: name wall, driver, the car in front, profile sheet
//   ?home=sd — driver select: car in the entry card, the driver on a glossy floor

const PITCH = (
  <>
    I find <b>UX problems</b> in everyday apps and design <b>simple fixes</b> for them.
  </>
)
const CREDIT = '3D model: “2026 Redbull RB22” by Dave Love, Sketchfab · CC BY'
const Flag = () => <img className="hs-flag" src="/images/flag-india.svg" alt="" />

// the 1440 × 808 artboard scales to fit the space under the header (desktop and tablet)
function useFit() {
  const box = useRef(null)
  const [k, setK] = useState(1)
  useLayoutEffect(() => {
    const el = box.current
    const fit = () => setK(Math.min(el.clientWidth / 1440, el.clientHeight / 808))
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [box, k]
}

function useEnter(race) {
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
}

function Start({ race }) {
  return (
    <div className="hs-startwrap" style={{ '--d': 6 }}>
      <Link
        to="/map"
        className={`hs-start${race.running ? ' is-starting' : ''}`}
        aria-label="Start: lights out, open the circuit map"
        onPointerEnter={() => warmMap('high')}
        onFocus={() => warmMap('high')}
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
          e.preventDefault()
          race.start()
        }}
      >
        <img src="/images/f1-logo-red.svg" alt="" />
        <b>Start</b>
        <i className="hs-key" aria-hidden="true">A</i>
        <span className="hs-bars" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <i key={i} className={race.lit > i ? 'on' : undefined} style={{ '--n': i }} />
          ))}
        </span>
      </Link>
      <p className="hs-hint">
        or press <kbd>Enter ⏎</kbd>
      </p>
    </div>
  )
}

function Launch({ race, red }) {
  return (
    <>
      <p className="hs-wm" aria-hidden="true" style={{ '--d': 0 }}>Mahajan</p>
      <img className="hs-b-drv" src="/images/driver.webp" alt="Pratik Mahajan in a Red Bull race suit" style={{ '--d': 1 }} />
      <CarStage className="hs-b-car" view={{ pos: [4.9, 0.3, 8.0], look: [0, 0.6, 0.3] }} fov={20.5} y={0.13} reflect={red ? 0.22 : 0.2} shadow={red ? 0.42 : 0.34} exposure={red ? 1.1 : 1.06} intro parallax />
      <div className="hs-b-l" style={{ '--d': 2 }}>
        <p className="hs-lbl hs-no"><b>06</b>Driver selected</p>
        <h1>Pratik<br />Mahajan</h1>
        <p className="hs-role"><Flag /> Product designer · Pune, India</p>
        <p className="hs-pt">{PITCH}</p>
        <p className="hs-pill"><span className="hs-dot" />Available for product design roles</p>
      </div>
      <div className="hs-b-r" style={{ '--d': 3 }}>
        <h2 className="hs-lbl hs-sheet"><span className="hs-red">Driver profile</span><span>No. 06</span></h2>
        <dl>
          <div><dt>Role</dt><dd>Product designer</dd></div>
          <div><dt>Focus</dt><dd>UX · UI · Visual</dd></div>
          <div><dt>Country</dt><dd><Flag /> India</dd></div>
          <div><dt>Base</dt><dd>Pune</dd></div>
          <div><dt>Degree</dt><dd>B.Tech CSE ’26</dd></div>
        </dl>
      </div>
      <small className="hs-foot" style={{ '--d': 4 }}>{CREDIT}</small>
      <p className="hs-lbl hs-rot" aria-hidden="true" style={{ '--d': 5 }}><i>‹</i>Drag to turn the car<i>›</i></p>
      <Start race={race} />
    </>
  )
}

function Select({ race }) {
  return (
    <>
      <p className="hs-big" aria-hidden="true" style={{ '--d': 0 }}>06</p>
      <div className="hs-d-shadow" style={{ '--d': 1 }} />
      <div className="hs-d-refl" aria-hidden="true" style={{ '--d': 1 }}><img src="/images/driver.webp" alt="" /></div>
      <img className="hs-d-drv" src="/images/driver.webp" alt="Pratik Mahajan in a Red Bull race suit" style={{ '--d': 1 }} />
      <div className="hs-d-sheen" />
      <div className="hs-d-stg" style={{ '--d': 2 }}><span className="hs-lbl hs-red">Garage</span><b>Driver 06</b></div>
      <div className="hs-d-p1" style={{ '--d': 2 }}><span className="hs-lbl">Player 1</span><b><span className="hs-dot" />Ready</b></div>
      <p className="hs-lbl hs-av hs-d-av" style={{ '--d': 3 }}><span className="hs-dot" />Available for product design roles</p>
      <small className="hs-d-cr" style={{ '--d': 3 }}>{CREDIT}</small>
      <aside className="hs-side" aria-label="Driver entry">
        <div className="hs-steps" style={{ '--d': 0 }}><span>Team</span><span className="on" aria-current="step">Driver</span><span>Race</span></div>
        <div className="hs-hd" style={{ '--d': 1 }}><b>Your entry</b><span>01 / 01</span></div>
        <div className="hs-cc" style={{ '--d': 2 }}>
          <CarStage className="hs-cc-car" view={{ pos: [4.7, 1.25, 5.6], look: [0.1, 0.3, 0.2] }} fov={30} y={0.06} reflect={0.16} exposure={1.05} shadow={0.24} />
          <p className="hs-cc-t"><small>Car</small>RB22</p>
          <span className="hs-cc-n">06</span>
          <span className="hs-cc-ok"><i>✓</i>Selected</span>
          <span className="hs-cc-dr" aria-hidden="true">Drag to turn</span>
        </div>
        <h1 className="hs-nm" style={{ '--d': 3 }}>Pratik Mahajan</h1>
        <p className="hs-role" style={{ '--d': 3 }}><Flag /> Product designer · Pune, India</p>
        <p className="hs-pt" style={{ '--d': 4 }}>{PITCH}</p>
        <dl className="hs-tbl" style={{ '--d': 5 }}>
          <div><dt>Country</dt><dd>India</dd></div>
          <div><dt>Base</dt><dd>Pune</dd></div>
          <div><dt>Focus</dt><dd>UX · UI · Visual</dd></div>
          <div><dt>Degree</dt><dd>B.Tech CSE ’26</dd></div>
        </dl>
        <div className="hs-ctl" aria-hidden="true" style={{ '--d': 6 }}><span><i className="hs-btn">A</i>Select</span><span><i className="hs-btn">B</i>Back</span></div>
      </aside>
      <Start race={race} />
    </>
  )
}

// pointer depth: layers drift a few px against each other (desktop pointer only, off with reduced motion)
function useDepth(box, on) {
  useEffect(() => {
    const el = box.current
    if (!on || !el || matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(pointer: fine)').matches) return
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0
    const step = () => {
      x += (tx - x) * 0.08
      y += (ty - y) * 0.08
      el.style.setProperty('--px', x.toFixed(4))
      el.style.setProperty('--py', y.toFixed(4))
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.001 ? requestAnimationFrame(step) : 0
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

export default function HomeStudio({ variant }) {
  const race = useRaceStart()
  useEnter(race)
  const [box, k] = useFit()
  const [shown, setShown] = useState(false)
  useEffect(() => {
    document.fonts?.ready.then(() => setShown(true))
  }, [])
  const kind = variant === 'sd' ? 'sd' : 'sb'
  // ?home=sbr: page B in the red race-day colours
  const red = variant === 'sbr'
  useDepth(box, kind === 'sb')
  return (
    <main className={`hero hs hs--${kind}${red ? ' hs--red' : ''}${shown ? ' is-in' : ''}`} ref={box} style={{ '--k': k }}>
      <div className="hs-art">
        {kind === 'sd' ? <Select race={race} /> : <Launch race={race} red={red} />}
      </div>
    </main>
  )
}
