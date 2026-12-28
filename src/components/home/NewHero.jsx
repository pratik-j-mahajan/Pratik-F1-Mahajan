import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

/*
  Trial home (?home=new): the live red stage, faded 06, driver and START, with everything else
  cleared. Added: the name, big, behind the head; who I am on the left, the facts on the right,
  and a white base whose bump holds START. Earlier info layouts: design-concepts/landing-new/archive.
*/
const ease = [0.22, 1, 0.36, 1]

// the lights-out intro plays once per visit (add &intro to replay it); never with reduced motion
const Q = new URLSearchParams(window.location.search)
const INTRO = Q.has('intro') || !sessionStorage.getItem('nh-intro')
const INTRO_MS = 1500 // five lights 1s, hold, lights out
const after = INTRO ? INTRO_MS / 1000 : 0
const rise = (delay) => ({ initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, delay: delay + after, ease } })

const FACTS = [
  { k: 'Based in', v: 'Pune, India' },
  { k: 'Education', v: 'B.Tech CSE ’26 · VIIT' },
]

export function NewName() {
  return (
    <motion.p
      className="nh-name"
      aria-hidden="true"
      initial={{ opacity: 0, scale: 1.12 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.55, delay: after + 0.05, ease }}
    >
      <span>Pratik</span> <span>Mahajan</span>
    </motion.p>
  )
}

const Open = () => (
  <span className="nh-open">
    <i aria-hidden="true" />
    Available for product design roles
  </span>
)

// 2 · both sides of the driver, like a broadcast graphic: who + love on the left, facts on the right above START
function Sides() {
  return (
    <>
      <motion.div className="nh-info nh-info--2l" {...rise(0.4)}>
        <h1 className="nh-role">Product designer</h1>
        <p className="nh-love">I love finding where people get stuck in everyday apps, and fixing it.</p>
        <dl className="nh-facts nh-phone">
          {FACTS.map((f) => (
            <div key={f.k}>
              <dt>{f.k}</dt>
              <dd>{f.v}</dd>
            </div>
          ))}
        </dl>
        <Open />
      </motion.div>
      <motion.dl className="nh-info nh-info--2r nh-facts" {...rise(0.5)}>
        {FACTS.map((f) => (
          <div key={f.k}>
            <dt>{f.k}</dt>
            <dd>{f.v}</dd>
          </div>
        ))}
      </motion.dl>
    </>
  )
}

// the white base along the bottom, with a smooth bump on the right where START sits
export function NewDock() {
  return (
    <div className="nh-dock" aria-hidden="true">
      <svg className="nh-curve" viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d="M0 100 C48 100 52 0 100 0 L100 100 Z" />
        <path className="nh-curve-line" pathLength="1" d="M0 100 C48 100 52 0 100 0" />
      </svg>
      <span className="nh-bump" />
      <NewTicker />
    </div>
  )
}

// 1 · lights-out intro: five lights come on, go out, and the stage appears
export function NewIntro() {
  const reduce = useReducedMotion()
  const [lit, setLit] = useState(0)
  const [gone, setGone] = useState(!INTRO || reduce)
  useEffect(() => {
    if (gone) return
    sessionStorage.setItem('nh-intro', '1')
    const t = [1, 2, 3, 4, 5].map((i) => setTimeout(() => setLit(i), i * 190))
    t.push(setTimeout(() => setLit(0), 1250), setTimeout(() => setGone(true), INTRO_MS))
    return () => t.forEach(clearTimeout)
  }, [gone])
  if (gone) return null
  return (
    <div className="nh-intro" aria-hidden="true">
      <div className="nh-gantry">
        {[0, 1, 2, 3, 4].map((i) => (
          <span key={i} className={i < lit ? 'on' : ''}>
            <i />
            <i />
          </span>
        ))}
      </div>
    </div>
  )
}

// 2 · the white base carries a live ticker of real facts
const TICK = ['Product designer', 'Pune, India', 'B.Tech CSE ’26', 'Open to product design roles', '2M+ LinkedIn impressions', '2.8M+ reel views', 'UI · UX · Visual design']
// the time in Pune, live (the one real "live" number on the page)
function PuneClock() {
  const fmt = () => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }).format(new Date())
  const [t, setT] = useState(fmt)
  useEffect(() => {
    const id = setInterval(() => setT(fmt()), 15000)
    return () => clearInterval(id)
  }, [])
  return (
    <span className="nh-clock">
      <b>Pune</b>
      <time>{t}</time>
      <i>IST</i>
    </span>
  )
}

export function NewTicker() {
  const line = TICK.map((t) => (
    <span key={t}>
      {t}
      <b aria-hidden="true" />
    </span>
  ))
  return (
    <div className="nh-ticker">
      <span className="nh-live">
        <i aria-hidden="true" />
        Live
      </span>
      <PuneClock />
      <div className="nh-roll">
        <div className="nh-track">
          {line}
          <span aria-hidden="true" className="nh-dup">{line}</span>
        </div>
      </div>
    </div>
  )
}

// 3 · team radio: pops in after a moment, says where to go, then leaves
export function NewRadio() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const a = setTimeout(() => setShow(true), (after + 2.2) * 1000)
    const b = setTimeout(() => setShow(false), (after + 11) * 1000)
    return () => [a, b].forEach(clearTimeout)
  }, [])
  return (
    <motion.div
      className="nh-radio"
      role="status"
      initial={false}
      animate={show ? { opacity: 1, x: 0 } : { opacity: 0, x: -16 }}
      transition={{ duration: 0.4, ease }}
    >
      <p className="nh-radio-top">
        <span>Team radio</span>
        <span className="nh-wave" aria-hidden="true">
          {Array.from({ length: 9 }, (_, i) => (
            <i key={i} style={{ '--i': i }} />
          ))}
        </span>
      </p>
      <p className="nh-radio-who">Pratik</p>
      <p className="nh-radio-say">“Box box. My work is this way.”</p>
    </motion.div>
  )
}

export function NewInfo() {
  return <Sides />
}
