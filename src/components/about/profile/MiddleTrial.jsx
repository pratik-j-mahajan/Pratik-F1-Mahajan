import { skills, glance } from '../../../data/aboutStory.js'
import { tools } from '../../../data/skills.js'
import { PROJECT } from './SkillsCards.jsx'
import '../../../styles/middle-trial.css'

/*
  Trial (?about=new&mid=1..3): the middle of the About page (skills, tools, at a glance) rebuilt in the
  poster's own language: white, red Saira caps, the poster's side margins, numbers with stacked labels
  like "06 RACE NUMBER". No boxes, no grey tiles, no colour logos.
*/
export const MIDS = ['Cards (now)', 'Index', 'Spec sheet', 'Work strip']

const Link = ({ img }) => {
  const p = PROJECT[img]
  return p.href ? (
    <a className="mt-link" href={p.href} target="_blank" rel="noreferrer">
      {p.name} <span aria-hidden="true">↗</span>
    </a>
  ) : (
    <span className="mt-link">{p.name}</span>
  )
}

const Label = ({ children, as: T = 'h2', id }) => (
  <T className="mt-label" id={id}>
    {children}
  </T>
)

const ToolLine = ({ ai }) => (
  <p className="mt-tools">{tools.filter((t) => !!t.ai === ai).map((t) => t.name).join('  ·  ')}</p>
)

const Numbers = () => (
  <ul className="mt-nums">
    {glance.map((f) => (
      <li key={f.k}>
        <b>{f.v}</b>
        <span>
          {f.k}
          <br />
          <i>{f.s}</i>
        </span>
      </li>
    ))}
  </ul>
)

// 1 · an index: the skills read as one big typographic list
const Index = () => (
  <>
    <Label id="mt-title">What I do</Label>
    <ul className="mt-index">
      {skills.map((s) => (
        <li key={s.name}>
          <h3>{s.name}</h3>
          <p>{s.line}</p>
          <Link img={s.img} />
        </li>
      ))}
    </ul>
    <div className="mt-row">
      <Label as="h3">Tools</Label>
      <ToolLine ai={false} />
    </div>
    <div className="mt-row">
      <Label as="h3">AI tools</Label>
      <ToolLine ai />
    </div>
    <Numbers />
  </>
)

// 2 · a spec sheet: one label column on the left, everything else lines up on the right
const Spec = () => (
  <dl className="mt-spec">
    <dt className="mt-label" id="mt-title">What I do</dt>
    <dd>
      <ul className="mt-pairs">
        {skills.map((s) => (
          <li key={s.name}>
            <h3>{s.name}</h3>
            <p>{s.line}</p>
            <Link img={s.img} />
          </li>
        ))}
      </ul>
    </dd>
    <dt className="mt-label">Tools</dt>
    <dd><ToolLine ai={false} /></dd>
    <dt className="mt-label">AI tools</dt>
    <dd><ToolLine ai /></dd>
    <dt className="mt-label">In numbers</dt>
    <dd><Numbers /></dd>
  </dl>
)

// 3 · the work itself on one floor, no tiles; captions in the poster's small red caps
const Strip = () => (
  <>
    <Label id="mt-title">What I do</Label>
    <ul className="mt-strip">
      {skills.map((s) => (
        <li key={s.name}>
          <span className="mt-floor">
            <img src={`/images/about/work/${s.img}.webp`} alt={s.alt} width={s.w} height={s.h} loading="lazy" decoding="async" />
          </span>
          <h3 className="mt-label">{s.name}</h3>
          <p>{s.line}</p>
          <Link img={s.img} />
        </li>
      ))}
    </ul>
    <div className="mt-row">
      <Label as="h3">Tools</Label>
      <ToolLine ai={false} />
    </div>
    <div className="mt-row">
      <Label as="h3">AI tools</Label>
      <ToolLine ai />
    </div>
    <Numbers />
  </>
)

const V = { 1: Index, 2: Spec, 3: Strip }
export default function MiddleTrial({ v }) {
  const Body = V[v]
  return (
    <section className={`mt mt--${v}`} aria-labelledby="mt-title">
      <Body />
    </section>
  )
}

export const MidPicker = ({ v }) => (
  <nav className="mt-pick" aria-label="Middle section versions">
    {MIDS.map((name, n) => (
      <a key={name} href={`/about?capture&about=new${n ? `&mid=${n}` : ''}#skills`} aria-current={n === v ? 'page' : undefined}>
        {name}
      </a>
    ))}
  </nav>
)
