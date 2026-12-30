import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useReducedMotion } from 'framer-motion'
import { profile } from '../../../data/about.js'
import { Rise } from '../../reveal.jsx'

/*
  About, first section — three takes, each built on one real F1 moment (trial: ?about=new&top=1..3,
  or &top=all to see them in a row). Calm pages, white space, one red; every fact is real.
    1 · Pit board    — the board the team holds over the pit wall, in its shorthand, with a plain
                       translation under it (MAH P06 DSGN · PUNE IST · +2M IMPR · BOX BOX OPEN)
    2 · The signing  — an official driver-signing announcement with a blank slot for the visitor's
                       team, the terms, and a signature
    3 · Photo finish — the real photo crossing the line, stretched like a photo-finish frame,
                       with the timing strip under it
    4 · Finish + board — 3 with the pit board from 1 held out over the streaks, its translation
                       running along the timing strip
  The five calmer takes from before are archived in design-concepts/about/calm-tops/archive.
*/

export const TOPS = { 1: 'Pit board', 2: 'The signing', 3: 'Photo finish', 4: 'Finish + board', 5: 'Driver intro', 6: 'Driver intro · red', 7: 'Pit board + terms', 8: 'Signed driver card', 9: 'Signed card · UX fixes' }

const PHOTO = profile.photo // real portrait: blue shirt, leaves
const RESUME = '/resume.pdf'

function useLocalTime(opts) {
  const fmt = useMemo(
    () => new Intl.DateTimeFormat('en-GB', { timeZone: profile.timeZone, hour: '2-digit', minute: '2-digit', hour12: false, ...opts }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )
  const [now, setNow] = useState(() => fmt.format(new Date()))
  useEffect(() => {
    const t = setInterval(() => setNow(fmt.format(new Date())), 10000)
    return () => clearInterval(t)
  }, [fmt])
  return now
}

function Tag({ children = '06' }) {
  return <span className="at-tag">{children}</span>
}

function Open({ children = 'Open to product design roles' }) {
  return (
    <span className="at-open">
      <i aria-hidden="true" />
      {children}
    </span>
  )
}

function Actions({ hello = 'Say hello', noHello = false }) {
  return (
    <div className="at-actions">
      <a className="prx-btn prx-btn--solid" href={RESUME} download="Pratik-Mahajan-Resume.pdf">
        Download résumé
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M8 2v9M4 7.5 8 11.5 12 7.5M3 14h10" />
        </svg>
      </a>
      {!noHello && (
        <Link className="prx-btn" to="/contact">
          {hello} <span aria-hidden="true">→</span>
        </Link>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ 1 · Pit board */

// the pit board's messages, in the team's shorthand, with a plain translation; it moves on by itself,
// holds while pointed at, and the dots pick a message (and hold it)
function usePitBoard() {
  const reduce = useReducedMotion()
  const time = useLocalTime()
  const boards = [
    { rows: ['MAH', 'P06', 'DSGN'], say: 'Mahajan, car 06 — product designer.' },
    { rows: ['PUNE', 'IST', time.replace(':', '.')], say: `Based in Pune, India. It’s ${time} there right now.` },
    { rows: ['+2M', 'IMPR', 'LNKD'], say: 'His UX breakdowns have passed 2M impressions on LinkedIn.' },
    { rows: ['BOX', 'BOX', 'OPEN'], say: 'Box, box: he’s open to product design roles. Come in.' },
  ]
  const [i, setI] = useState(0)
  const [hold, setHold] = useState(false)
  useEffect(() => {
    if (hold) return
    const t = setInterval(() => setI((n) => (n + 1) % boards.length), reduce ? 6000 : 4200)
    return () => clearInterval(t)
  }, [hold, reduce, boards.length])
  return { boards, i, b: boards[i], setI, setHold }
}

function BoardFace({ pit, className = '' }) {
  const { b, i, setHold } = pit
  const hover = { onMouseEnter: () => setHold(true), onMouseLeave: () => setHold(false), 'aria-hidden': 'true' }
  const look = (className.match(/bd--(\d+)/) || [])[1]
  // 9 · pit-wall notification, like a phone alert
  if (look === '9') return (
    <div className={`bx bx--nt ${className}`} {...hover}>
      <span className="bx-app"><img src="/images/f1-logo-white.svg" alt="" /></span>
      <span className="bx-body" key={i}><span className="bx-top"><b>Pit wall</b><span>now</span></span><span className="bx-txt">{b.say}</span></span>
    </div>
  )
  // 10 · die-cut sticker
  if (look === '10') return (
    <div className={`bx bx--st ${className}`} {...hover}>
      <span className="bx-stk" key={i}><small>06 · Mahajan</small>{b.rows.map((r) => <b key={r}>{r}</b>)}</span>
    </div>
  )
  // 13 · paddock pass ticket: red band, barcode stub
  if (look === '13') return (
    <div className={`bx bx--tk bx--t13 ${className}`} {...hover}>
      <span className="bx-tr" key={i}><span className="t-band">Paddock pass · 2026</span>{b.rows.map((r, ri) => <b key={r} className={ri === 1 ? 'is-red' : ''}>{r}</b>)}</span>
      <span className="bx-tl"><span className="t-bar" /><small>No. 06</small></span>
    </div>
  )
  // 14 · upright ticket: admit-one stub on top
  if (look === '14') return (
    <div className={`bx bx--t14 ${className}`} {...hover}>
      <span className="t-top"><small>Admit one</small><b>Car 06</b></span>
      <span className="t-main" key={i}>{b.rows.map((r, ri) => <b key={r} className={ri === 1 ? 'is-red' : ''}>{r}</b>)}<small>Grand Prix · Pune</small></span>
    </div>
  )
  // 15 · navy ticket with a red stub
  if (look === '15') return (
    <div className={`bx bx--tk bx--t15 ${className}`} {...hover}>
      <span className="bx-tl"><small>Car</small><b>06</b></span>
      <span className="bx-tr" key={i}><small>Pit board · Mahajan</small>{b.rows.map((r, ri) => <b key={r} className={ri === 1 ? 'is-red' : ''}>{r}</b>)}</span>
    </div>
  )
  // 16 · boarding-pass ticket
  if (look === '16') return (
    <div className={`bx bx--t16 ${className}`} {...hover}>
      <span className="t-hd"><b>06</b> Race pass</span>
      <span className="t-route" key={i}><span><small>From</small><b>PNQ</b><i>Pune</i></span><em>→</em><span><small>To</small><b>{b.rows[2]}</b><i>{b.rows[0]} · {b.rows[1]}</i></span></span>
      <span className="t-foot"><span><small>Driver</small>Mahajan</span><span><small>Seat</small>Product design</span></span>
    </div>
  )
  // 11 · race ticket stub
  if (look === '11') return (
    <div className={`bx bx--tk ${className}`} {...hover}>
      <span className="bx-tl"><small>Car</small><b>06</b></span>
      <span className="bx-tr" key={i}><small>Pit board</small>{b.rows.map((r, ri) => <b key={r} className={ri === 1 ? 'is-red' : ''}>{r}</b>)}</span>
    </div>
  )
  // 12 · mini sectors
  if (look === '12') return (
    <div className={`bx bx--ms ${className}`} {...hover}>
      <span className="bx-hd"><b>06</b> Mahajan</span>
      <span className="bx-secs">{b.rows.map((r, ri) => <span key={`${i}-${ri}`} style={{ '--d': `${ri * 0.1}s` }}><i>S{ri + 1}</i><b>{r}</b></span>)}</span>
    </div>
  )
  // 5 · broadcast lower third: one horizontal bar
  if (look === '5') return (
    <div className={`bx bx--lt ${className}`} {...hover}>
      <span className="bx-no">06</span>
      <span className="bx-main" key={i}><b>{b.rows[0]}</b><span>{b.rows.slice(1).map((r) => <em key={r}>{r}</em>)}</span></span>
    </div>
  )
  // 6 · timing tower: three rows with positions
  if (look === '6') return (
    <div className={`bx bx--tw ${className}`} {...hover}>
      <span className="bx-hd"><b>06</b> Mahajan · live</span>
      {b.rows.map((r, ri) => (
        <span key={`${i}-${ri}`} className="bx-row" style={{ '--d': `${ri * 0.08}s` }}><i>{ri + 1}</i><u />{r}</span>
      ))}
    </div>
  )
  // 7 · team radio: waveform + the message
  if (look === '7') return (
    <div className={`bx bx--rd ${className}`} {...hover}>
      <span className="bx-hd"><span className="bx-wave">{Array.from({ length: 9 }, (_, k) => <i key={k} style={{ '--k': k }} />)}</span>Team radio · car 06</span>
      <span className="bx-msg" key={i}>“{b.rows.join(' · ')}”</span>
    </div>
  )
  // 8 · split-flap: every letter on its own flap
  if (look === '8') return (
    <div className={`bx bx--sf ${className}`} {...hover}>
      {b.rows.map((r, ri) => (
        <span key={`${i}-${ri}`} className={`bx-line${ri === 1 ? ' is-red' : ''}`}>
          {[...r.padEnd(4, ' ')].slice(0, 4).map((ch, ci) => <i key={ci} style={{ '--d': `${ri * 0.1 + ci * 0.06}s` }}>{ch}</i>)}
        </span>
      ))}
    </div>
  )
  return (
    <div className={`at-pit-board ${className}`} onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} aria-hidden="true">
      <span className="at-pit-plate">
        <b>06</b> Mahajan
      </span>
      {b.rows.map((r, ri) => (
        <span key={`${i}-${ri}`} className={`at-pit-row${ri === 1 ? ' is-red' : ''}`}>
          {[...r].map((ch, ci) => (
            <i key={ci} style={{ '--d': `${ri * 0.12 + ci * 0.05}s` }}>
              {ch}
            </i>
          ))}
        </span>
      ))}
    </div>
  )
}

function BoardDots({ pit }) {
  const { boards, i, setI, setHold } = pit
  return (
    <div
      className="at-pit-dots"
      role="group"
      aria-label="Pit board messages"
      onFocus={() => setHold(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setHold(false)}
    >
      {boards.map((_, n) => (
        <button
          key={n}
          type="button"
          aria-label={`Message ${n + 1}`}
          aria-pressed={n === i}
          onClick={() => {
            setI(n)
            setHold(true)
          }}
        />
      ))}
    </div>
  )
}

function PitBoard() {
  const pit = usePitBoard()
  const { b, i } = pit

  return (
    <section className="at at--pit" aria-label="About Pratik">
      <div className="at-pit-copy">
        <Rise as="p" className="at-kicker at-lbl" play delay={0.05}>
          <Tag /> From the pit wall
        </Rise>
        <Rise as="h1" className="at-pit-name" play delay={0.1}>
          <span>Pratik</span>
          <span>Mahajan</span>
        </Rise>
        <Rise as="p" className="at-lead" play delay={0.18}>
          Product designer in Pune. I find where people get stuck in everyday apps, then design the simple fix.
        </Rise>
        <Rise className="at-pit-foot" play delay={0.26}>
          <Open />
          <Actions />
        </Rise>
      </div>

      <Rise className="at-pit-stage" play delay={0.12}>
        <img className="at-pit-photo" src={PHOTO} alt="Pratik Mahajan" width="540" height="720" />
        <BoardFace pit={pit} />
        <div className="at-pit-say">
          <span className="at-lbl">Translation</span>
          <p key={i}>{b.say}</p>
          <BoardDots pit={pit} />
        </div>
      </Rise>
    </section>
  )
}

/* ------------------------------------------------------------------ 2 · The signing */

const TEAMS = ['Your team', 'Your studio', 'Your startup', 'Your product']

function Signing() {
  const reduce = useReducedMotion()
  const date = useLocalTime({ hour: undefined, minute: undefined, day: 'numeric', month: 'long', year: 'numeric' })
  const [n, setN] = useState(0)
  useEffect(() => {
    if (reduce) return
    const t = setInterval(() => setN((x) => (x + 1) % TEAMS.length), 2400)
    return () => clearInterval(t)
  }, [reduce])
  const terms = [
    ['Role', 'Product designer'],
    ['Base', 'Pune, India · remote or on-site'],
    ['Available', 'Now'],
    ['Education', 'B.Tech CSE ’26, VIIT'],
  ]
  return (
    <section className="at at--sign" aria-label="About Pratik">
      <Rise className="at-sign-top" play delay={0.05}>
        <span className="at-kicker at-lbl">
          <Tag>Official</Tag> Driver market · Season 2027
        </span>
        <span className="at-lbl">Pune · {date}</span>
      </Rise>

      <Rise as="h1" className="at-sign-title" play delay={0.1}>
        <span>Pratik Mahajan</span>
        <span>
          joins{' '}
          <Link className="at-slot" to="/contact" aria-label="Your team — get in touch">
            {TEAMS.map((t) => (
              <span key={t} className="at-slot-ghost" aria-hidden="true">
                {t}
              </span>
            ))}
            <span key={n} className="at-slot-now">
              {TEAMS[n]}
            </span>
          </Link>{' '}
          for 2027
        </span>
      </Rise>

      <div className="at-sign-body">
        <div>
          <Rise as="dl" className="at-sign-terms" play delay={0.2}>
            {terms.map(([k, v]) => (
              <div key={k}>
                <dt className="at-lbl">{k}</dt>
                <dd>{k === 'Available' ? <Open>{v} — product design roles</Open> : v}</dd>
              </div>
            ))}
          </Rise>
          <Rise className="at-sign-sig" play delay={0.3}>
            <div className="at-sign-line">
              <span className="at-sign-mark">
                <span className="at-sig" aria-label="Signed, Pratik">
                  Pratik
                </span>
              </span>
              <span className="at-lbl">Pratik Mahajan · No. 06</span>
            </div>
            <div className="at-sign-line at-sign-line--blank">
              <span className="at-sign-mark">
                <span className="at-sign-x" aria-hidden="true">
                  ×
                </span>
              </span>
              <span className="at-lbl">Your signature</span>
            </div>
          </Rise>
          <Rise play delay={0.38}>
            <Actions hello="Countersign — say hello" />
          </Rise>
        </div>
        <Rise as="figure" className="at-sign-photo" play delay={0.16}>
          <img src="/images/about/pratik-dark.webp" alt="Pratik Mahajan" width="1214" height="1521" />
        </Rise>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ 3 · Photo finish */

function PhotoFinish() {
  const time = useLocalTime({ second: '2-digit' })
  return (
    <section className="at at--finish" aria-label="About Pratik">
      <div className="at-fin-head">
        <div>
          <Rise as="p" className="at-kicker at-lbl" play delay={0.05}>
            <Tag /> Photo finish
          </Rise>
          <Rise as="h1" className="at-fin-name" play delay={0.1}>
            Pratik Mahajan
          </Rise>
        </div>
        <Rise className="at-fin-side" play delay={0.2}>
          <p className="at-lead">Product designer in Pune. I find where people get stuck in everyday apps, then design the simple fix.</p>
          <Open />
          <Actions />
        </Rise>
      </div>

      <figure className="at-fin-frame">
        <img src="/images/about/photo-finish.webp" alt="Pratik Mahajan, crossing the line" width="2618" height="1197" />
        <span className="at-fin-line" aria-hidden="true">
          <b>Finish</b>
        </span>
        <figcaption className="at-fin-strip">
          <span className="at-fin-ticks" aria-hidden="true" />
          <span className="at-lbl">Pune, India</span>
          <span className="at-lbl at-fin-time">{time} IST</span>
          <span className="at-lbl">No. 06 · Product designer</span>
        </figcaption>
      </figure>
    </section>
  )
}

/* ------------------------------------------------------------------ 4 · Finish + board (3 with 1) */

function FinishBoard() {
  const time = useLocalTime({ second: '2-digit' })
  const pit = usePitBoard()
  const { b, i } = pit
  return (
    <section className="at at--finish at--fb" aria-label="About Pratik">
      <div className="at-fin-head">
        <div>
          <Rise as="p" className="at-kicker at-lbl" play delay={0.05}>
            <Tag /> Photo finish
          </Rise>
          <Rise as="h1" className="at-fin-name" play delay={0.1}>
            Pratik <span>Mahajan</span>
          </Rise>
        </div>
        <Rise className="at-fin-side" play delay={0.2}>
          <p className="at-fb-role">
            Product <span>designer</span>
          </p>
          <p className="at-lead">I find where people get stuck in everyday apps, then design the simple fix. Based in Pune.</p>
          <Open />
          <Actions />
        </Rise>
      </div>

      <figure className="at-fin-frame">
        <div className="at-fb-layers">
          <img className="at-fb-streaks" src="/images/about/photo-finish-streaks.webp" alt="" width="2618" height="1197" />
          <img className="at-fb-person" src="/images/about/photo-finish-person.webp" alt="Pratik Mahajan, crossing the line" width="2618" height="1197" />
        </div>
        <span className="at-fin-line" aria-hidden="true">
          <b>Finish</b>
        </span>
        <BoardFace pit={pit} className="at-fb-board" />
        <figcaption className="at-fin-strip">
          <span className="at-fin-ticks" aria-hidden="true" />
          <span className="at-fb-say">
            <span className="at-lbl">Pit board</span>
            <span key={i}>{b.say}</span>
          </span>
          <span className="at-lbl at-fin-time">{time} IST</span>
          <BoardDots pit={pit} />
        </figcaption>
      </figure>
    </section>
  )
}

/* ------------------------------------------------------------------ 5/6 · Driver intro
   The broadcast moment a driver is introduced: what he does, set as big as the page allows,
   him standing in front of it, one name strap. A red timing beam passes through the letters. */

function DriverIntro({ red = false }) {
  const time = useLocalTime()
  return (
    <section className={`at at--di${red ? ' at--di-red' : ''}`} aria-label="About Pratik">
      <p className="at-di-top at-lbl">
        <Open />
        <span className="at-di-loc">Pune, India · {time} IST</span>
      </p>

      <div className="at-di-stage">
        <h1 className="at-di-role">
          <span className="at-di-line">
            <span>Product</span>
          </span>{' '}
          <span className="at-di-line">
            <span>Designer</span>
          </span>
          {/* the timing beam: the same words in red, shown only inside a moving band */}
          <span className="at-di-beam" aria-hidden="true">
            <span className="at-di-line">
              <span>Product</span>
            </span>
            <span className="at-di-line">
              <span>Designer</span>
            </span>
          </span>
        </h1>
        <img className="at-di-me" src="/images/about/pratik-dark.webp" alt="Pratik Mahajan" width="1214" height="1521" />
      </div>

      <div className="at-di-foot">
        <div className="at-di-strap">
          <span className="at-di-num">06</span>
          <span className="at-di-id">
            <b>Pratik Mahajan</b>
            <span>I find where people get stuck in everyday apps, then design the simple fix.</span>
          </span>
        </div>
        <Actions />
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ 7 · Pit board + terms
   1's pit board, now held in front of the black-shirt cutout (he breaks out of a quiet panel),
   with the plain facts from 2 set as a small terms grid under the name. */

const PIT_TERMS = [
  ['Role', 'Product designer'],
  ['Base', 'Pune · remote or on-site'],
  ['Available', 'Now'],
  ['Education', 'B.Tech CSE ’26, VIIT'],
]

function PitTerms() {
  const pit = usePitBoard()
  const { b, i } = pit
  return (
    <section className="at at--pt" aria-label="About Pratik">
      <div className="at-pt-copy">
        <Rise as="p" className="at-kicker at-lbl" play delay={0.05}>
          <Tag /> From the pit wall
        </Rise>
        <Rise as="h1" className="at-pit-name at-pt-name" play delay={0.1}>
          <span>Pratik</span>
          <span>Mahajan</span>
        </Rise>
        <Rise as="p" className="at-lead" play delay={0.16}>
          I find where people get stuck in everyday apps, then design the simple fix.
        </Rise>
        <Rise as="dl" className="at-sign-terms at-pt-terms" play delay={0.22}>
          {PIT_TERMS.map(([k, v]) => (
            <div key={k}>
              <dt className="at-lbl">{k}</dt>
              <dd>{k === 'Available' ? <Open>{v} — product design roles</Open> : v}</dd>
            </div>
          ))}
        </Rise>
        <Rise play delay={0.3}>
          <Actions />
        </Rise>
      </div>

      <Rise className="at-pt-stage" play delay={0.12}>
        <div className="at-pt-panel" aria-hidden="true" />
        <img className="at-pt-me" src="/images/about/pratik-dark.webp" alt="Pratik Mahajan" width="1214" height="1521" />
        <BoardFace pit={pit} className="at-pt-board" />
        <div className="at-pit-say at-pt-say">
          <span className="at-lbl">Translation</span>
          <p key={i}>{b.say}</p>
          <BoardDots pit={pit} />
        </div>
      </Rise>
    </section>
  )
}

/* ------------------------------------------------------------------ 8 · Signed driver card
   7, turned into the card a driver signs for fans: F1 red, a huge 06 behind him, his signature
   written across it, the pit board held in front. The card tilts toward the pointer, and the
   layers sit at different depths. On the left, between the facts and the buttons: the signing row. */

// pointer tilt: writes --rx/--ry (degrees) on the element, eased; off for touch and reduced motion
function useTilt(max = 7) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  useEffect(() => {
    const el = ref.current
    if (!el || reduce || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    let raf = 0
    let tx = 0, ty = 0, x = 0, y = 0
    const step = () => {
      x += (tx - x) * 0.09
      y += (ty - y) * 0.09
      el.style.setProperty('--ry', `${(x * max).toFixed(2)}deg`)
      el.style.setProperty('--rx', `${(-y * max).toFixed(2)}deg`)
      el.style.setProperty('--px', x.toFixed(3))
      el.style.setProperty('--py', y.toFixed(3))
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.001 ? requestAnimationFrame(step) : 0
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(step) }
    const move = (e) => {
      const r = el.getBoundingClientRect()
      tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1))
      ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1))
      kick()
    }
    const leave = () => { tx = 0; ty = 0; kick() }
    const zone = el.closest('section') || el
    zone.addEventListener('pointermove', move)
    zone.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(raf)
      zone.removeEventListener('pointermove', move)
      zone.removeEventListener('pointerleave', leave)
    }
  }, [reduce, max])
  return ref
}

function SignedCard() {
  const pit = usePitBoard()
  const { b, i } = pit
  const tilt = useTilt()
  return (
    <section className="at at--sc" aria-label="About Pratik">
      <div className="at-sc-copy">
        <Rise as="p" className="at-kicker at-lbl" play delay={0.05}>
          <Tag /> From the pit wall
        </Rise>
        <Rise as="h1" className="at-pit-name at-sc-name" play delay={0.1}>
          <span>Pratik</span>
          <span>Mahajan</span>
        </Rise>
        <Rise as="p" className="at-lead" play delay={0.16}>
          Product designer. I find where people get stuck in everyday apps, then design the simple fix.
        </Rise>
        <Rise as="dl" className="at-sign-terms at-sc-terms" play delay={0.22}>
          {PIT_TERMS.map(([k, v]) => (
            <div key={k}>
              <dt className="at-lbl">{k}</dt>
              <dd>{k === 'Available' ? <Open>{v} — product design roles</Open> : v}</dd>
            </div>
          ))}
        </Rise>
        <Rise className="at-sign-sig at-sc-sig" play delay={0.28}>
          <div className="at-sign-line">
            <span className="at-sign-mark">
              <span className="at-sig" aria-label="Signed, Pratik">
                Pratik
              </span>
            </span>
            <span className="at-lbl">Pratik Mahajan · No. 06</span>
          </div>
          <Link className="at-sign-line at-sign-line--blank at-sc-you" to="/contact">
            <span className="at-sign-mark">
              <span className="at-sign-x" aria-hidden="true">
                ×
              </span>
              <span className="at-sc-you-hint">Countersign →</span>
            </span>
            <span className="at-lbl">Your signature</span>
          </Link>
        </Rise>
        <Rise play delay={0.34}>
          <Actions />
        </Rise>
      </div>

      <div className="at-sc-stage">
        <div className="at-sc-tilt" ref={tilt}>
          <div className="at-sc-card">
            <span className="at-sc-clip" aria-hidden="true">
              <span className="at-sc-num">06</span>
            </span>
            <img className="at-sc-me" src="/images/about/pratik-dark.webp" alt="Pratik Mahajan" width="1214" height="1521" />
            <span className="at-sc-autograph" aria-hidden="true">
              Pratik
            </span>
          </div>
          <BoardFace pit={pit} className="at-sc-board" />
        </div>
        <div className="at-pit-say at-sc-say">
          <span className="at-lbl">Translation</span>
          <p key={i}>{b.say}</p>
          <BoardDots pit={pit} />
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ 9 · Signed card, with the UX review applied
   - the role sits big under the name (who + what in 3 seconds)
   - the facts here are only base, education, availability (the proof moves to At a glance)
   - one hello action: the countersign line; no separate Say hello button beside it
   - phones: name, role, résumé first, then the card, then the facts
   - base and education live in At a glance only; the board pauses for keyboard focus too */

const UX_TERMS = [
  ['Base', 'Pune, India · remote or on\u2011site'],
  ['Education', 'B.Tech CSE ’26, VIIT'],
  ['Available', 'Now'],
]


// trial switches (?card, ?right, ?board, ?left) only work on localhost; the live site always shows the final design
const trial = (k) => (import.meta.env.DEV ? new URLSearchParams(window.location.search).get(k) : null)

// trial card designs for the light driver card: /about?card=1..6 (local exploration only)
const CARD = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18'].includes(trial('card'))
  ? trial('card') : null
function CardDecor({ c }) {
  if (c === '13') return (<>
    <span className="cm-no">06</span>
    <span className="cm-strip"><b>Pratik Mahajan</b><i>Product designer</i></span>
  </>)
  if (c === '14') return (<>
    <span className="cm-big">06</span>
    <span className="cm-cap"><b>Pratik Mahajan</b><i>Product designer · Pune, India</i></span>
  </>)
  if (c === '15') return (<>
    <span className="cm-band" />
    <span className="cm-strip"><b>Pratik Mahajan</b><i>No. 06 · Product designer</i></span>
  </>)
  if (c === '16') return (<>
    <span className="cm-halo" />
    <span className="cm-strip"><b><em>06</em> Pratik Mahajan</b><i>Product designer</i></span>
  </>)
  if (c === '17') return (<>
    <span className="cm-ok">Verified driver</span>
    <span className="cm-facts"><span><i>Role</i><b>Product designer</b></span><span><i>Studied</i><b>B.Tech CSE ’26</b></span><span><i>Status</i><b><u />Open to roles</b></span></span>
  </>)
  if (c === '18') return (<>
    <span className="cm-mat" />
    <span className="cm-under"><i>Pratik Mahajan · No. 06</i><i>Pune · 2026</i></span>
  </>)
  if (c === '7') return (<>
    <svg className="cd-helmet" viewBox="0 0 100 112" preserveAspectRatio="none"><path className="r" d="M-5 70 C 25 50, 55 95, 105 52 L 105 74 C 60 110, 30 66, -5 90 Z" /><path className="n" d="M-5 94 C 30 72, 60 112, 105 80 L 105 86 C 60 116, 30 78, -5 100 Z" /></svg>
    <span className="cd-hno">06</span>
    <span className="cd-hname">P. Mahajan</span>
  </>)
  if (c === '8') return (<>
    <span className="cd-nose" />
    <span className="cd-noseno">06</span>
    <span className="cd-spons"><i>Product design</i><i>UX · UI · Visual</i></span>
  </>)
  if (c === '9') return (<>
    <span className="cd-stitch" />
    <span className="cd-patch cd-patch--no"><b>06</b></span>
    <span className="cd-patch cd-patch--flag"><i /><i /><i /></span>
    <span className="cd-belt"><b>Pratik</b> Mahajan</span>
  </>)
  if (c === '10') return (<>
    <span className="cd-step"><b>1</b></span>
    <span className="cd-step cd-step--2"><b>2</b></span>
    <span className="cd-step cd-step--3"><b>3</b></span>
    <span className="cd-p1"><i>Classified</i><b>P1</b></span>
  </>)
  if (c === '11') return (<>
    <span className="cd-mast"><b>Grand Prix</b><i>Official programme · No. 06 · 2026</i></span>
    <span className="cd-lines"><i>Inside</i><b>The designer who fixes where people get stuck</b></span>
    <span className="cd-price">Pune · India</span>
  </>)
  if (c === '12') return (<>
    <span className="cd-check" />
    <span className="cd-fin"><i>Finish</i><b>Pratik Mahajan</b><em>06</em></span>
  </>)
  if (c === '1') return (<>
    <span className="cd-dots" />
    <span className="cd-flag">IND</span>
    <span className="cd-plate"><b>Pratik</b><b>Mahajan</b><i>Product designer · 2026</i></span>
  </>)
  if (c === '2') return (<>
    <span className="cd-word">MAHAJAN</span>
    <span className="cd-no">06</span>
    <span className="cd-side">Pratik Mahajan · Pune, India</span>
  </>)
  if (c === '3') return (<>
    <span className="cd-frame" />
    <span className="cd-badge"><b>06</b><i>No.</i></span>
    <span className="cd-slant"><b>Pratik Mahajan</b><i>Product designer</i></span>
    <span className="cd-chrome" />
  </>)
  if (c === '4') return (<>
    <span className="cd-hole" />
    <span className="cd-head"><b>Paddock</b><i>All access · 2026</i></span>
    <span className="cd-pass"><span><i>Name</i><b>Pratik Mahajan</b></span><span><i>Role</i><b>Product designer</b></span><span className="cd-bar" /></span>
  </>)
  if (c === '5') return (<>
    <span className="cd-grid" />
    <svg className="cd-line" viewBox="0 0 100 112" preserveAspectRatio="none"><path d="M-5 92 C 20 92, 22 60, 40 58 S 70 70, 74 40 S 90 12, 105 14" /></svg>
    <span className="cd-tel"><span><i>Sector</i><b>S1 · UX</b></span><span><i>Sector</i><b>S2 · UI</b></span><span><i>Sector</i><b>S3 · Visual</b></span></span>
    <span className="cd-tag">Live · car 06</span>
  </>)
  return (<>
    <span className="cd-ring" />
    <span className="cd-ring cd-ring--2" />
    <span className="cd-arc">Product design · UX · UI · Visual · Product design · UX · UI · Visual ·</span>
    <span className="cd-name6"><b>06</b> Pratik Mahajan</span>
  </>)
}

// trial right sides (local exploration only): /about?right=1..4
const RIGHT = ['1', '2', '3', '4'].includes(trial('right'))
  ? trial('right') : null
const CUT = '/images/content/pratik-blue-cut-clean.webp'
function RightAlt({ r }) {
  if (r === '1') return (
    <div className="rt rt--arch">
      <div className="rt-arch"><img src={CUT} alt="Pratik Mahajan" width="1190" height="1497" /></div>
      <div className="rt-cap"><span><i className="rt-dot" />Open to product design roles</span><span>2026 season</span></div>
    </div>
  )
  if (r === '2') return (
    <div className="rt rt--entry">
      <div className="rt-doc">
        <div className="rt-dh"><div><b>Entry form · 2026 season</b><span>Product design championship</span></div><em>06</em></div>
        <img className="rt-ph" src="/images/about/pratik-blue-garden.jpg" alt="Pratik Mahajan" width="960" height="1286" />
        <dl className="rt-f">
          <div><dt>Driver</dt><dd>Pratik Mahajan</dd></div>
          <div><dt>Discipline</dt><dd>UX · UI · Visual</dd></div>
          <div><dt>Base</dt><dd>Pune, India</dd></div>
          <div><dt>Licence</dt><dd>B.Tech CSE ’26, VIIT</dd></div>
          <div><dt>Available from</dt><dd>Now</dd></div>
        </dl>
        <div className="rt-st"><span>Entry no. 06 · page 1 of 1</span><span className="rt-stamp">Accepted<small>Open to roles</small></span></div>
      </div>
    </div>
  )
  if (r === '3') return (
    <div className="rt rt--bento">
      <div className="rt-t rt-me"><img src={CUT} alt="Pratik Mahajan" width="1190" height="1497" /><span className="rt-cap1"><i className="rt-dot" />Open to roles</span></div>
      <div className="rt-t rt-06"><span>Car number</span><b>06</b></div>
      <div className="rt-t rt-fx"><div><span>Focus</span><b>UX · UI · Visual</b></div><div><span>Studied</span><b>B.Tech CSE ’26</b></div><div><span>Works</span><b>Remote or on‑site</b></div></div>
    </div>
  )
  return (
    <div className="rt rt--weekend">
      <div className="rt-arch rt-arch--sm"><img src={CUT} alt="Pratik Mahajan" width="1190" height="1497" /></div>
      <ol className="rt-wk">
        <li><span><b>Fri</b> · Practice</span><strong>Watch</strong><p>Find where real users stop.</p></li>
        <li><span><b>Sat</b> · Qualifying</span><strong>Design</strong><p>Test and cut to one simple fix.</p></li>
        <li><span><b>Sun</b> · Race</span><strong>Ship</strong><p>Clean screens, ready to build.</p></li>
      </ol>
    </div>
  )
}

// trial pit-board looks (local only): /about?board=1..4
const BOARD = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16'].includes(trial('board')) ? trial('board') : null

// trial left sides that match the ticket card (local only): /about?left=1..3
const LEFT = ['1', '2', '3'].includes(trial('left')) ? trial('left') : '2'
const RESUME_DL = (
  <a className="prx-btn prx-btn--solid lf-res" href={RESUME} download="Pratik-Mahajan-Resume.pdf">
    Download résumé
    <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2v9M4 7.5 8 11.5 12 7.5M3 14h10" /></svg>
  </a>
)
const FACTS = [['Base', 'Pune, India'], ['Education', 'B.Tech CSE ’26'], ['Available', 'Now']]
function LeftAlt({ l }) {
  if (l === '1') return (<>
    <Rise className="lf-act" play delay={0.22}>
      {RESUME_DL}
      <Link className="lf-tkbtn" to="/contact"><span className="lf-tkbtn-s">Pit lane</span><span className="lf-tkbtn-m">Say hello →</span></Link>
    </Rise>
    <Rise as="dl" className="lf-facts" play delay={0.3}>
      {FACTS.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
    </Rise>
    <Rise className="lf-open" play delay={0.34}><Open /></Rise>
  </>)
  if (l === '2') return (<>
    <Rise className="lf-act" play delay={0.22}>{RESUME_DL}<Open /></Rise>
    <Rise className="lf-sigtk" play delay={0.3}>
      <span className="lf-sigtk-a"><small>Signed · No. 06</small><span className="at-sig" aria-hidden="true">Pratik</span><i>Pratik Mahajan</i></span>
      <Link className="lf-sigtk-b" to="/contact" aria-label="Countersign: say hello on the contact page"><small>Countersign</small><span className="lf-you">Your signature here</span><i>Say hello →</i></Link>
    </Rise>
  </>)
  return (<>
    <Rise as="dl" className="lf-facts lf-facts--list" play delay={0.22}>
      {FACTS.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
    </Rise>
    <Rise className="lf-act" play delay={0.3}>
      {RESUME_DL}
      <Link className="lf-link" to="/contact">Say hello <span aria-hidden="true">→</span></Link>
    </Rise>
    <Rise className="lf-open" play delay={0.34}><Open /></Rise>
  </>)
}

function SignedCardUx() {
  const pit = usePitBoard()
  const { b, i } = pit
  return (
    <section className={`at at--sc at--ux${LEFT ? ` lf lf--${LEFT}` : ''}`} aria-label="About Pratik">
      <div className="at-sc-copy">
        <Rise as="p" className="at-kicker at-lbl ux-kick" play delay={0.05}>
          <Tag /> From the pit wall
        </Rise>
        <Rise as="h1" className="at-pit-name at-sc-name ux-name" play delay={0.1}>
          <span>Pratik</span> <span>Mahajan</span>
        </Rise>
        <Rise as="p" className="ux-role" play delay={0.14}>
          Product designer
        </Rise>
        <Rise as="p" className="at-lead ux-lead" play delay={0.18}>
          I find where people get stuck in everyday apps, then design the simple fix.
        </Rise>
        {LEFT ? <LeftAlt l={LEFT} /> : (<>
        <Rise className="ux-act" play delay={0.22}>
          <Actions noHello />
          <Open />
        </Rise>
        <Rise className="at-sign-sig at-sc-sig ux-sig" play delay={0.3}>
          <div className="at-sign-line">
            <span className="at-sign-mark">
              <span className="at-sig" aria-hidden="true">
                Pratik
              </span>
            </span>
            <span className="at-lbl">Signed · Pratik Mahajan, No. 06</span>
          </div>
          <Link className="at-sign-line at-sign-line--blank at-sc-you ux-you" to="/contact" aria-label="Countersign: say hello on the contact page">
            <span className="at-sign-mark">
              <span className="ux-you-text">Your signature here</span>
            </span>
            <span className="ux-you-go" aria-hidden="true">
              Countersign · say hello →
            </span>
          </Link>
        </Rise>
        </>)}
      </div>

      {RIGHT ? <div className="ux-stage rt-stage"><RightAlt r={RIGHT} /></div> : (
      <div className="at-sc-stage ux-stage">
        <div className="at-sc-tilt">
          <div className={`at-sc-card ux-card${CARD ? ` ux-card--c${CARD}` : ''}`}>
            <span className="at-sc-clip" aria-hidden="true">
              {CARD && <CardDecor c={CARD} />}
              <span className="at-sc-num">06</span>
            </span>
            <img className="at-sc-me" src="/images/content/pratik-blue-cut-clean.webp" alt="Pratik Mahajan" width="1190" height="1497" />
            <span className="at-sc-autograph" aria-hidden="true">
              Pratik
            </span>
          </div>
          <BoardFace pit={pit} className={`at-sc-board bd bd--${BOARD || '14'}`} />
        </div>
        <div className="at-pit-say at-sc-say" aria-live="off">
          <span className="at-lbl">Pit board, in plain words</span>
          <p key={i}>{b.say}</p>
          <BoardDots pit={pit} />
        </div>
      </div>
      )}
    </section>
  )
}

/* ------------------------------------------------------------------ */

const VIEWS = { 1: PitBoard, 2: Signing, 3: PhotoFinish, 4: FinishBoard, 5: DriverIntro, 6: () => <DriverIntro red />, 7: PitTerms, 8: SignedCard, 9: SignedCardUx }

export default function AboutTop({ v }) {
  const View = VIEWS[v]
  return <View />
}

// dev-only switcher between the takes (0 = the poster)
export function TopPicker({ v }) {
  const href = (n) => {
    const q = new URLSearchParams(window.location.search)
    if (n) q.set('top', n)
    else q.delete('top')
    return `${window.location.pathname}?${q}`
  }
  return (
    <nav className="mt-pick" aria-label="About first-section versions">
      {[0, ...Object.keys(TOPS).map(Number), 'all'].map((n) => (
        <a key={n} href={href(n)} aria-current={n === v ? 'true' : undefined}>
          {n === 'all' ? 'All' : n ? `${n} · ${TOPS[n]}` : 'Poster'}
        </a>
      ))}
    </nav>
  )
}
