import { useCallback, useEffect, useRef, useState } from 'react'
import { track } from '../analytics.js'
import { Link, useNavigate } from 'react-router-dom'
import { motion, useReducedMotion, useTransform } from 'framer-motion'
import useParallax from '../hooks/useParallax.js'
import { LiveHud, LiveTower } from '../components/home/Live.jsx'
import { NameBehind, NameHeroUI } from '../components/home/NameHero.jsx'
import AuraBackdrop from '../components/home/AuraBackdrop.jsx'
import GarageBackdrop from '../components/home/GarageBackdrop.jsx'
import HyperBackdrop from '../components/home/HyperBackdrop.jsx'
import StyleBackdrop from '../components/home/StyleBackdrop.jsx'
import '../styles/home-start.css'
import '../styles/home-v2.css'
import '../styles/home-font.css'
import '../styles/home-car.css'
import HeroCar from '../components/home/studio/HeroCar.jsx'
import { NewName, NewInfo, NewDock, NewIntro, NewRadio } from '../components/home/NewHero.jsx'
import GarageSet from '../components/home/GarageSet.jsx'

// which background the hero uses: 'hyper' (night tunnel at race speed — floors it on START),
// 'aura' (glowing colour fields), 'garage' (pit garage drawn in code) or 'photo' (the
// original blurred gradient image)
const LOOKS = ['topo', 'carbon', 'sun', 'mono'] // StyleBackdrop looks
const HERO_BG = new URLSearchParams(window.location.search).get('bg') || 'photo'

const ease = [0.22, 1, 0.36, 1]

// How far (px) the background and 06 drift at the screen edges.
const BG_SHIFT = 18

const SPEC = [
  ['Race no.', '06'],
  ['Base', 'Pune, IN'],
  ['Discipline', 'Product & UX'],
  ['Season', '2026'],
]

// stream overlay: a REC timer counting up from when the page opened
function StreamTimer() {
  const [t, setT] = useState(0)
  useEffect(() => {
    const start = Date.now()
    const id = setInterval(() => setT(Math.floor((Date.now() - start) / 1000)), 1000)
    return () => clearInterval(id)
  }, [])
  const mm = String(Math.floor(t / 60)).padStart(2, '0')
  const ss = String(t % 60).padStart(2, '0')
  return <>00:{mm}:{ss}</>
}

let mapWarmed = false
export function warmMap(priority) {
  if (mapWarmed) return
  mapWarmed = true
  const img = new Image()
  img.fetchPriority = priority
  img.decoding = 'async'
  img.src = '/images/map-day.webp'
  // decode ahead too, so the first frame of the map paints without a hitch
  img.decode?.().catch(() => {})
}

// START: the five lights come on one by one, go out — and away we go
export function useRaceStart() {
  const navigate = useNavigate()
  const reduce = useReducedMotion()
  const [lit, setLit] = useState(0)
  const [running, setRunning] = useState(false)
  const timers = useRef([])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const start = useCallback(() => {
    if (running) return
    track('start_race')
    if (reduce) return navigate('/map')
    setRunning(true)
    const at = (ms, fn) => timers.current.push(setTimeout(fn, ms))
    // quick, like the real thing: five lights in half a second, lights out, go
    for (let i = 1; i <= 5; i++) at(i * 100, () => setLit(i))
    at(500 + 120, () => setLit(0)) // lights out
    at(500 + 220, () => navigate('/map'))
  }, [running, reduce, navigate])

  return { lit, running, start }
}

const rise = (delay) => ({
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.9, delay, ease },
})

// variant: undefined = the main home; 'name' = trial with one big name across the bottom (?home=name)
export default function Home({ variant }) {
  const v2 = variant === 'v2'
  // trial ?home=font: one upright font (Titillium Web) for the whole page and nav, the name in
  // upright Saira at the live size and place, START unchanged. The name font loads only on this trial.
  const carDemo = variant === 'car' // trial ?home=car: the font demo with the RB22 turning behind the driver in place of the 06
  const fontDemo = variant === 'font' || carDemo
  const bigName = variant === 'name'
  const garage = variant === 'garage' // trial ?home=garage: ?home=new inside a minimal F1 garage
  const fresh = variant === 'new' || garage // trial ?home=new: the stage cleared, name behind the head
  const parallax = useParallax(BG_SHIFT)
  const race = useRaceStart()
  // depth: the driver drifts less than the background, so he stands in front of it
  const driverX = useTransform(parallax.x, (v) => v * 0.45)
  const driverY = useTransform(parallax.y, (v) => v * 0.45)

  useEffect(() => {
    if (!fontDemo) return
    document.documentElement.classList.add('hf')
    return () => document.documentElement.classList.remove('hf')
  }, [fontDemo])

  // the map is the next stop: fetch its full-quality image quietly once home has settled,
  // and again (high priority) the moment someone points at START — so it's cached by the time it opens
  useEffect(() => {
    const t = setTimeout(() => warmMap('low'), 1800)
    return () => clearTimeout(t)
  }, [])

  // Enter starts the race (the page itself doesn't scroll, so this is the way in)
  useEffect(() => {
    const onKey = (e) => {
      if (bigName || e.key !== 'Enter' || e.target.closest?.('a, button, input, textarea')) return
      e.preventDefault()
      race.start()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [race, bigName])

  return (
    <div className={`home${v2 ? ' home--v2' : ''}${fontDemo ? ' home--font' : ''}${carDemo ? ' home--car' : ''}${bigName ? ' home--name' : ''}${fresh ? ' home--new' : ''}${garage ? ' home--garage' : ''}`}>
      <section className="hero" onMouseMove={parallax.onMouseMove} onMouseLeave={parallax.onMouseLeave}>
        {/* a light stream HUD over the stage: corner brackets and a REC timer */}
        <div className="hero-hud" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <span className="hero-rec">
            <b /> REC <StreamTimer />
          </span>
        </div>
        <div className="hero-stage">
          {HERO_BG === 'photo' ? (
            <motion.div className="hero-bg hero-bg--code" aria-hidden="true" style={{ x: parallax.x, y: parallax.y }}>
              {/* polished red, with a slow sheen gliding across now and then */}
              <span className="hero-gloss" />
              {/* a faint telemetry speed trace across the background, like the F1 TV lap graph */}
              <svg className="hero-trace" viewBox="0 0 1600 400" preserveAspectRatio="none">
                <path className="hero-trace-grid" d="M0 100 H1600 M0 200 H1600 M0 300 H1600" />
                <path className="hero-trace-line" d="M0 100 L140 100 L170 280 L230 290 L300 120 L420 110 L450 250 L480 260 L560 130 L640 115 L680 310 L740 320 L800 160 L980 100 L1010 230 L1060 240 L1140 120 L1300 100 L1340 270 L1400 275 L1480 130 L1600 110" />
              </svg>
              <span className="hero-trace-label">Speed · km/h</span>
            </motion.div>
          ) : (
            <motion.div className={`hero-bg hero-bg--${LOOKS.includes(HERO_BG) ? 'look' : HERO_BG}`} style={{ x: parallax.x, y: parallax.y }}>
              {LOOKS.includes(HERO_BG) ? (
                <StyleBackdrop look={HERO_BG} />
              ) : HERO_BG === 'hyper' ? (
                <HyperBackdrop boost={race.running} />
              ) : HERO_BG === 'aura' ? (
                <AuraBackdrop />
              ) : (
                <GarageBackdrop />
              )}
            </motion.div>
          )}

          {garage && (
            <motion.div className="hero-bg nh-garage" aria-hidden="true" style={{ x: parallax.x, y: parallax.y }}>
              <GarageSet />
            </motion.div>
          )}

          {v2 && (
            <motion.div className="hero-wall-wrap" aria-hidden="true" style={{ x: parallax.x, y: parallax.y }}>
              {/* the same name wall as the white studio page (?home=sb), in a red shade */}
              <p className="hero-wall">Mahajan</p>
            </motion.div>
          )}

          {carDemo && <motion.div className="hero-studio" aria-hidden="true" style={{ x: parallax.x, y: parallax.y }} />}
          {carDemo && (
            <motion.div className="hero-car-wrap" aria-hidden="true" style={{ x: parallax.x, y: parallax.y }}>
              <HeroCar />
            </motion.div>
          )}

          {!v2 && !carDemo && (
          <motion.p
            className="hero-number"
            aria-hidden="true"
            style={{ x: parallax.x, y: parallax.y }}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, ease }}
          >
            06
          </motion.p>
          )}

          {bigName && <NameBehind />}
          {fresh && <NewName />}

          <motion.div className="hero-driver" style={{ x: driverX, y: driverY }} {...rise(0.2)}>
            <img src="/images/driver.webp" alt="Pratik Mahajan" fetchPriority="high" />
          </motion.div>

          {/* the floor: the background's own red rises across the full width over the photo's base */}
          <span className="hero-floor" aria-hidden="true" />

          {fresh && <NewInfo />}
          {fresh && <NewRadio />}

          {!bigName && !fresh && (
          <motion.div className="hero-role" {...rise(0.35)}>
            <span className="hero-kerb" aria-hidden="true" />
            <p className="hero-country">
              INDIA <img className="hero-flag" src="/images/flag-india.svg" alt="" />
            </p>
            <p className="hero-title">
              Product
              <br />
              Designer
            </p>
            <p className="hero-pitch">
              I find <b>UX problems</b> in everyday apps — and design <b>simple fixes</b> for them.
            </p>
            <p className="hero-pitch-meta">
              <span className="hero-open">
                <i aria-hidden="true" />
                <b>Available</b>
                <span>Product design roles</span>
              </span>
              <span className="hero-tags">
                <span>B.Tech CSE &rsquo;26</span>
                <span>Pune, IN</span>
              </span>
            </p>
          </motion.div>
          )}

          {/* a race quietly running: onboard readout on the left, timing tower on the right */}
          {!bigName && !fresh && (
            <>
              <motion.div className="hero-live-hud" {...rise(0.55)}>
                <LiveHud />
              </motion.div>
              <motion.div className="hero-live-tower" {...rise(0.6)}>
                <LiveTower />
              </motion.div>

              <motion.h1 className="hero-name" {...rise(0.5)}>
                <span>Pratik</span>{' '}
                <span>Mahajan</span>
              </motion.h1>

              {/* driver spec, in timing-screen type */}
              <motion.dl className="hero-spec" {...rise(0.45)}>
                {SPEC.map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </motion.dl>
            </>
          )}

          {bigName && <NameHeroUI />}

          {!bigName && (
          <motion.div className={`hero-card hero-card--pad${race.running ? ' is-starting' : ''}`} {...rise(0.65)}>
            {/* START: the white pad. Hover turns it carbon and the five start bars light one by one;
                clicking runs the real start (five lights, lights out, go) */}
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
              <span className="hp-a" aria-hidden="true">
                A
              </span>
              <span className="hp-bars" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((i) => (
                  <i key={i} className={race.lit >= i ? 'on' : undefined} style={{ '--i': i }} />
                ))}
              </span>
            </Link>
            <p className="hero-key" aria-hidden="true">
              {race.running ? (
                'Lights out and away we go…'
              ) : (
                <>
                  or press <kbd>Enter ⏎</kbd>
                </>
              )}
            </p>
          </motion.div>
          )}
          {/* after START in the page, so hovering START can colour the bump (sibling rule) */}
          {fresh && <NewDock />}
        </div>
        {fresh && <NewIntro />}
      </section>
    </div>
  )
}

