import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useRaceStart, warmMap } from './Home.jsx'
import '../styles/home-player.css'

// "Player select" trial homes — lightweight (two photos, CSS motion, no 3D library):
//   ?home=p1 — Lock-in: light studio, helmet comes off as the player locks in
//   ?home=p2 — Grid walk: dark broadcast look, the driver in the P1 grid box
//   ?home=p3 — Driver card: a collectible card walkout that tilts with the pointer

const FACE = '/images/driver.webp'
const HELMET = '/images/home-helmet-on.webp'
const PITCH = (
  <>
    I find <b>UX problems</b> in everyday apps and design <b>simple fixes</b> for them.
  </>
)
const Flag = () => <img className="pl-flag" src="/images/flag-india.svg" alt="" />

// the 1440 × 808 artboard scales to fit the space under the header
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

// Enter starts the race; the map is warmed in the background
function useKeys(race, extra) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest?.('input, textarea')) return
      if (e.key === 'Enter' && !e.target.closest?.('a, button')) {
        e.preventDefault()
        race.start()
      }
      extra?.(e)
    }
    window.addEventListener('keydown', onKey)
    const t = setTimeout(() => warmMap('low'), 1500)
    return () => {
      window.removeEventListener('keydown', onKey)
      clearTimeout(t)
    }
  }, [race, extra])
}

// both photos are decoded before the intro plays, so nothing pops in late
function usePhotosReady() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let alive = true
    const load = (src) => {
      const i = new Image()
      i.src = src
      return i.decode().catch(() => {})
    }
    Promise.race([
      Promise.all([load(FACE), load(HELMET), document.fonts?.ready]),
      new Promise((r) => setTimeout(r, 900)),
    ]).then(() => alive && setReady(true))
    return () => {
      alive = false
    }
  }, [])
  return ready
}

function Start({ race, tone = 'dark' }) {
  return (
    <div className={`pl-startwrap pl-startwrap--${tone}`}>
      <Link
        to="/map"
        className={`pl-start${race.running ? ' is-starting' : ''}`}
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
        <i className="pl-key" aria-hidden="true">A</i>
        <span className="pl-bars" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <i key={i} className={race.lit > i ? 'on' : undefined} style={{ '--n': i }} />
          ))}
        </span>
      </Link>
      <p className="pl-hint">
        or press <kbd>Enter ⏎</kbd>
      </p>
    </div>
  )
}

/* ── 1 · Lock-in ─────────────────────────────────────────── */
function LockIn({ race }) {
  const [helmet, setHelmet] = useState(false)
  const [touched, setTouched] = useState(false)
  const toggle = useCallback(() => {
    setTouched(true)
    setHelmet((h) => !h)
  }, [])
  const onKey = useCallback(
    (e) => {
      if ((e.key === 'h' || e.key === 'H') && !e.target.closest?.('a, button')) toggle()
    },
    [toggle],
  )
  useKeys(race, onKey)
  return (
    <>
      <svg className="p1-ring" viewBox="0 0 700 120" aria-hidden="true">
        <ellipse cx="350" cy="60" rx="340" ry="52" className="p1-ring-a" />
        <ellipse cx="350" cy="60" rx="300" ry="42" className="p1-ring-b" />
        <ellipse cx="350" cy="60" rx="340" ry="52" className="p1-ring-c" pathLength="100" />
      </svg>
      <div className="p1-shadow" aria-hidden="true" />
      <div className={`p1-player${helmet ? ' is-helmet' : ''}${touched ? ' is-touched' : ''}`}>
        <img className="p1-face" src={FACE} alt="Pratik Mahajan in a Red Bull race suit" fetchPriority="high" />
        <img className="p1-helmet" src={HELMET} alt="" aria-hidden="true" />
        <span className="p1-scan" aria-hidden="true" />
      </div>
      <div className="p1-brackets" aria-hidden="true"><i /><i /><i /><i /></div>
      <p className="p1-locked" aria-hidden="true"><span>Locked in</span></p>

      <div className="p1-l">
        <p className="pl-chip"><span className="pl-p1">P1</span>Player selected · 01 / 01</p>
        <h1 className="p1-name"><span>Pratik</span><span>Mahajan</span></h1>
        <p className="p1-role"><Flag />Product designer · Pune, India</p>
        <p className="p1-pt">{PITCH}</p>
      </div>

      <dl className="p1-stats">
        <div><dt>Role</dt><dd>Product designer</dd></div>
        <div><dt>Focus</dt><dd>UX · UI · Visual</dd></div>
        <div><dt>Base</dt><dd>Pune, India</dd></div>
        <div><dt>Status</dt><dd className="p1-ok"><span className="pl-dot" />Available</dd></div>
      </dl>

      <button type="button" className="p1-toggle" onClick={toggle} aria-pressed={helmet}>
        <kbd>H</kbd>Helmet {helmet ? 'off' : 'on'}
      </button>
      <Start race={race} />
    </>
  )
}

/* ── 2 · Grid walk ───────────────────────────────────────── */
function GridWalk({ race }) {
  useKeys(race)
  return (
    <>
      <p className="p2-wall" aria-hidden="true">Mahajan</p>
      <svg className="p2-box" viewBox="0 0 900 220" aria-hidden="true">
        <path d="M40 220 L170 130 L730 130 L860 220" className="p2-box-l" pathLength="100" />
        <text x="450" y="205" textAnchor="middle" className="p2-box-p">P1</text>
      </svg>
      <div className="p2-player">
        <img src={FACE} alt="Pratik Mahajan in a Red Bull race suit" fetchPriority="high" />
      </div>

      <p className="p2-tag pl-lbl"><span className="p2-live" />Starting grid · Pole position</p>

      <div className="p2-lower">
        <span className="p2-no">06</span>
        <span className="p2-bar" aria-hidden="true" />
        <div className="p2-txt">
          <h1><span>Pratik</span> Mahajan</h1>
          <p>Product designer</p>
        </div>
        <span className="p2-flag"><Flag />IND</span>
      </div>
      <p className="p2-pt">{PITCH}</p>

      <div className="p2-info">
        <p className="pl-lbl p2-head">Driver info</p>
        <dl>
          <div><dt>Base</dt><dd>Pune, India</dd></div>
          <div><dt>Focus</dt><dd>UX · UI · Visual</dd></div>
          <div><dt>Degree</dt><dd>B.Tech CSE ’26</dd></div>
          <div><dt>Status</dt><dd><span className="pl-dot" />Available</dd></div>
        </dl>
      </div>
      <Start race={race} tone="light" />
    </>
  )
}

/* ── 3 · Driver card ─────────────────────────────────────── */
function DriverCard({ race }) {
  useKeys(race)
  const card = useRef(null)
  useEffect(() => {
    const el = card.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(pointer: fine)').matches) return
    let raf = 0
    let tx = 0, ty = 0, x = 0, y = 0
    const step = () => {
      x += (tx - x) * 0.12
      y += (ty - y) * 0.12
      el.style.setProperty('--rx', `${(-y * 9).toFixed(2)}deg`)
      el.style.setProperty('--ry', `${(x * 12).toFixed(2)}deg`)
      el.style.setProperty('--gx', `${(50 + x * 40).toFixed(1)}%`)
      el.style.setProperty('--gy', `${(40 + y * 30).toFixed(1)}%`)
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.002 ? requestAnimationFrame(step) : 0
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
  }, [])
  return (
    <>
      <div className="p3-l">
        <p className="pl-chip"><span className="pl-p1">P1</span>Your driver</p>
        <h1 className="p3-name"><span>Pratik</span><span>Mahajan</span></h1>
        <p className="p3-role"><Flag />Product designer · Pune, India</p>
        <p className="p3-pt">{PITCH}</p>
        <p className="pl-pill"><span className="pl-dot" />Available for product design roles</p>
      </div>

      <div className="p3-stage">
        <div className="p3-card" ref={card}>
          <div className="p3-face">
            <div className="p3-top">
              <span className="p3-no">06</span>
              <span className="p3-pos">PD</span>
              <Flag />
            </div>
            <img className="p3-photo" src={FACE} alt="Pratik Mahajan in a Red Bull race suit" fetchPriority="high" />
            <div className="p3-plate">
              <p className="p3-sur">Mahajan</p>
              <dl>
                <div><dd>UX</dd><dt>UX design</dt></div>
                <div><dd>UI</dd><dt>UI design</dt></div>
                <div><dd>VIS</dd><dt>Visual</dt></div>
                <div><dd>IND</dd><dt>Nation</dt></div>
              </dl>
            </div>
            <span className="p3-sheen" aria-hidden="true" />
          </div>
        </div>
        <div className="p3-floor" aria-hidden="true" />
      </div>

      <dl className="p3-r">
        <div><dt>Role</dt><dd>Product designer</dd></div>
        <div><dt>Focus</dt><dd>UX · UI · Visual</dd></div>
        <div><dt>Base</dt><dd>Pune, India</dd></div>
        <div><dt>Degree</dt><dd>B.Tech CSE ’26</dd></div>
      </dl>
      <Start race={race} />
    </>
  )
}

export default function HomePlayer({ variant }) {
  const race = useRaceStart()
  const [box, k] = useFit()
  const ready = usePhotosReady()
  const kind = ['p1', 'p2', 'p3'].includes(variant) ? variant : 'p1'
  return (
    <main className={`hero pl pl--${kind}${ready ? ' is-in' : ''}`} ref={box} style={{ '--k': k }}>
      <div className="pl-art">
        {kind === 'p2' ? <GridWalk race={race} /> : kind === 'p3' ? <DriverCard race={race} /> : <LockIn race={race} />}
      </div>
    </main>
  )
}
