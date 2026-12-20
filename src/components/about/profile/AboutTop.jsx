import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useReducedMotion } from 'framer-motion'
import { profile } from '../../../data/about.js'
import { Rise } from '../../reveal.jsx'

/*
  About, first section — three takes, each built on one real F1 moment (trial: ?about=new&top=1..3,
  or &top=all to see them in a row). Calm pages, white space, one red; every fact is real.
    1 · Pit board    — the board the team holds over the pit wall, in its shorthand, with a plain
                       translation under it (MAH P06 DSGN · PUNE IST · +1.5M IMPR · BOX BOX OPEN)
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
    { rows: ['+1.5M', 'IMPR', 'LNKD'], say: 'His UX breakdowns have passed 1.5M impressions on LinkedIn.' },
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

function SignedCardUx() {
  const pit = usePitBoard()
  const { b, i } = pit
  const tilt = useTilt()
  return (
    <section className="at at--sc at--ux" aria-label="About Pratik">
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
      </div>

      <div className="at-sc-stage ux-stage">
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
        <div className="at-pit-say at-sc-say" aria-live="off">
          <span className="at-lbl">Pit board, in plain words</span>
          <p key={i}>{b.say}</p>
          <BoardDots pit={pit} />
        </div>
      </div>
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
