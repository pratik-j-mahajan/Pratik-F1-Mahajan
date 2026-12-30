import { useEffect, useRef, useState } from 'react'
import { profile, insights, reels, latestPosts, nowPosts, featured, reelUrl, postUrl, compact, floorCompact } from '../data/instagram.js'
import { author } from '../data/content.js'
import BackButton from '../components/BackButton.jsx'
import useFontsIn from '../hooks/useFontsIn.js'
import '../styles/cases.css'
import '../styles/content.css'
import '../styles/content-gridtimes.css'
import '../styles/instagram-times.css'

/*
  Instagram — trial (?edition=times): the Instagram edition of The Grid Times.
  The masthead and Breaking bar are the Content page's own. Below them, two news-site layouts to compare:
    &ui=a  the portal: a photo mosaic, then Top reels (lead, list, sidebar)
    &ui=b  the section front: lead story, ranked list, categories sidebar
  Every number comes from src/data/instagram.js.
*/

function IgBadge() {
  return (
    <svg className="gt-in igt-badge" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <circle cx="17.5" cy="6.5" r="1.4" fill="currentColor" />
    </svg>
  )
}

const fmtLong = (d) => new Date(`${d}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
// "Yesterday", "19 days ago": how long ago a post went up, the way a news river stamps its items
const ago = (d) => {
  const n = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(`${d}T00:00:00`)) / 864e5)
  return n <= 0 ? 'Today' : n === 1 ? 'Yesterday' : n < 30 ? `${n} days ago` : fmtDate(d)
}
const fmtDate = (d) => new Date(`${d}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
const VIEWS = floorCompact(insights.views) // "2.8M"
const UI = new URLSearchParams(window.location.search).get('ui') === 'b' ? 'b' : 'a'
// trial looks for the lead tile: ?lead=spot | livery | press | timing
const TILES = new URLSearchParams(window.location.search).get('tiles') || 'fill'
// trial looks for Just posted, stacked: ?now=d (news river, default) | bbc | nyt | live | toi | a (story rows) | b (alternating features) | c (dispatch)
const NOW = new URLSearchParams(window.location.search).get('now') || 'd'
// ?site=news: full news-portal trial (section bar, feature band, sidebar, footer). Default keeps the page as before with Top news in the middle: the news-portal build below the headline (section bar, top news, feature band, sidebar, footer)
const SITE = new URLSearchParams(window.location.search).get('site') || ''
const REDUCED = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
const LEAD = new URLSearchParams(window.location.search).get('lead') || 'press'

const KIND = { DgC5FFeIHbP: 'Packaging design', 'Df9r6QRT-8G': 'Packaging design', DfKSgvfI9SD: 'Games × AI', DfJZ2HeoxBR: 'Games × AI', De_KYhxooGl: 'Design jokes', DfFFddmiCqw: 'Design jokes' }
const BY_VIEWS = [...reels].sort((a, b) => b.views - a.views)
const TOP = BY_VIEWS[0]
// one list for the whole page: newest posts (counts not verified yet), then the reels by views
const ITEMS = [
  ...latestPosts.map((p) => ({ id: p.id, title: p.title, kind: KIND[p.id] || 'Reel', img: p.thumbnail, video: p.video, href: postUrl(p), isNew: true })),
  ...BY_VIEWS.map((r, i) => ({ ...r, kind: 'A game I shipped', img: `/images/instagram/${r.id}.webp`, href: reelUrl(r.id), pos: i + 1 })),
]
const KINDS = ['All', ...new Set(ITEMS.map((p) => p.kind))]
const byId = (id) => ITEMS.find((p) => p.id === id)
const meta = (p) => (p.isNew ? 'New' : `${compact(p.views)} views`)

// Just posted, four news-website looks: ?now=bbc | nyt | live | toi
function NowNews({ v }) {
  const [lead, ...rest] = nowPosts
  const Img = ({ p, cls }) => (
    <a className={`nn-ph ${cls || ''}`} href={p.url} target="_blank" rel="noreferrer" tabIndex={-1} aria-hidden="true">
      <img src={p.thumbnail} alt="" loading="lazy" decoding="async" width="360" height="640" />
    </a>
  )
  const H = ({ p, cls }) => (
    <h3 className={`nn-t ${cls || ''}`}>
      <a href={p.url} target="_blank" rel="noreferrer">
        {p.title}
      </a>
    </h3>
  )
  const Meta = ({ p }) => (
    <p className="nn-meta">
      <span>{ago(p.date)}</span>
      <span className="nn-sec">{p.kind}</span>
    </p>
  )
  if (v === 'live')
    return (
      <div className="nn nn-live">
        <p className="nn-live-top">
          <span className="nn-pill">Live</span> Updates from @{profile.handle} · Last updated {fmtLong(lead.date)}
        </p>
        <ol className="nn-tl">
          {nowPosts.map((p) => (
            <li key={p.id} className="nn-up">
              <p className="nn-up-time">
                <b>{ago(p.date)}</b>
                {fmtLong(p.date)}
              </p>
              <div className="nn-up-body">
                <H p={p} />
                <p className="nn-s">{p.purpose}</p>
                <Img p={p} />
                <p className="nn-up-foot">
                  <span>{p.kind} · Reel</span>
                  <a href={p.url} target="_blank" rel="noreferrer">Watch on Instagram ›</a>
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    )
  if (v === 'nyt')
    return (
      <div className="nn nn-nyt">
        <article className="nn-nyt-lead">
          <div>
            <p className="nn-kick">{lead.kind}</p>
            <H p={lead} />
            <p className="nn-s">{lead.purpose}</p>
            <p className="nn-meta"><span>Reel</span><span>{ago(lead.date)}</span></p>
          </div>
          <figure>
            <Img p={lead} />
            <figcaption>The reel’s cover, as posted on Instagram.</figcaption>
          </figure>
        </article>
        {rest.map((p) => (
          <article key={p.id} className="nn-nyt-row">
            <div>
              <p className="nn-kick">{p.kind}</p>
              <H p={p} />
              <p className="nn-s">{p.purpose}</p>
              <p className="nn-meta"><span>Reel</span><span>{ago(p.date)}</span></p>
            </div>
            <Img p={p} />
          </article>
        ))}
      </div>
    )
  if (v === 'toi')
    return (
      <div className="nn nn-toi">
        <p className="nn-toi-bar"><b>Latest</b><span>@{profile.handle}</span></p>
        {nowPosts.map((p, i) => (
          <article key={p.id} className={`nn-toi-row${i === 0 ? ' is-top' : ''}`}>
            <a className="nn-toi-tile" href={p.url} target="_blank" rel="noreferrer" tabIndex={-1} aria-hidden="true">
              <img src={p.thumbnail} alt="" loading="lazy" decoding="async" />
              <span className="nn-toi-badge">{i === 0 ? 'New' : p.kind}</span>
            </a>
            <div>
              <p className="nn-meta"><span className="nn-sec">{p.kind}</span><span>{ago(p.date)}</span></p>
              <H p={p} />
              <p className="nn-s">{p.purpose}</p>
              <a className="nn-more" href={p.url} target="_blank" rel="noreferrer">Watch the reel ›</a>
            </div>
          </article>
        ))}
      </div>
    )
  // bbc
  return (
    <div className="nn nn-bbc">
      {nowPosts.map((p, i) => (
        <article key={p.id} className={`nn-bbc-row${i === 0 ? ' is-top' : ''}`}>
          <Img p={p} />
          <div>
            <H p={p} />
            <p className="nn-s">{p.purpose}</p>
            <Meta p={p} />
          </div>
        </article>
      ))}
    </div>
  )
}

function Masthead() {
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  return (
    <div className="gt igt">
      <div className="gt-paper igp-top">
        <p className="gt-dl">
          <span>Vol. 01 · No. 06</span>
          <span>{today}</span>
          <span>Pune edition</span>
        </p>
        <div className="gt-mast">
          <p className="gt-mast-name">
            The Grid <i>Times</i>
          </p>
          <p className="gt-mast-tag">
            <IgBadge />
            The Instagram edition · design reels from the paddock
          </p>
        </div>
        <p className="gt-tick" aria-label="Breaking: live timing">
          <span className="gt-tick-live">
            <i aria-hidden="true" />
            Breaking
          </span>
          <span className="gt-tick-in">
            <IgBadge />
            Instagram · @{profile.handle}
          </span>
          <span className="gt-tick-p1">
            <em>P1</em> <span>{TOP.title}</span>
          </span>
          <span>
            <em>Top reel</em> <b>{compact(TOP.views)}</b>
          </span>
          <span>
            <em>Views</em> <b>{VIEWS}+</b>
          </span>
          <span>
            <em>Followers</em> <b>{profile.followers}</b>
          </span>
        </p>
        <div className="gt-rule2" />
      </div>
    </div>
  )
}

/* small pieces both layouts share */
function Row({ p, rank }) {
  return (
    <a className={`igp-row${rank ? ' is-ranked' : ''}`} href={p.href} target="_blank" rel="noreferrer">
      {rank && <b className="igp-rank">{rank}</b>}
      <img src={p.img} alt="" loading="lazy" decoding="async" />
      <span>
        <span className="gt-lbl igp-kick">
          {p.kind}
          {p.date ? ` · ${fmtDate(p.date)}` : ''}
        </span>
        <span className="igp-rt">{p.title}</span>
        <span className="gt-lbl igp-meta">{meta(p)}</span>
      </span>
    </a>
  )
}

function Head({ title, children }) {
  return (
    <div className="igp-head">
      <h2>{title}</h2>
      {children}
    </div>
  )
}

function Chips({ value, onChange, label }) {
  return (
    <div className="igp-chips" role="group" aria-label={label}>
      {KINDS.map((k) => (
        <button key={k} type="button" aria-pressed={value === k} onClick={() => onChange(k)}>
          {k}
        </button>
      ))}
    </div>
  )
}

function Numbers() {
  const rows = [
    ['Account views', `${VIEWS}+`],
    ['Viewers', `${floorCompact(insights.viewers)}+`],
    ['Interactions', `${floorCompact(insights.interactions)}+`],
    ['From non-followers', `${insights.nonFollowerViewsPercent}%`],
    ['Followers', profile.followers],
  ]
  return (
    <dl className="igp-nums">
      {rows.map(([k, v], i) => (
        <div key={k}>
          <dt className="gt-lbl">{k}</dt>
          <dd className={i === 0 ? 'is-lead' : ''}>{v}</dd>
        </div>
      ))}
    </dl>
  )
}

function FollowBox({ dark }) {
  return (
    <div className={`igp-follow${dark ? ' is-dark' : ''}`}>
      <p className="gt-lbl">The next reel</p>
      <p className="igp-follow-t">
        New reels, most weeks. <i>Follow along.</i>
      </p>
      <a className="gt-follow" href={profile.url} target="_blank" rel="noreferrer">
        <IgBadge />
        Follow @{profile.handle}
      </a>
    </div>
  )
}

// a reel card's video: muted, on repeat, loaded and played only while the card is on screen.
// Reduced motion keeps the still poster.
function ReelLoop({ src, poster, className }) {
  const ref = useRef(null)
  useEffect(() => {
    const v = ref.current
    if (!v || REDUCED) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        if (v.preload === 'none') v.preload = 'auto'
        v.play().catch(() => {})
      } else v.pause()
    }, { rootMargin: '200px 0px' })
    io.observe(v)
    return () => io.disconnect()
  }, [])
  return <video ref={ref} className={className} src={src} poster={poster} muted loop playsInline preload="none" aria-hidden="true" />
}

/* ------------------------------------------------------------------ UI A · the portal */
function PortalA() {
  const latest = ITEMS.filter((p) => p.isNew)
  const hill = byId('DfJZ2HeoxBR')
  const top = byId('Deoy9JnIRFG')
  const stats = [
    ['Account views', `${VIEWS}+`],
    ['Viewers', `${floorCompact(insights.viewers)}+`],
    ['Interactions', `${floorCompact(insights.interactions)}+`],
    ['From non-followers', `${insights.nonFollowerViewsPercent}%`],
    ['Followers', profile.followers],
  ]

  return (
    <div className="gt igt igv">
      <div className="gt-paper">
        {/* the picture mosaic: lead story, a wide feature, two fresh reels */}
        <section className="igp-mosaic igv-mosaic" aria-label="Top story">
          <article className="igp-lead" data-lead={LEAD}>
            <div className="igv-stage">
              {LEAD === 'spot' && (
                <span className="igv-l-num" aria-hidden="true">
                  06
                </span>
              )}
              {LEAD === 'livery' && <span className="igv-l-band" aria-hidden="true" />}
              {LEAD === 'press' && (
                <span className="igv-l-wall" aria-hidden="true">
                  {Array.from({ length: 48 }, (_, i) => (
                    <span key={i}>{i % 2 ? 'The Grid Times' : '@productwalaah'}</span>
                  ))}
                </span>
              )}
              {LEAD === 'timing' && (
                <span className="igv-l-time" aria-hidden="true">
                  {[['P1', 'Jantar Mantar tak pahunchna', '1.7M'], ['P2', 'Hum bhi aaye hain', '812K'], ['P3', 'Dussehra update', '34.9K'], ['P4', 'Chhota Badmosh', '25K'], ['P5', 'Officially ek game', '10.7K']].map(([a, b, c]) => (
                    <span key={a}>
                      <b>{a}</b>
                      <i>{b}</i>
                      <em>{c}</em>
                    </span>
                  ))}
                </span>
              )}
              <img className="igv-lead-cut" src="/images/content/pratik-blue-cut-border.webp" alt={author.name} width="1190" height="1497" />
              <span className="igp-tag">Top story</span>
            </div>
            <div className="igp-lead-txt">
              <p className="igp-lead-t">
                Driver No. 06, <i>now on Instagram</i>
              </p>
              <p className="igp-by">
                <b>By the Design desk</b> · {insights.nonFollowerViewsPercent}% of views from people who don’t follow him
              </p>
            </div>
          </article>
          {/* right side: the reels' original covers. ?tiles=fill (cover fills the tile) | blur (whole cover on a blurred copy) */}
          {[[{ ...top, title: 'Local designer makes AI look tasteful', href: profile.url }, 'igp-wide', 'The Daily Feed', 'Design desk · Motion · Tech'], [hill, 'igp-small', 'New'], [byId('DfKSgvfI9SD'), 'igp-small', 'New']].map(([p, size, tag, sub]) => (
            <a key={p.id} className={`igp-tile ${size} igv-cover`} data-tiles={TILES} href={p.href} target="_blank" rel="noreferrer">
              {TILES === 'blur' && <img className="igv-cover-bg" src={p.img} alt="" aria-hidden="true" />}
              {p.id === top.id ? (
                // the Top reel tile plays a short muted loop (960px, ~0.7 MB); reduced motion gets the still frame
                <video
                  className="igv-cover-img"
                  src="/images/instagram/daily-feed-loop.mp4?v=2"
                  poster="/images/instagram/daily-feed-loop-poster.webp?v=2"
                  autoPlay={!REDUCED}
                  muted
                  loop
                  playsInline
                  preload={REDUCED ? 'none' : 'auto'}
                  aria-hidden="true"
                />
              ) : p.video ? (
                <ReelLoop className="igv-cover-img" src={p.video} poster={p.img} />
              ) : (
                <img className="igv-cover-img" src={p.img} alt="" />
              )}
              <span className={`igp-tag${tag === 'New' ? ' is-new' : ''}`}>{tag}</span>
              <span className="igp-tile-t">
                {p.title}
                {sub && <small>{sub}</small>}
              </span>
            </a>
          ))}
        </section>

        {/* the headline, under the pictures */}
        <header className="igv-hl">
          <p className="igv-k">Instagram · Season 01</p>
          <h1>
            {author.name}’s reels cross <i>{VIEWS.replace('M', '')} million</i> views on Instagram
          </h1>
          <p className="igv-deck">
            {insights.nonFollowerViewsPercent}% of the people watching don’t follow him. The account has {profile.followers} followers.
          </p>
          <p className="igv-by gt-lbl">
            <span>By the Design desk · Pune</span>
            <span>Account insights · {profile.updated}</span>
          </p>
        </header>

        {SITE === 'news' ? (
          <NewsBody stats={stats} />
        ) : (
          <>
        {/* top news: lead story, the latest list, a ranked rail (news-portal style) */}
        <TopNews />

        {/* earlier reels: one size, one ratio */}
        <section className="igv-sec" aria-labelledby="igv-latest">
          <h2 className="igv-h" id="igv-latest">
            More reels
          </h2>
          <div className="igv-four">
            {latest.map((p) => (
              <a key={p.id} className="igv-card" href={p.href} target="_blank" rel="noreferrer">
                <span className="igv-card-ph">
                  {p.video ? <ReelLoop src={p.video} poster={p.img} /> : <img src={p.img} alt="" loading="lazy" decoding="async" />}
                </span>
                <span className="igv-k">{p.kind}</span>
                <span className="igv-t">{p.title}</span>
              </a>
            ))}
          </div>
        </section>

        {/* the account, in five numbers, and one way to follow */}
        <section className="igv-sec igv-acc" aria-labelledby="igv-acc">
          <h2 className="igv-h" id="igv-acc">
            The account <span>@{profile.handle}</span>
          </h2>
          <dl className="igv-stats">
            {stats.map(([k, v]) => (
              <div key={k}>
                <dt className="gt-lbl">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <div className="igv-end">
            <p>Followers checked Dec 26, 2026. The rest of the reels are on Instagram.</p>
            <a className="igv-btn" href={profile.url} target="_blank" rel="noreferrer">
              <IgBadge />
              Follow @{profile.handle}
            </a>
          </div>
        </section>
          </>
        )}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ ?site=news · the news-portal build */
const NEWS_LIST = [
  ...nowPosts.slice(1).map((p) => ({ id: p.id, title: p.title, kind: p.kind, img: p.thumbnail, href: p.url, date: p.date })),
  ...ITEMS.filter((p) => p.isNew),
]
const NEWS_LEAD = nowPosts[0]
const ALL_KINDS = [...nowPosts.map((p) => p.kind), ...ITEMS.map((p) => p.kind)]
const CATS = [...new Set(ALL_KINDS)].map((k) => [k, ALL_KINDS.filter((x) => x === k).length])
const RANKS = [
  ['Most viewed', 'views'],
  ['Most liked', 'likes'],
  ['Most comments', 'comments'],
]

function SectionBar() {
  const links = [
    ['Home', '#nw-top'],
    ['Top news', '#nw-top'],
    ['The game', '#nw-game'],
    ['Most viewed', '#nw-rank'],
    ['The account', '#nw-acc'],
  ]
  return (
    <div className="gt igt nw-barwrap">
      <nav className="gt-paper nw-bar" aria-label="Sections">
        <ul>
          {links.map(([t, h], i) => (
            <li key={t}>
              <a href={h} aria-current={i === 0 ? 'page' : undefined}>
                {t}
              </a>
            </li>
          ))}
        </ul>
        <a className="nw-bar-cta" href={profile.url} target="_blank" rel="noreferrer">
          <IgBadge />
          Follow
        </a>
      </nav>
    </div>
  )
}

function NwHead({ id, title, children }) {
  return (
    <div className="nw-head">
      <h2 id={id}>{title}</h2>
      {children}
    </div>
  )
}

function NwRow({ p, sub }) {
  return (
    <a className="nw-row" href={p.href} target="_blank" rel="noreferrer">
      <img src={p.img} alt="" loading="lazy" decoding="async" />
      <span>
        <span className="nw-by">
          By <b>{author.name.split(' ')[0]}</b>
          {p.date ? `, ${fmtLong(p.date)}` : ''}
        </span>
        <span className="nw-row-t">{p.title}</span>
        {sub && <span className="nw-row-s">{sub}</span>}
      </span>
    </a>
  )
}

function TopNews() {
  const [kind, setKind] = useState('All')
  const [rank, setRank] = useState(0)
  const kinds = ['All', ...new Set(NEWS_LIST.map((p) => p.kind))]
  const list = kind === 'All' ? NEWS_LIST : NEWS_LIST.filter((p) => p.kind === kind)
  const key = RANKS[rank][1]
  const ranked = [...reels].sort((a, b) => b[key] - a[key]).slice(0, 5)
  return (
      <section className="nw-sec" aria-labelledby="nw-top">
        <div className="nw-top">
          <div className="nw-main">
            <NwHead id="nw-top" title="Top news">
              <div className="nw-chips" role="group" aria-label="Filter the latest posts">
                {kinds.map((k) => (
                  <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)}>
                    {k}
                  </button>
                ))}
              </div>
            </NwHead>
            <div className="nw-main-in">
              <article className="nw-lead">
                <a className="nw-lead-ph" href={NEWS_LEAD.url} target="_blank" rel="noreferrer" tabIndex={-1} aria-hidden="true">
                  <img src={NEWS_LEAD.thumbnail} alt="" loading="lazy" decoding="async" />
                  <span className="nw-tag">{NEWS_LEAD.kind}</span>
                </a>
                <p className="nw-by">
                  By <b>{author.name}</b>, {fmtLong(NEWS_LEAD.date)} · {ago(NEWS_LEAD.date)}
                </p>
                <h3 className="nw-lead-t">
                  <a href={NEWS_LEAD.url} target="_blank" rel="noreferrer">
                    {NEWS_LEAD.title}
                  </a>
                </h3>
                <p className="nw-lead-s">{NEWS_LEAD.purpose}</p>
              </article>
              <div className="nw-list" aria-live="polite">
                {list.map((p) => (
                  <NwRow key={p.id} p={p} sub={p.kind} />
                ))}
              </div>
            </div>
          </div>
          <aside className="nw-rail" aria-labelledby="nw-rank">
            <div className="nw-tabs" role="tablist" aria-label="Rank the reels">
              {RANKS.map(([t], i) => (
                <button key={t} type="button" role="tab" id={i === 0 ? 'nw-rank' : undefined} aria-selected={rank === i} onClick={() => setRank(i)}>
                  {t}
                </button>
              ))}
            </div>
            <ol className="nw-rank" role="tabpanel">
              {ranked.map((r, i) => (
                <li key={r.id}>
                  <a className="nw-row" href={reelUrl(r.id)} target="_blank" rel="noreferrer">
                    <img src={`/images/instagram/${r.id}.webp`} alt="" loading="lazy" decoding="async" />
                    <span>
                      <span className="nw-by">
                        <b>P{i + 1}</b> · {compact(r[key])} {key}
                      </span>
                      <span className="nw-row-t">{r.title}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ol>
          </aside>
        </div>
      </section>
  )
}

function NewsBody({ stats }) {
  return (
    <>
      <TopNews />
      {/* feature band: the game, full width, with three of its reels under it */}
      <section className="nw-sec" aria-labelledby="nw-game">
        <NwHead id="nw-game" title={featured.title} />
        <a className="nw-band" href={featured.play} target="_blank" rel="noreferrer">
          <img src="/images/instagram/jantar-gameplay.jpg" alt="" loading="lazy" decoding="async" width="1920" height="1080" />
          <span className="nw-tag">A game I shipped</span>
          <span className="nw-band-txt">
            <span className="nw-band-t">{featured.blurb}</span>
            <span className="nw-band-by">
              By <b>{author.name}</b> · {featured.stats.map(([v, k]) => `${v} ${k.toLowerCase()}`).join(' · ')} · Play the game ›
            </span>
          </span>
        </a>
        <div className="nw-three">
          {BY_VIEWS.slice(0, 3).map((r) => (
            <NwRow key={r.id} p={{ ...r, img: `/images/instagram/${r.id}.webp`, href: reelUrl(r.id) }} sub={`${compact(r.views)} views`} />
          ))}
        </div>
      </section>

      {/* the account, with a sidebar: follow box and categories */}
      <section className="nw-sec nw-split" aria-labelledby="nw-acc">
        <div>
          <NwHead id="nw-acc" title="The account" />
          <dl className="nw-stats">
            {stats.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <p className="nw-note">Account insights from {profile.updated}; followers checked Dec 14, 2026.</p>
        </div>
        <aside className="nw-side">
          <div className="nw-follow">
            <p className="nw-follow-t">Get the next reel</p>
            <p>New reels most weeks, on Instagram.</p>
            <a href={profile.url} target="_blank" rel="noreferrer">
              <IgBadge />
              Follow @{profile.handle}
            </a>
          </div>
          <div className="nw-cats">
            <p className="nw-cats-h">Categories</p>
            <ul>
              {CATS.map(([k, n]) => (
                <li key={k}>
                  <span>{k}</span>
                  <b>{n}</b>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </section>

      {/* footer, like a news site's */}
      <footer className="nw-foot">
        <div>
          <p className="nw-foot-logo">
            The Grid <i>Times</i>
          </p>
          <p>The Instagram edition. Design reels by {author.name}, posted as @{profile.handle}.</p>
        </div>
        <div>
          <p className="nw-foot-h">Gallery</p>
          <div className="nw-gal">
            {BY_VIEWS.slice(0, 4).map((r) => (
              <a key={r.id} href={reelUrl(r.id)} target="_blank" rel="noreferrer" aria-label={r.title}>
                <img src={`/images/instagram/${r.id}.webp`} alt="" loading="lazy" decoding="async" />
              </a>
            ))}
          </div>
        </div>
        <div>
          <p className="nw-foot-h">Tags</p>
          <ul className="nw-tags">
            {CATS.map(([k]) => (
              <li key={k}>{k}</li>
            ))}
          </ul>
          <p className="nw-copy">© 2026 {author.name}</p>
        </div>
      </footer>
    </>
  )
}

/* ------------------------------------------------------------------ UI B · the section front */
function PortalB() {
  const [kind, setKind] = useState('All')
  const ranked = ITEMS.filter((p) => !p.isNew)
  const fresh = ITEMS.filter((p) => p.isNew)
  const shown = ITEMS.filter((p) => kind === 'All' || p.kind === kind)
  const counts = Object.fromEntries(KINDS.map((k) => [k, k === 'All' ? ITEMS.length : ITEMS.filter((p) => p.kind === k).length]))

  return (
    <div className="gt igt igp igp-b">
      <div className="gt-paper">
        <section className="igb-lead" aria-labelledby="igb-title">
          <div className="igb-ph">
            <span className="gt-ph-num" aria-hidden="true">
              0<i>6</i>
            </span>
            <img src="/images/content/pratik-blue-cut.webp" alt={author.name} width="1190" height="1497" />
          </div>
          <div className="igb-txt">
            <p className="gt-lbl igp-kick">
              <IgBadge /> Instagram · Season 01
            </p>
            <h1 id="igb-title">
              {author.name}’s reels cross <i>{VIEWS.replace('M', '')} million</i> views
            </h1>
            <p className="gt-deck">
              {insights.nonFollowerViewsPercent}% of the people watching don’t follow him. The account has {profile.followers} followers.
            </p>
            <p className="gt-by gt-lbl">
              <span>By the Design desk · Pune</span>
              <span>Account insights · {profile.updated}</span>
            </p>
            <Numbers />
          </div>
        </section>

        <section className="igp-sec" aria-labelledby="igb-ranked">
          <div className="igp-main">
            <Head title={<span id="igb-ranked">Most viewed</span>}>
              <span className="gt-lbl">Ranked by views</span>
            </Head>
            <ol className="igb-rank">
              {ranked.map((p) => (
                <li key={p.id}>
                  <a href={p.href} target="_blank" rel="noreferrer">
                    <b className="igp-rank">P{p.pos}</b>
                    <img src={p.img} alt="" loading="lazy" decoding="async" />
                    <span className="igp-rt">{p.title}</span>
                    <span className="igb-bar" aria-hidden="true">
                      <i style={{ width: `${Math.max(1.5, (p.views / TOP.views) * 100)}%` }} />
                    </span>
                    <span className="igb-v">{compact(p.views)}</span>
                  </a>
                </li>
              ))}
            </ol>

            <Head title="Just posted">
              <Chips value={kind} onChange={setKind} label="Filter posts by kind" />
            </Head>
            <div className="igb-grid">
              {(kind === 'All' ? fresh : shown).map((p) => (
                <a key={p.id} className="igb-card" href={p.href} target="_blank" rel="noreferrer">
                  <span className="igb-card-ph">
                    <img src={p.img} alt="" loading="lazy" decoding="async" />
                  </span>
                  <span className="gt-lbl igp-kick">{p.kind}</span>
                  <span className="igp-rt">{p.title}</span>
                  <span className="gt-lbl igp-meta">{meta(p)}</span>
                </a>
              ))}
            </div>
          </div>

          <aside className="igp-side">
            <Head title="Categories" />
            <ul className="igb-cats">
              {KINDS.map((k) => (
                <li key={k}>
                  <button type="button" aria-pressed={kind === k} onClick={() => setKind(k)}>
                    <span>{k}</span>
                    <b>{counts[k]}</b>
                  </button>
                </li>
              ))}
            </ul>
            <FollowBox dark />
          </aside>
        </section>

        <p className="igp-end">
          <span>
            Showing {ITEMS.length} of {profile.posts} posts.
          </span>
          <a className="gtf-more" href={profile.url} target="_blank" rel="noreferrer">
            Continued on Instagram — @{profile.handle} <span aria-hidden="true">›</span>
          </a>
        </p>
      </div>
    </div>
  )
}

export default function InstagramTimes() {
  // the page shows once its fonts are in (at most 0.8 s), so the lead story never jumps
  const fonts = useFontsIn()
  return (
    <div className={`cw lk igt-page${UI === 'a' ? ' igt-white' : ''}${fonts ? ' is-fonts' : ''}`}>
      <header className="cw-nav">
        <div className="cw-nav-left">
          <BackButton />
          <span className="cw-brand">
            <img src="/images/f1-logo-red.svg" alt="" />
            <span>Instagram</span>
          </span>
        </div>
        <nav className="cw-nav-right">
          <a href={profile.url} target="_blank" rel="noreferrer" className="cw-link">
            Instagram <span aria-hidden="true">↗</span>
          </a>
        </nav>
      </header>
      <Masthead />
      {SITE === 'news' && UI === 'a' && <SectionBar />}
      {UI === 'b' ? <PortalB /> : <PortalA />}
    </div>
  )
}
