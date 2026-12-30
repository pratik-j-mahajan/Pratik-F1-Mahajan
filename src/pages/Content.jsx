import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { LINKEDIN_PROFILE, author, posts, season } from '../data/content.js'
import BackButton from '../components/BackButton.jsx'
import useFontsIn from '../hooks/useFontsIn.js'
import '../styles/cases.css'
import '../styles/content.css'
import '../styles/content-gridtimes.css'
import '../styles/content-motion.css'

/*
  Content — the LinkedIn season.
  Hero: "The Grid Times", a newspaper front page breaking the impressions milestone, with the
  cut-out photo, the weekly chart and engagement bars, and a Follow on LinkedIn button.
  Then the feed (Top / Latest / All, likeable cards), a lap-by-lap chart of the season,
  and a follow banner. Everything is read from src/data/content.js.
*/
const fmtDate = (d) => new Date(`${d}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
const compact = (n) =>
  n >= 1e6 ? `${(n / 1e6).toFixed(n % 1e6 ? 2 : 0)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(n >= 1e5 ? 0 : 1)}K` : String(n)
const postUrl = (p) => p.url || LINKEDIN_PROFILE

/* ------------------------------------------------------------------ newspaper motion
   The printed rules draw in and the figures count up as each part of the page scrolls into view
   (styles in content-motion.css). */

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// tick a printed figure ("21.4K", "+6.8K", "2M+", "131") up from zero, then put the exact text back
function countUp(el) {
  const final = (el.dataset.final ??= el.textContent)
  const m = final.match(/^([^\d]*)([\d.]+)(.*)$/)
  if (!m || reduced()) return
  const [, pre, n, post] = m
  const to = parseFloat(n)
  const dp = (n.split('.')[1] || '').length
  const t0 = performance.now()
  const step = (t) => {
    const k = Math.min(1, (t - t0) / 900)
    el.textContent = k < 1 ? `${pre}${(to * (1 - (1 - k) ** 3)).toFixed(dp)}${post}` : final
    if (k < 1) requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}

// marks each section / post with .is-in as it scrolls into view, so the effects play where the reader is
function useInView(on) {
  useEffect(() => {
    if (!on) return
    const els = [...document.querySelectorAll('.gt, .gtf-fold, .gtf-hd, .gtf-post, .gtf-end')]
    els.forEach((el) => el.classList.remove('is-in'))
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return
          e.target.classList.add('is-in')
          io.unobserve(e.target)
          e.target.querySelectorAll('.gt-val, .gt-big b, .gtf-meta b').forEach(countUp)
        }),
      { rootMargin: '0px 0px -12% 0px' },
    )
    requestAnimationFrame(() => els.forEach((el) => io.observe(el)))
    // posts that appear after a topic change get watched too
    const grid = document.querySelector('.gtf-grid')
    const mo = new MutationObserver((list) => list.forEach((r) => r.addedNodes.forEach((n) => n.nodeType === 1 && io.observe(n))))
    if (grid) mo.observe(grid, { childList: true })
    return () => {
      io.disconnect()
      mo.disconnect()
    }
  }, [on])
}

export default function Content() {
  const [scrolled, setScrolled] = useState(false)
  // the page shows once its fonts are in (at most 0.8 s), so the headline and columns never jump
  const fonts = useFontsIn()
  useInView(fonts)

  return (
    <div className={`cw lk np${fonts ? ' is-fonts' : ''}`}>
      <header className={`cw-nav${scrolled ? ' is-scrolled' : ''}`}>
        <div className="cw-nav-left">
          <BackButton />
          <span className="cw-brand">
            <img src="/images/f1-logo-red.svg" alt="" />
            <span>Content</span>
          </span>
        </div>
        <nav className="cw-nav-right">
          <a href={LINKEDIN_PROFILE} target="_blank" rel="noreferrer" className="cw-link">
            LinkedIn <span aria-hidden="true">↗</span>
          </a>
        </nav>
      </header>

      <Hero on={fonts} />
      <Feed />
      <BackPage />
    </div>
  )
}

/* ------------------------------------------------------------------ hero: The Grid Times, LinkedIn edition */

// the headline figure (season.impressions is the first 3 months; the headline carries the latest total)
const HEADLINE_FIGURE = '2' // LinkedIn profile: 2M+ views, checked Dec 26, 2026
const num = (v) => parseFloat(v.replace(/[^\d.]/g, '')) * (/K/.test(v) ? 1e3 : 1)

// the headline figure counts up from 0.0 to 2 million+ when the page opens (the box is sized to the
// widest count, "0.0 million+", while it runs, then settles on the final figure)
const HEADLINE_TO = parseFloat(HEADLINE_FIGURE)
function HeadlineCount({ on }) {
  const [n, setN] = useState(() => (reduced() ? HEADLINE_TO : 0))
  useEffect(() => {
    if (reduced() || !on) return
    let raf
    const t0 = performance.now() + 300
    const step = (now) => {
      const k = Math.max(0, Math.min(1, (now - t0) / 1800))
      setN(HEADLINE_TO * (1 - (1 - k) ** 3))
      if (k < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [on])
  const done = n >= HEADLINE_TO
  return (
    <i className={`gt-count${done ? ' is-done' : ''}`} aria-hidden="true">
      <span className="gt-count-ghost">{done ? HEADLINE_FIGURE : HEADLINE_TO.toFixed(1)} million+</span>
      <span className="gt-count-run">{done ? HEADLINE_FIGURE : (Math.floor(n * 10) / 10).toFixed(1)} million+</span>
    </i>
  )
}

// the live-timing bar: a running Pune clock, the top three posts taking turns in the P slot, and the
// season's real totals cycling through one cell. Each change flashes like a timing screen.
const useTick = () => {
  const [tick, setTick] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setTick((x) => x + 1), 1000)
    return () => clearInterval(id)
  }, [])
  return tick
}
const puneTime = () =>
  new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'Asia/Kolkata' }).format(new Date())

function LiveCells({ peak, peakAt, t }) {
  const tick = useTick()
  const top = BY_REACTIONS.slice(0, 3)
  const pi = Math.floor(tick / 5) % top.length
  const stats = [
    ['Impressions', `${HEADLINE_FIGURE}M+`],
    ['Reactions', t.Reactions],
    ['Comments', t.Comments],
    ['Followers', t['New followers']],
    ['Posts', t.Posts],
  ]
  const si = Math.floor((tick + 2) / 3) % stats.length
  const [sk, sv] = stats[si]
  return (
    <>
      <span className="gt-tick-p1">
        <span key={`p${pi}`} className="gt-tick-swap">
          <em>P{pi + 1}</em> <span>{top[pi].headline || top[pi].hook}</span>
        </span>
        <i key={`bar${pi}`} className="gt-tick-lap" aria-hidden="true" />
      </span>
      <span>
        <em>Fastest week</em> <b>W{peakAt + 1}</b> <em>· {compact(peak)}</em>
      </span>
      <span className="gt-tick-stat">
        <span key={sk} className="gt-tick-swap">
          <em>{sk}</em> <b>{sv}</b>
        </span>
      </span>
      <span className="gt-tick-clock">
        <em>Pune</em> <b>{puneTime()}</b> <em>IST</em>
      </span>
    </>
  )
}

function InBadge() {
  return <img className="gt-in" src="/images/content/linkedin-badge.svg" alt="" />
}

function Hero({ on }) {
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const peak = Math.max(...season.weekly)
  const peakAt = season.weekly.indexOf(peak)
  const t = Object.fromEntries(season.totals.map((x) => [x.label, x.value]))
  const eng = [
    ['Reactions', t.Reactions],
    ['Followers', t['New followers']],
    ['Comments', t.Comments],
    ['Posts', t.Posts],
  ]
  const most = Math.max(...eng.map(([, v]) => num(v)))

  return (
    <section className="gt" aria-labelledby="gt-title">
      <div className="gt-paper">
        <p className="gt-dl">
          <span>Vol. 01 · No. 06</span>
          <span>{today}</span>
          <span>
            <i className="gt-dl-live" aria-hidden="true" />
            Pune edition · Live
          </span>
        </p>
        <div className="gt-mast">
          <p className="gt-mast-name">
            The Grid <i>Times</i>
          </p>
          <p className="gt-mast-tag">
            <InBadge />
            The LinkedIn edition · design news from the paddock
          </p>
        </div>
        <p className="gt-tick" aria-label="Breaking: live timing">
          <span className="gt-tick-live">
            <i aria-hidden="true" />
            Breaking
          </span>
          <span className="gt-tick-in">
            <InBadge />
            LinkedIn · Season 01
          </span>
          <LiveCells peak={peak} peakAt={peakAt} t={t} />
        </p>
        <div className="gt-rule2" />

        <article className="gt-front">
          <div className="gt-story">
            <h1 id="gt-title" aria-label={`${author.name} crosses ${HEADLINE_FIGURE} million impressions on LinkedIn`}>
              {author.name} crosses <HeadlineCount on={on} /> impressions on LinkedIn
            </h1>
            <p className="gt-deck">The Pune product designer’s short posts on everyday UX problems keep climbing — and he is only getting started.</p>
            <p className="gt-by gt-lbl">
              <span>By the Design desk · Pune</span>
              <span>1 min read</span>
            </p>
            <div className="gt-body">
              <p>
                {author.name}, the product designer racing under No. 06, has passed {HEADLINE_FIGURE} million impressions on LinkedIn. His posts take
                apps people use every day — Google Maps, WhatsApp, Blinkit, Instagram — find the moment they get in the way, and sketch a simple fix.
              </p>
              <p>
                The first season alone brought {t.Posts} posts, {t.Reactions} reactions, {t.Comments} comments and {t['New followers'].replace('+', '')} new
                followers.
              </p>
              <blockquote>
                “I find UX problems in everyday apps — and design simple fixes for them.”
                <cite>{author.name}</cite>
              </blockquote>
            </div>
            <div className="gt-num gt-eng-wrap">
              <h2 className="gt-h3">
                Engagement
                <span>
                  <InBadge />
                  Season 01
                </span>
              </h2>
              <dl className="gt-eng">
                {eng.map(([k, v]) => (
                  <div key={k}>
                    <dt className="gt-lbl">{k}</dt>
                    <dd className="gt-track" aria-hidden="true">
                      <i style={{ width: `${Math.max(2, (num(v) / most) * 100)}%` }} className={k === 'Posts' ? 'is-red' : ''} />
                    </dd>
                    <dd className="gt-val">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className="gt-side">
            <figure>
              <div className="gt-ph">
                <span className="gt-ph-num" aria-hidden="true">
                  0<i>6</i>
                </span>
                <img className="gt-ph-img" src="/images/content/pratik-blue-cut.webp" alt={author.name} width="1190" height="1497" />
                <p className="gt-ph-lbl gt-lbl">
                  <InBadge />
                  {author.role} · Pune
                </p>
              </div>
              <figcaption>
                <b>No. 06</b>
                {author.name}, in Pune. His LinkedIn posts have passed {HEADLINE_FIGURE}M impressions.
              </figcaption>
            </figure>

            <div className="gt-num">
              <h2 className="gt-h3">
                By the numbers
                <span>
                  <InBadge />
                  Analytics
                </span>
              </h2>
              <div className="gt-big">
                <b>{HEADLINE_FIGURE}M+</b>
                <span>
                  impressions
                  <br />
                  on LinkedIn
                </span>
              </div>
              <div className="gt-chart" role="img" aria-label={`Weekly impressions in season 01, peak ${compact(peak)} in week ${peakAt + 1}`}>
                {season.weekly.map((w, i) => (
                  <i key={i} className={`${i === peakAt ? 'is-peak' : ''}${i === season.weekly.length - 1 ? ' is-now' : ''}`} style={{ height: `${Math.max(2, (w / peak) * 100)}%`, '--i': i }}>
                    {i === peakAt && <em>{compact(peak)}</em>}
                  </i>
                ))}
              </div>
              <p className="gt-axis gt-lbl">
                <span>W1</span>
                <span>Weekly · Season 01</span>
                <span>W{season.weekly.length}</span>
              </p>
              <a className="gt-follow" href={LINKEDIN_PROFILE} target="_blank" rel="noreferrer">
                <b aria-hidden="true">in</b>Follow on LinkedIn
              </a>
            </div>
          </div>
        </article>

      </div>
    </section>
  )
}
/* ------------------------------------------------------------------ the posts: page 2 of The Grid Times */

// the post's own image: a still of the LinkedIn post (/images/posts/<post id>.webp), cropped to its picture
const stillFor = (src) => `/images/posts/${src.match(/(\d{15,})/)?.[1]}.webp`
const imageFor = (p) => (p.embed ? stillFor(p.embed) : p.thumb)
// race positions: each post's place among the posts shown here, by reactions (then comments)
const BY_REACTIONS = [...posts].sort((a, b) => b.reactions - a.reactions || b.comments - a.comments)
const POSITION = Object.fromEntries(BY_REACTIONS.map((p, i) => [p.id, i + 1]))

function Feed() {
  const topics = useMemo(() => ['All', ...new Set(posts.map((p) => p.topic))], [])
  const [topic, setTopic] = useState('All')
  const total = season.totals.find((t) => t.label === 'Posts')?.value
  // most talked-about first
  const list = useMemo(
    () => BY_REACTIONS.filter((p) => topic === 'All' || p.topic === topic),
    [topic],
  )

  return (
    <section className="gtf" aria-labelledby="gtf-title">
      <div className="gtf-paper">
        <div className="gt-kerb gtf-kerb" aria-hidden="true" />
        <p className="gtf-fold gt-lbl">
          <span className="gtf-pg">
            <i className="gt-dl-live" aria-hidden="true" />
            Lap 2
          </span>
          <span className="gt-li">
            <InBadge />
            Continued · The feed
          </span>
          <span>Design desk</span>
          <span>{total} posts</span>
        </p>
        <div className="gtf-hd">
          <h2 id="gtf-title">
            Posts I’ve <i>made</i>
          </h2>
          <div className="gtf-tabs" role="group" aria-label="Filter posts by topic">
            {topics.map((t) => (
              <button key={t} type="button" aria-pressed={topic === t} onClick={() => setTopic(t)}>
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="gtf-grid">
          {list.map((p) => {
            const img = imageFor(p)
            return (
              <a key={p.id} className="gtf-post" href={postUrl(p)} target="_blank" rel="noreferrer">
                {img && (
                  <span className="gtf-crop">
                    <img src={img} alt="" loading="lazy" decoding="async" width="1008" height="1280" />
                  </span>
                )}
                <span className="gt-lbl gtf-kick">
                  <b className="gtf-pos" title={`P${POSITION[p.id]}: ranked by reactions among these ${posts.length} posts`}>P{POSITION[p.id]}</b>
                  {p.topic} · {fmtDate(p.date)}
                </span>
                <span className="gtf-hl">{p.headline || p.hook}</span>
                {p.dek && <span className="gtf-dek">{p.dek}</span>}
                <span className="gtf-meta">
                  <span>
                    <b>{p.reactions}</b> reactions
                  </span>
                  <span>
                    <b>{p.comments}</b> comments
                  </span>
                </span>
              </a>
            )
          })}
        </div>

        <div className="gtf-end">
          <p>
            Showing {list.length} of {total} posts.
          </p>
          <a className="gtf-more" href={`${LINKEDIN_PROFILE}recent-activity/all/`} target="_blank" rel="noreferrer">
            Continued on LinkedIn — the other {total - list.length} posts <span aria-hidden="true">›</span>
          </a>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ 04 · follow */

// the chequered flag: a full-width black finish panel, like the stats bar under the hero
// the season's race clock: time since the first post, ticking every second
function SeasonClock() {
  const tick = useTick()
  const ms = Date.now() - new Date(`${season.startedOn}T00:00:00+05:30`)
  const d = Math.floor(ms / 864e5)
  const hms = new Date(ms % 864e5).toISOString().slice(11, 19)
  return (
    <span className="gtb-clock" data-tick={tick}>
      Race time <b>{d}d {hms}</b>
    </span>
  )
}

function BackPage() {
  const followers = season.totals.find((t) => t.label === 'New followers')?.value
  return (
    <section className="gtb" aria-labelledby="gtb-title">
      <div className="gtb-paper">
        <p className="gtb-bar gt-lbl">
          <span className="gtb-pg">Chequered flag</span>
          <span className="gt-li">
            <InBadge />
            Season 01 · still running
          </span>
          <SeasonClock />
          <span>The Grid Times</span>
        </p>

        <div className="gtb-row">
          <div className="gtb-sub">
            <p className="gtb-k gt-lbl">
              <InBadge />
              Subscribe · free on LinkedIn
            </p>
            <div>
              <h2 id="gtb-title">
                Get the next <i>breakdown.</i>
              </h2>
              <p className="gtb-txt">Design breakdowns, UX teardowns and the honest bits of building in public — new posts most weeks.</p>
            </div>
            <a className="gt-follow gtb-btn" href={LINKEDIN_PROFILE} target="_blank" rel="noreferrer">
              <b aria-hidden="true">in</b>Follow on LinkedIn
            </a>
            <p className="gtb-meta gt-lbl">
              <span>
                Cadence<b>Most weeks</b>
              </span>
              {followers && (
                <span>
                  Joined this season<b>{followers}</b>
                </span>
              )}
            </p>
          </div>

          <nav className="gtb-idx" aria-label="Continue reading">
            <h3 className="gt-lbl">Continue reading</h3>
            <Link to="/case-study">
              <small>Case studies</small>
              The work behind the posts
            </Link>
            <Link to="/about">
              <small>About</small>
              The designer behind No. 06
            </Link>
            <Link to="/contact">
              <small>Contact</small>
              Work with Pratik
            </Link>
            <Link to="/map">
              <small>The circuit</small>
              Back to the map
            </Link>
          </nav>
        </div>

        <div className="gtb-flag" aria-hidden="true" />
        <p className="gtb-colo">
          <b>
            The Grid <i>Times</i>
          </b>
          <span>Vol. 01 · No. 06 · The LinkedIn edition · Printed in Pune</span>
        </p>
      </div>
    </section>
  )
}
