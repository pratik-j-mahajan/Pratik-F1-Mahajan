import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import '../styles/home-clash.css'

/*
  Trial home (?home=clash): game key-art. A bright, code-drawn stadium under floodlights, the driver
  in front of a simple 06, and a red HUD bar along the bottom that carries the driver stats and a
  console-style START (lights sequence, then the map). The main home is untouched.
*/

const STATS = [
  ['Role', 'Product designer'],
  ['Focus', 'UX · UI · Visual'],
  ['Base', 'Pune, India'],
]

export default function HomeClash() {
  const navigate = useNavigate()
  const rootRef = useRef(null)
  const [ready, setReady] = useState(false)
  const [lit, setLit] = useState(0)
  const [running, setRunning] = useState(false)
  const reduce = useRef(false)

  useEffect(() => {
    reduce.current = matchMedia('(prefers-reduced-motion: reduce)').matches
    let alive = true
    document.fonts?.ready.then(() => alive && setTimeout(() => setReady(true), reduce.current ? 0 : 60))
    return () => {
      alive = false
    }
  }, [])

  // depth: stadium, 06 and driver drift at different speeds with the pointer
  useEffect(() => {
    if (reduce.current || !matchMedia('(pointer: fine)').matches) return
    const el = rootRef.current
    let tx = 0, ty = 0, x = 0, y = 0, raf
    const move = (e) => {
      tx = e.clientX / innerWidth - 0.5
      ty = e.clientY / innerHeight - 0.5
    }
    const loop = () => {
      x += (tx - x) * 0.06
      y += (ty - y) * 0.06
      el.style.setProperty('--px', x.toFixed(4))
      el.style.setProperty('--py', y.toFixed(4))
      raf = requestAnimationFrame(loop)
    }
    addEventListener('pointermove', move)
    loop()
    return () => {
      removeEventListener('pointermove', move)
      cancelAnimationFrame(raf)
    }
  }, [])

  const start = useCallback(() => {
    if (running) return
    if (reduce.current) return navigate('/map')
    setRunning(true)
    for (let i = 1; i <= 5; i++) setTimeout(() => setLit(i), i * 110)
    setTimeout(() => setLit(0), 5 * 110 + 160)
    setTimeout(() => navigate('/map'), 5 * 110 + 300)
  }, [running, navigate])

  useEffect(() => {
    const key = (e) => {
      if (e.key === 'Enter' && (document.activeElement === document.body || !document.activeElement)) start()
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [start])

  return (
    <div ref={rootRef} className={`cl${ready ? ' is-ready' : ''}${running ? ' is-starting' : ''}`}>
      <div className="cl-stadium" aria-hidden="true">
        <div className="cl-glow" />
        <div className="cl-rays" />
        <div className="cl-stand cl-stand--l"><i className="cl-roof" /><i className="cl-crowd" /></div>
        <div className="cl-stand cl-stand--r"><i className="cl-roof" /><i className="cl-crowd" /></div>
        <div className="cl-floods">
          {Array.from({ length: 14 }, (_, i) => (
            <i key={i} style={{ '--i': i }} />
          ))}
        </div>
        <div className="cl-floor" />
        <span className="cl-slash cl-slash--l"><i /><i /></span>
        <span className="cl-slash cl-slash--r"><i /><i /></span>
      </div>

      <header className="cl-id">
        <h1 className="cl-name" aria-label="Pratik Mahajan">
          <span className="cl-line" aria-hidden="true"><span>Pratik</span></span>
          <span className="cl-line" aria-hidden="true"><span>Mahajan</span></span>
        </h1>
        <p className="cl-intro">I find UX problems in everyday apps, and design simple fixes for them.</p>
      </header>

      <div className="cl-art">
        <svg className="cl-06" viewBox="0 0 1000 820" aria-hidden="true">
          <defs>
            <linearGradient id="cl-navy" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0" stopColor="#101a3c" />
              <stop offset="1" stopColor="#1f3170" />
            </linearGradient>
            <clipPath id="cl-num">
              <text x="500" y="640" textAnchor="middle" className="cl-06-text">06</text>
            </clipPath>
          </defs>
          <g className="cl-shards">
            <polygon className="cl-shard" style={{ '--i': 0 }} points="640,10 840,10 580,370 380,370" fill="#cfd6e1" />
            <polygon className="cl-shard" style={{ '--i': 1 }} points="150,740 440,740 415,790 125,790" fill="#1e3cff" />
            <polygon className="cl-shard" style={{ '--i': 2 }} points="540,712 900,712 875,756 515,756" fill="#ffc906" />
          </g>
          <g className="cl-num">
            <g clipPath="url(#cl-num)">
              <rect width="1000" height="820" fill="url(#cl-navy)" />
              <polygon points="0,700 1000,40 1000,110 0,770" fill="#e10600" />
            </g>
          </g>
        </svg>
        <img className="cl-driver" src="/images/driver.webp" alt="Pratik Mahajan in a race suit" width="1122" height="1402" />
      </div>

      {/* the red HUD bar */}
      <footer className="cl-hud">
        <span className="cl-hud-sheen" aria-hidden="true" />
        <div className="cl-badge">
          <span className="cl-badge-no" aria-label="Race number 06">06</span>
          <span className="cl-badge-status"><span className="cl-dot" aria-hidden="true" />Available for work</span>
        </div>
        <dl className="cl-stats">
          {STATS.map(([k, v], i) => (
            <div key={k} style={{ '--i': i }}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>

        <div className="cl-start-wrap">
          <span className="cl-lights" aria-hidden="true">
            {Array.from({ length: 5 }, (_, i) => (
              <i key={i} className={i < lit ? 'is-on' : undefined} />
            ))}
          </span>
          <Link
            to="/map"
            className="cl-start"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
              e.preventDefault()
              start()
            }}
          >
            <span className="cl-start-plate" aria-hidden="true" />
            <span className="cl-start-label">{running ? 'Lights out' : 'Start'}</span>
            <span className="sr-only"> the portfolio tour</span>
            <span className="cl-chev" aria-hidden="true"><i /><i /><i /></span>
            <kbd className="cl-key" aria-hidden="true">Enter ↵</kbd>
          </Link>
        </div>
      </footer>
    </div>
  )
}
