import { useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { profile } from '../../../data/about.js'
import { poster } from '../../../data/aboutStory.js'
import '../../../styles/poster-still.css'

// About, first section (trial: /about?about=new): still poster layout, no animation.
// It starts right under the page's top bar and shares its side margins.
const NAME = `${profile.first} ${profile.last}`
const Lines = ({ of }) => of.map((t) => <span key={t}>{t} </span>)

const FONT = { family: 'Saira', wdth: [50, 125] } // wdth: the range of its own width axis

// Sets one row of letters to the full width AND the wanted cap height.
// Fonts with a width axis reach both; the others get a little letter-spacing to reach the edges.
function fitRow(el, font, width, cap) {
  const text = el.textContent.toUpperCase()
  const ctx = document.createElement('canvas').getContext('2d')
  ctx.font = `${font.italic ? 'italic ' : ''}900 100px "${font.family}"`
  const m = ctx.measureText(text)
  const capEm = ctx.measureText('T').actualBoundingBoxAscent / 100
  const left = font.left ?? m.actualBoundingBoxLeft / 100 // minus the first letter's side bearing
  const bearings = font.bearings ?? (m.width - m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 100
  const probe = el.cloneNode(true)
  probe.style.cssText = 'position:absolute;visibility:hidden;width:max-content;margin:0;font-size:100px;letter-spacing:0'
  el.parentNode.append(probe)
  const em = (wdth) => {
    probe.style.fontVariationSettings = font.wdth ? `"wdth" ${wdth}` : 'normal'
    return probe.getBoundingClientRect().width / 100 - bearings
  }
  let [a, b] = font.wdth || [100, 100]
  for (let i = 0; font.wdth && i < 12; i++) {
    const mid = (a + b) / 2
    if (em(mid) > width / (cap / capEm)) b = mid
    else a = mid
  }
  const size = Math.min(cap / capEm, width / em(a))
  const gap = Math.max(0, (width - size * em(a)) / (text.length - 1))
  probe.remove()
  // line-height is 1: move the tops of the capitals up to the top of the box
  const up = capEm - 0.5 - (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 200
  Object.assign(el.style, {
    fontSize: `${size}px`,
    fontVariationSettings: font.wdth ? `"wdth" ${a}` : 'normal',
    letterSpacing: `${gap}px`,
    marginLeft: `${left}em`,
    marginTop: `${up}em`,
  })
  return size * capEm
}

export default function PosterStill() {
  const section = useRef(null)
  const name = useRef(null)

  useLayoutEffect(() => {
    const fit = () => {
      const css = getComputedStyle(section.current)
      const cap = (parseFloat(css.getPropertyValue('--cap')) / 100) * section.current.clientHeight
      const height = fitRow(name.current, FONT, section.current.clientWidth - 2 * parseFloat(css.paddingLeft), cap)
      section.current.style.setProperty('--name', `${height}px`)
    }
    fit()
    document.fonts.load(`900 100px ${FONT.family}`).then(fit)
    document.fonts.addEventListener('loadingdone', fit) // the font can arrive after the first fit
    const ro = new ResizeObserver(fit)
    ro.observe(section.current)
    return () => {
      ro.disconnect()
      document.fonts.removeEventListener('loadingdone', fit)
    }
  }, [])

  return (
    <section className="ps" ref={section} aria-label="About">
      <h1 aria-label={NAME}>
        <span ref={name}>{profile.first}</span>
      </h1>
      <img className="ps-me" src="/images/about/pratik-dark.webp" width="1214" height="1521" alt={`${NAME}, arms crossed, in sunglasses`} />

      <p className="ps-last" aria-hidden="true">
        {profile.last}
      </p>
      <div className="ps-t ps-who">
        <p>
          <Lines of={[profile.role, profile.base]} />
        </p>
        <ul aria-label="What I do">
          {poster.does.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      </div>
      <nav className="ps-t ps-menu" aria-label="Quick links">
        <Link to="/case-study">My work</Link>
        <a href="/resume.pdf" download="Pratik-Mahajan-Resume.pdf">
          Résumé
        </a>
        <Link to="/contact">Contact</Link>
      </nav>
      <p className="ps-t ps-proof">
        <Lines of={['1.5M+ LinkedIn', 'impressions']} />
      </p>
      <p className="ps-t ps-into">
        <Lines of={poster.into} />
      </p>
      <p className="ps-num">
        <b>{profile.number}</b>
        <span className="ps-t">
          <Lines of={['Race', 'number']} />
        </span>
      </p>

      <p className="ps-quote">
        <span>Messy ideas </span>
        <span>into interfaces </span>
        <span>
          <i aria-hidden="true">
            <b>{profile.number}</b>
          </i>
          people trust
        </span>
      </p>
    </section>
  )
}
