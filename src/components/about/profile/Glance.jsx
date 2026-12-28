import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { season } from '../../../data/content.js'
import { profile } from '../../../data/about.js'

/*
  S1 · At a glance, as a driver's "season so far": the LinkedIn reach as the lead figure with its
  real weekly growth drawn as a telemetry line, then three smaller real figures. Nothing the hero
  already says (role, base, education). Figures from the résumé, LinkedIn and Instagram insights
  (see src/data/aboutStory.js and src/data/content.js).
*/

const LEAD = { k: 'On LinkedIn', v: '2M+', s: 'impressions on my UX breakdowns of everyday apps' }
const SIDE = [
  { k: 'On Instagram', v: '2.8M+', s: 'views on design & AI reels' },
  { k: 'Team led', v: '140+', s: 'Alumni & outreach council' },
  { k: 'New followers', v: season.totals.find((t) => t.label === 'New followers')?.value || '+6.8K', s: 'on LinkedIn this season' },
]

// in view once → true
function useSeen(ref) {
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.__capture) return setSeen(true)
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setSeen(true), io.disconnect()), { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [ref])
  return seen
}

// "2M+" / "+6.8K" / "140+": counts the number part up once `go`, then shows the exact text
function Count({ text, go, ms = 1400 }) {
  const reduce = useReducedMotion()
  const m = text.match(/^([^\d]*)([\d.]+)(.*)$/)
  const [shown, setShown] = useState(reduce || !m ? text : `${m[1]}0${m[3]}`)
  useEffect(() => {
    if (!go || reduce || !m) return setShown(text)
    const target = parseFloat(m[2])
    const dec = (m[2].split('.')[1] || '').length
    let raf
    const t0 = performance.now()
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / ms)
      const e = 1 - Math.pow(1 - p, 3)
      setShown(`${m[1]}${(Math.floor(target * e * 10 ** dec) / 10 ** dec).toFixed(dec)}${m[3]}`)
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [go]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <span className="gl-fig">
      <span className="gl-fig-ghost" aria-hidden="true">
        {text}
      </span>
      <span className="gl-fig-now" aria-hidden="true">
        {shown}
      </span>
      <span className="sr-only">{text}</span>
    </span>
  )
}

// the running total of weekly impressions, as an SVG trace (shape only: no axis values)
function Trace({ go }) {
  const W = 600
  const H = 120
  let run = 0
  const sums = season.weekly.map((w) => (run += w))
  const max = sums[sums.length - 1]
  const pts = sums.map((v, i) => [(i / (sums.length - 1)) * W, H - 6 - (v / max) * (H - 18)])
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
  const [lx, ly] = pts[pts.length - 1]
  return (
    <div className={`gl-trace${go ? ' is-on' : ''}`} aria-hidden="true">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} className="gl-grid" x1="0" x2={W} y1={H * f} y2={H * f} />
        ))}
        <path className="gl-area" d={`${d} L${W} ${H} L0 ${H} Z`} />
        <path className="gl-line" d={d} pathLength="1" />
      </svg>
      <span className="gl-dot" style={{ left: `${(lx / W) * 100}%`, top: `${(ly / H) * 100}%` }} />
      <span className="gl-axis">
        <span>Week 1 · Jun ’26</span>
        <span>Week {season.weekly.length} · now</span>
      </span>
    </div>
  )
}

export default function Glance() {
  const ref = useRef(null)
  const go = useSeen(ref)
  return (
    <section className="prx-sec gl" aria-labelledby="prx-facts-title" ref={ref}>
      <h2 id="prx-facts-title" className="prx-kicker gl-kicker">
        At a glance
        <span className="gl-sub">Season so far</span>
      </h2>

      <div className="gl-grid-wrap">
        <div className={`gl-lead${go ? ' is-on' : ''}`}>
          <p className="gl-k">{LEAD.k}</p>
          <p className="gl-v gl-v--lead">
            <Count text={LEAD.v} go={go} ms={1800} />
          </p>
          <p className="gl-s">
            {LEAD.s} · {season.totals.find((t) => t.label === 'Posts')?.value} posts since June
          </p>
          <Trace go={go} />
        </div>

        <ul className="gl-side">
          {SIDE.map((f, i) => (
            <li key={f.k} className={go ? 'is-on' : ''} style={{ '--i': i }}>
              <p className="gl-k">{f.k}</p>
              <p className="gl-v">
                <Count text={f.v} go={go} ms={1200 + i * 200} />
              </p>
              <p className="gl-s">{f.s}</p>
            </li>
          ))}
        </ul>
      </div>

      <p className="gl-now">
        <span className="gl-now-dot" aria-hidden="true" />
        <span className="gl-k">Currently</span>
        {profile.now}
      </p>
    </section>
  )
}
