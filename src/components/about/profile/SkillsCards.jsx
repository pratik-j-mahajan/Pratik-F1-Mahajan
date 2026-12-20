import { skills } from '../../../data/aboutStory.js'
import { tools } from '../../../data/skills.js'
import { ToolMark } from './Profile.jsx'
import '../../../styles/skills-cards.css'

/*
  "Skills & tools" on the improved About page (?about=new): four calm cards, each with the real work,
  one line and its project; the tools below. Sits in the page's column, like "At a glance".
  The earlier takes are archived in design-concepts/about/skills-takes.
*/
export const PROJECT = {
  mt: { name: 'My Things', href: 'https://www.behance.net/gallery/256063241/My-Things' },
  lays: { name: 'Lay’s concept' },
  blinkit: { name: 'Blinkit concept', href: 'https://www.linkedin.com/feed/update/urn:li:share:7500051209689681921/' },
  upi: { name: 'United UPI', href: 'https://pratik-j-mahajan.github.io/UNITED-UPI---Case-Study/' },
}
const ROWS = [
  ['Tools', tools.filter((t) => !t.ai)],
  ['AI tools', tools.filter((t) => t.ai)],
]

const Project = ({ img }) => {
  const p = PROJECT[img]
  return p.href ? (
    <a className="sx-link" href={p.href} target="_blank" rel="noreferrer">
      {p.name} <span aria-hidden="true">↗</span>
    </a>
  ) : (
    <span className="sx-link">{p.name}</span>
  )
}

export default function SkillsCards() {
  return (
    <section className="sx" aria-labelledby="pn-skills-title">
      <h2 id="pn-skills-title" className="prx-kicker">
        Skills &amp; tools
      </h2>
      <ul className="sx-cards">
        {skills.map((s) => (
          <li key={s.name}>
            <span className="sx-tile">
              <img src={`/images/about/work/${s.img}.webp`} alt={s.alt} width={s.w} height={s.h} loading="lazy" decoding="async" />
            </span>
            <h3>{s.name}</h3>
            <p>{s.line}</p>
            <Project img={s.img} />
          </li>
        ))}
      </ul>
      <div className="sx-tools">
        {ROWS.map(([label, list]) => (
          <div key={label}>
            <h3>{label}</h3>
            <ul>
              {list.map((t) => (
                <li key={t.name}>
                  <span className="sx-mark">
                    <ToolMark tool={t} />
                  </span>
                  {t.name}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
