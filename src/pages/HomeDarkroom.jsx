import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import '../styles/home-darkroom.css'

/*
  Trial home (?home=darkroom): a darkroom under red safelight. The portrait shows only as print dots;
  the pointer "develops" the real photograph wherever it passes. Touch and reduced-motion visitors get
  the full print developed for them. The main home is untouched.
*/

const NAME = 'Pratik Mahajan'
const NAV = [
  ['Case Studies', '/case-study'],
  ['About', '/about'],
  ['Resume', '/resume'],
  ['Contact', '/contact'],
]

export default function HomeDarkroom() {
  const nameRef = useRef(null)
  const printRef = useRef(null)
  const cursorRef = useRef(null)
  const [ready, setReady] = useState(false)
  const [developed, setDeveloped] = useState(false)
  const [fine, setFine] = useState(true)

  // fit the name to one line across the stage
  useLayoutEffect(() => {
    const el = nameRef.current
    if (!el) return
    const run = () => {
      el.style.fontSize = '100px'
      el.style.fontSize = `${(100 * el.parentElement.clientWidth) / el.scrollWidth}px`
    }
    run()
    document.fonts?.ready.then(run)
    const ro = new ResizeObserver(run)
    ro.observe(el.parentElement)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const isFine = matchMedia('(pointer: fine)').matches
    setFine(isFine)
    let alive = true
    const t = []
    document.fonts?.ready.then(() => alive && t.push(setTimeout(() => setReady(true), reduce ? 0 : 80)))
    if (reduce || !isFine) t.push(setTimeout(() => setDeveloped(true), reduce ? 0 : 1600))
    if (reduce || !isFine) return () => { alive = false; t.forEach(clearTimeout) }

    // the developer: a soft circle that follows the pointer over the print
    const print = printRef.current
    const cur = cursorRef.current
    const b0 = print.getBoundingClientRect()
    let r = 0, tr = 150, tx = b0.width * 0.5, ty = b0.height * 0.28, mx = tx, my = ty, raf
    const move = (e) => {
      const b = print.getBoundingClientRect()
      tx = e.clientX - b.left
      ty = e.clientY - b.top
      const inside = tx > 0 && ty > 0 && tx < b.width && ty < b.height
      tr = inside ? 170 : 0
      cur.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`
      cur.classList.toggle('is-big', inside)
      cur.classList.toggle('is-link', !!e.target.closest('a, button'))
    }
    const loop = () => {
      r += (tr - r) * 0.12
      mx += (tx - mx) * 0.2
      my += (ty - my) * 0.2
      print.style.setProperty('--rr', `${r}px`)
      print.style.setProperty('--mx', `${mx}px`)
      print.style.setProperty('--my', `${my}px`)
      raf = requestAnimationFrame(loop)
    }
    addEventListener('pointermove', move)
    loop()
    return () => {
      alive = false
      t.forEach(clearTimeout)
      removeEventListener('pointermove', move)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div className={`dk ${ready ? 'is-ready' : ''} ${developed ? 'is-developed' : ''} ${fine ? 'is-fine' : ''}`}>
      <div className="dk-grain" aria-hidden="true" />

      <nav className="dk-nav dk-mono" aria-label="Main">
        <Link to="/" aria-label="Pratik Mahajan, home">
          <img src="/images/f1-logo-white.svg" alt="" />
        </Link>
        <ul>
          {NAV.map(([label, to]) => (
            <li key={to}>
              <Link to={to}>{label}</Link>
            </li>
          ))}
        </ul>
      </nav>

      <p className="dk-hint dk-mono dk-up">{developed ? 'Car N° 06 · Pune' : 'Move to develop the photograph'}</p>

      <h1 className="dk-name">
        <span className="dk-name-fit" ref={nameRef} aria-label={NAME}>
          {[...NAME].map((ch, i) => (
            <span key={i} className="dk-ch" style={{ '--i': i }} aria-hidden="true">
              {ch === ' ' ? ' ' : ch}
            </span>
          ))}
        </span>
      </h1>

      <div className="dk-print" ref={printRef}>
        <img className="dk-dots" src="/images/darkroom-dots.webp" alt="" width="1122" height="1402" />
        <img className="dk-real" src="/images/driver.webp" alt="Pratik Mahajan in a race suit" width="1122" height="1402" />
      </div>

      <p className="dk-sig dk-up">Car N° 06</p>
      <ul className="dk-side dk-up" aria-label="What I do">
        <li>UX</li>
        <li>UI</li>
        <li>Visual</li>
      </ul>

      <div className="dk-info dk-up">
        <span className="dk-mono">
          <span className="dk-dot" aria-hidden="true" />
          Open to work · Pune, India
        </span>
        <p>
          <strong>Product designer.</strong> I turn messy ideas into interfaces people enjoy.
        </p>
      </div>

      {!developed && (
        <button type="button" className="dk-dev dk-mono" onClick={() => setDeveloped(true)}>
          Develop full print
        </button>
      )}

      <Link className="dk-start" to="/map">
        START
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true">
          <path d="M4 12h15M13 6l6 6-6 6" />
        </svg>
      </Link>

      <div className="dk-cursor" ref={cursorRef} aria-hidden="true" />
    </div>
  )
}
