import { Suspense, lazy, useEffect, useLayoutEffect, useState } from 'react'
import { Routes, Route, useLocation, useNavigationType } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import Intro from './components/Intro.jsx'
import IntroCut, { INTRO_CUT } from './components/IntroCut.jsx'
import Navbar from './components/Navbar.jsx'
import { SectionTransitionProvider } from './components/SectionTransition.jsx'
import HomeLivery from './pages/HomeLivery.jsx'

// the home is the g7 garage (the trial homes picked with ?home= are no longer part of the site)
function Home() {
  return <HomeLivery variant="g7" />
}

// Home loads with the app; every other page is its own download, fetched quietly in the
// background once home is up — so the first screen is light and later pages still open instantly.
const pages = {
  map: () => import('./pages/Map.jsx'),
  about: () => import('./pages/About.jsx'),
  caseLayout: () => import('./pages/cases/CaseLayout.jsx'),
  caseList: () => import('./pages/cases/CaseList.jsx'),
  caseDetail: () => import('./pages/cases/CaseDetail.jsx'),
  projects: () => import('./pages/Projects.jsx'),
  content: () => import('./pages/Content.jsx'),
  contact: () => import('./pages/Contact.jsx'),
  instagram: () => import('./pages/Instagram.jsx'),
  instagramTimes: () => import('./pages/InstagramTimes.jsx'),
  resume: () => import('./pages/Resume.jsx'),
  notFound: () => import('./pages/NotFound.jsx'),
}
const Map = lazy(pages.map)
const About = lazy(pages.about)
const CaseLayout = lazy(pages.caseLayout)
const CaseList = lazy(pages.caseList)
const CaseDetail = lazy(pages.caseDetail)
const Projects = lazy(pages.projects)
const Content = lazy(pages.content)
const Contact = lazy(pages.contact)
const Instagram = lazy(pages.instagram)
// trial: /instagram?edition=times shows the Instagram edition of The Grid Times
const InstagramTimes = lazy(pages.instagramTimes)
const IG_EDITION = new URLSearchParams(window.location.search).get('edition')
const Resume = lazy(pages.resume)
const NotFound = lazy(pages.notFound)

function usePrefetchPages() {
  useEffect(() => {
    const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 1200))
    const id = idle(() => {
      Object.values(pages).forEach((load) => load().catch(() => {}))
      // the About pass photo too, decoded ahead, so the ID card appears with its photo at once
      const photo = new Image()
      photo.decoding = 'async'
      photo.src = '/images/about/pratik-id.webp'
      photo.decode?.().catch(() => {})
    })
    return () => (window.cancelIdleCallback || clearTimeout)(id)
  }, [])
}
import useSmoothScroll from './hooks/useSmoothScroll.js'
import { trackPage } from './analytics.js'
import { getCaseStudy } from './data/caseStudies.js'

// each page gets its own tab title (also what analytics records for the page view)
const SITE = 'Pratik Mahajan'
const TITLES = {
  '/': `${SITE} — Product Designer`,
  '/map': `Circuit Map — ${SITE}`,
  '/about': `About — ${SITE}`,
  '/case-study': `Case Studies — ${SITE}`,
  '/projects': `Projects — ${SITE}`,
  '/content': `Content — ${SITE}`,
  '/contact': `Contact — ${SITE}`,
  '/instagram': `Instagram — ${SITE}`,
  '/resume': `Resume — ${SITE}`,
}
const titleFor = (path) => {
  const p = path.replace(/\/+$/, '') || '/'
  if (TITLES[p]) return TITLES[p]
  const study = p.startsWith('/case-study/') && getCaseStudy(p.slice(12))
  return study ? `${study.name} — Case Study — ${SITE}` : `Off track — ${SITE}`
}


const INTRO_DURATION = 2200
// the site mounts just before the intro fades, so it's there (and animating in) as the intro dissolves
const SITE_MOUNT_AT = 1700
// New pages start at the top; Back/Forward and refreshes keep the browser's own scroll restoration.
function ScrollManager() {
  const { pathname } = useLocation()
  const type = useNavigationType()
  useEffect(() => {
    document.title = titleFor(pathname)
    trackPage(pathname)
  }, [pathname])
  useLayoutEffect(() => {
    if (type !== 'PUSH' && type !== 'REPLACE') return
    // stop any smooth-scroll glide from the previous page, then jump to the top
    window.__lenis?.scrollTo(0, { immediate: true, force: true })
    window.scrollTo(0, 0)
  }, [pathname, type])
  return null
}

export default function App() {
  useSmoothScroll()
  usePrefetchPages()
  // The intro plays on every full page load: a refresh, a typed URL or an opened link.
  // Moving around inside the site never replays it.
  const [showIntro, setShowIntro] = useState(!window.__capture)
  const [siteReady, setSiteReady] = useState(Boolean(window.__capture))

  useEffect(() => {
    // the trial intros (?intro=a / ?intro=b) run their own clock and call back when to mount the site and finish
    if (!showIntro || INTRO_CUT) return
    const mount = setTimeout(() => setSiteReady(true), SITE_MOUNT_AT)
    const timer = setTimeout(() => setShowIntro(false), INTRO_DURATION)
    return () => {
      clearTimeout(mount)
      clearTimeout(timer)
    }
  }, [showIntro])

  return (
    <>
      <AnimatePresence>
        {showIntro &&
          (INTRO_CUT ? (
            <IntroCut key="intro-cut" look={INTRO_CUT} onSite={() => setSiteReady(true)} onDone={() => setShowIntro(false)} />
          ) : (
            <Intro key="intro" />
          ))}
      </AnimatePresence>

      {siteReady && (
        <SectionTransitionProvider>
          <ScrollManager />
          <Navbar />
          <main>
            <Suspense fallback={null}>
            <Routes>
              <Route path="/" element={<Home />} />
              {/* the 3D garage (src/pages/Garage.jsx) is parked for now; START goes straight to the map */}
              <Route path="/map" element={<Map />} />
              <Route path="/about" element={<About />} />
              <Route path="/case-study" element={<CaseLayout />}>
                <Route index element={<CaseList />} />
                <Route path=":slug" element={<CaseDetail />} />
              </Route>
              <Route path="/projects" element={<Projects />} />
              <Route path="/content" element={<Content />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/instagram" element={IG_EDITION === 'classic' ? <Instagram /> : <InstagramTimes />} />
              <Route path="/resume" element={<Resume />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            </Suspense>
          </main>
        </SectionTransitionProvider>
      )}
    </>
  )
}
