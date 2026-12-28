import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion, useTransform } from 'framer-motion'
import useParallax from '../hooks/useParallax.js'
import { useRaceStart, warmMap } from './Home.jsx'
import '../styles/home-pro.css'

// Trial home (?home=pro), "Helmet off". Same nav, same driver photo, START in the live home's spot.
// The page opens like a driver introduction: the stage lights come up on the driver in his helmet,
// the name wipes on like an F1 TV graphic, then the helmet comes off. Point at START and the helmet
// goes back on while the five lights come up: you are about to race.

const SPEC = [
  ['Race no.', '06'],
  ['Base', 'Pune, IN'],
  ['Discipline', 'Product & UX'],
  ['Season', '2026'],
]

function usePuneTime() {
  const fmt = () =>
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date())
  const [t, setT] = useState(fmt)
  useEffect(() => {
    const id = setInterval(() => setT(fmt()), 15000)
    return () => clearInterval(id)
  }, [])
  return t
}

const ease = [0.22, 1, 0.36, 1]

// one line of the lower-third: a white bar wipes across, the words are there when it leaves
function WipeLine({ children, delay, reduce, className }) {
  if (reduce) return <span className={className}>{children}</span>
  return (
    <span className={`pro-wipe ${className || ''}`}>
      <motion.span
        className="pro-wipe-text"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.01, delay: delay + 0.22 }}
      >
        {children}
      </motion.span>
      <motion.i
        className="pro-wipe-bar"
        aria-hidden="true"
        initial={{ x: '-101%' }}
        animate={{ x: ['-101%', '0%', '0%', '101%'] }}
        transition={{ duration: 0.5, delay, times: [0, 0.44, 0.56, 1], ease: [0.7, 0, 0.3, 1] }}
      />
    </span>
  )
}

export default function HomePro() {
  const reduce = useReducedMotion()
  const parallax = useParallax(14)
  const race = useRaceStart()
  const time = usePuneTime()

  // on a full page load the site's red intro is still on screen when home mounts: start the show as it fades
  const [T0] = useState(() => (document.querySelector('.intro') ? 0.9 : 0))

  // the helmet: on at the start of the show, off once the lights are up, back on over START
  const [intro, setIntro] = useState(!reduce)
  const [ready, setReady] = useState(false)
  const helmetOn = intro || ready || race.running

  useEffect(() => {
    if (reduce) return
    const t = setTimeout(() => setIntro(false), (T0 + 1.6) * 1000)
    return () => clearTimeout(t)
  }, [reduce, T0])

  // depth: the driver turns a touch toward the pointer and drifts less than the wall behind him
  const driverX = useTransform(parallax.x, (v) => v * 0.4)
  const driverY = useTransform(parallax.y, (v) => v * 0.4)
  const tiltY = useTransform(parallax.x, (v) => v * -0.18)
  const tiltX = useTransform(parallax.y, (v) => v * 0.12)
  const numberX = useTransform(parallax.x, (v) => v * 1.4)

  const enter = (delay, y = 14) =>
    reduce ? {} : { initial: { opacity: 0, y }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5, delay, ease } }

  useEffect(() => {
    const t = setTimeout(() => warmMap('low'), 2200)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Enter' || e.target.closest?.('a, button, input, textarea')) return
      e.preventDefault()
      race.start()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [race])

  return (
    <div className={`home home--pro${helmetOn ? ' is-helmet' : ''}${race.running ? ' is-racing' : ''}`}>
      <section className="hero pro" onMouseMove={parallax.onMouseMove} onMouseLeave={parallax.onMouseLeave}>
        <div className="hero-stage pro-stage">
          {/* the set: deep red room, one key light behind the driver, a slow sheen, grain */}
          <motion.div className="pro-set" aria-hidden="true" style={{ x: parallax.x, y: parallax.y }}>
            <span className="pro-room" />
            <span className="pro-key" />
            <span className="pro-sheen" />
            <span className="pro-grain" />
          </motion.div>

          <motion.p
            className="pro-number"
            aria-hidden="true"
            style={{ x: numberX, y: parallax.y }}
            {...(reduce ? {} : { initial: { opacity: 0, scale: 1.08 }, animate: { opacity: 1, scale: 1 }, transition: { duration: 1.4, delay: T0 + 0.1, ease } })}
          >
            06
          </motion.p>

          <motion.div className="hero-driver pro-driver" style={{ x: driverX, y: driverY, rotateY: tiltY, rotateX: tiltX }}>
            <motion.div
              className="pro-driver-inner"
              {...(reduce ? {} : { initial: { opacity: 0, scale: 1.04, y: 14 }, animate: { opacity: 1, scale: 1, y: 0 }, transition: { duration: 1.1, delay: T0, ease } })}
            >
              <img className="pro-face" src="/images/driver.webp" alt="Pratik Mahajan in a race suit" fetchPriority="high" />
              <img className="pro-helmet" src="/images/home-helmet-on.webp" alt="" aria-hidden="true" fetchPriority="high" />
            </motion.div>
          </motion.div>

          <span className="pro-floor" aria-hidden="true" />

          {/* lights up: the stage starts dark and the room fills in */}
          {!reduce && (
            <motion.span
              className="pro-dim"
              aria-hidden="true"
              initial={{ opacity: 1 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 1.1, delay: T0 + 0.15, ease: [0.4, 0, 0.2, 1] }}
            />
          )}

          <motion.div className="pro-brief" {...enter(T0 + 0.9)}>
            <p className="pro-meta">
              <img src="/images/flag-india.svg" alt="" />
              <span>India</span>
              <span className="pro-sep" aria-hidden="true" />
              <span>
                Pune <time>{time}</time> IST
              </span>
            </p>
            <p className="pro-pitch">
              I find <b>UX problems</b> in everyday apps and design <b>simple fixes</b> for them.
            </p>
            <p className="pro-status">
              <span className="pro-open">
                <i aria-hidden="true" />
                Open to product design roles
              </span>
              <span className="pro-sep" aria-hidden="true" />
              <span>B.Tech CSE &rsquo;26</span>
            </p>
          </motion.div>

          <motion.dl className="pro-spec" {...enter(T0 + 0.92)}>
            {SPEC.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </motion.dl>

          {/* the lower-third, F1 TV style: number plate, name, role */}
          <div className="pro-lower">
            <h1 className="pro-name">
              <WipeLine delay={T0 + 0.55} reduce={reduce}>
                Pratik
              </WipeLine>
              <WipeLine delay={T0 + 0.62} reduce={reduce}>
                Mahajan
              </WipeLine>
            </h1>
            <motion.p className="pro-role" {...enter(T0 + 0.95, 8)}>
              <span className="pro-tab" aria-hidden="true">
                06
              </span>
              Product Designer
            </motion.p>
          </div>

          {/* START: same markup, size and position as the live home. Pointing at it puts the helmet on. */}
          <motion.div
            className={`hero-card pro-card${race.running ? ' is-starting' : ''}`}
            onPointerEnter={() => setReady(true)}
            onPointerLeave={() => setReady(false)}
            onFocus={() => setReady(true)}
            onBlur={() => setReady(false)}
            {...enter(T0 + 1, 10)}
          >
            <span className="hero-lights" aria-hidden="true">
              {Array.from({ length: 5 }, (_, i) => (
                <i key={i} style={{ '--i': i }} className={i < race.lit ? 'is-on' : undefined} />
              ))}
            </span>
            <Link
              to="/map"
              className="hero-start"
              aria-label="Start: open the circuit map"
              onPointerEnter={() => warmMap('high')}
              onFocus={() => warmMap('high')}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
                e.preventDefault()
                race.start()
              }}
            >
              <span className="hero-card-bg" />
              <img className="hero-card-logo" src="/images/f1-logo-white-v2.svg" alt="" />
              <span className="hero-start-label">Start</span>
            </Link>
            <p className="hero-key pro-key-hint" aria-hidden="true">
              {race.running ? (
                'Lights out and away we go'
              ) : ready ? (
                'Helmet on. Ready to race'
              ) : (
                <>
                  or press <kbd>Enter</kbd>
                </>
              )}
            </p>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
