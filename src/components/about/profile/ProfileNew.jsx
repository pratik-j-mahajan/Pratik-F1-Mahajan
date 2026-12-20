import PosterStill from './PosterStill.jsx'
import MiddleTrial, { MIDS, MidPicker } from './MiddleTrial.jsx'
import { Ticket } from './Sections.jsx'
import { Facts, Skills } from './Profile.jsx'
import AboutTop, { TOPS, TopPicker } from './AboutTop.jsx'
import '../../../styles/about-top.css'

/*
  About, improved (trial: ?about=new):
  the poster first section → skills, each with a real project, and tools → at a glance → the ticket.
*/

// &mid=1..3: trial versions of the middle section (skills, tools, at a glance)
const query = new URLSearchParams(window.location.search)
const mid = MIDS[Number(query.get('mid'))] ? Number(query.get('mid')) : 0
// &top=1..5: calm, trust-first takes on the first section (AboutTop.jsx); 0 = the poster
const top = TOPS[Number(query.get('top'))] ? Number(query.get('top')) : 9 // 9 = the chosen hero (Signed card, UX fixes)
// &top=all: the five takes on one page, one after another, to compare by scrolling
const allTops = query.get('top') === 'all'
// &below: the sections under the hero, tied to its look with small style changes (about-top.css .ab-unify)
const below = query.get('below') !== '0' // on by default; &below=0 shows the old look
// top=9: the UX-review version (its fixes live in AboutTop.jsx, SignedCardUx)
const ux = top === 9

export default function ProfileNew() {
  if (allTops)
    return (
      <>
        {Object.keys(TOPS).map((n) => (
          <div className="at-cmp" key={n} id={`top-${n}`}>
            <p className="at-cmp-label">
              <b>{n}</b> {TOPS[n]}
            </p>
            <AboutTop v={Number(n)} />
          </div>
        ))}
        {import.meta.env.DEV && !query.has('clean') && <TopPicker v="all" />}
      </>
    )
  // the original middle and ticket sit outside .pn, so the trial's styles can't touch them
  if (!mid)
    return (
      <>
        {top ? (
          <AboutTop v={top} />
        ) : (
          <div className="pn">
            <PosterStill />
          </div>
        )}
        <div className={[below && 'ab-unify', ux && 'ux-page'].filter(Boolean).join(' ') || undefined}>
          <Facts />
          <div id="skills">
            <Skills />
          </div>
          <Ticket />
        </div>
        {import.meta.env.DEV && !query.has('clean') && <TopPicker v={top} />}
      </>
    )
  return (
    <div className="pn">
      <PosterStill />
      <div id="skills">
        <MiddleTrial v={mid} />
      </div>
      <Ticket />
      {import.meta.env.DEV && !query.has('clean') && <MidPicker v={mid} />}
    </div>
  )
}
