import { useEffect, useRef } from 'react'

/*
  Trial intros, picked with ?intro=a / b / c / d, drawn on one canvas.
  A black & white and B red: 3 s, laid out below. C (rapid fire) and D (slices) are black & white
  variations on A with faster, harder edits that run behind the words until 1.9 s; then the
  frame softly dissolves straight onto the landing page over 0.9 s, 2.8 s in all. F (slices, in colour) is the site's intro.
  Fan-edit material only: free Pexels F1 photos (credits in design-concepts/intro-footage/CREDITS.md),
  graded black & white offline; nothing from the rest of the site.
  0.00–1.00  the intense part: hard cuts of F1 photos on a quickening beat, each one pushing and
             panning with a smeared echo trail, a zoom punch and a one-frame shake on every cut.
             "SIMPLY LOVELY" arrives over it: A types it on a letter per cut, B races the two words in.
  1.00–2.45  it settles into the poster: the words with a driver standing in front of them,
             on white paper (A) or on red (B)
  2.30       the site mounts underneath
  2.45–3.00  exit: A splits open across the middle, B whips off to the left
  The cuts keep the whole frame at a similar brightness, so it stays under the flash limit.
*/
const Q = new URLSearchParams(window.location.search)
const PICK = Q.get('intro')
// endings for C–F: the soft dissolve (7) unless another trial is picked with &out=1…12 (&out=0: the strips)
const EXIT = Q.has('out') ? +Q.get('out') : 7
// the site's intro is F; ?intro=a…e show the other trials, ?intro=old the earlier red F1 intro
export const INTRO_CUT = PICK === 'old' ? null : { a: 'mono', b: 'red', c: 'rapid', d: 'slice', e: 'rapid', f: 'slice' }[PICK] || 'slice'
// E and F are C and D in colour: the same edits on colour grades of the same photos
const COLOR = PICK === 'e' || PICK === 'f' || !PICK || !['a', 'b', 'c', 'd'].includes(PICK)

const END = 3, SETTLE = 1, OUT = 2.45
// per look: when the intense part settles, when the site mounts, when the exit starts and when it ends
const TIME = {
  mono: { settle: SETTLE, site: 2.3, out: OUT, end: END },
  red: { settle: SETTLE, site: 2.3, out: OUT, end: END },
  // C and D never settle on a still poster: the cuts run behind the words until 1.9 s, then the frame
  // softly dissolves onto the site (mounted at 1.8 s) over 0.9 s; 2.8 s in all
  rapid: { settle: Infinity, site: 1.8, out: 1.9, end: 2.8 },
  slice: { settle: Infinity, site: 1.8, out: 1.9, end: 2.8 },
}
const STRIPS = { rapid: true, slice: true } // these end with the site intro's strips instead of a split or a whip
const PAPER = '#f1f0ec', INK = '#121212', NIGHT = '#0b0b0c', RED = '#e10600', CREAM = '#f6efe6'
const CUTS = { mono: [0, 0.22, 0.34, 0.46, 0.56, 0.66, 0.75, 0.84, 0.92, 1], red: [0, 0.2, 0.32, 0.44, 0.56, 0.68, 0.8, 0.9, 1] }
// one shot per cut: photo, focal point (0–1) and a pan speed (screen widths per second; the smear trails it)
const SHOTS = {
  mono: [['10', 0.5, 0.42, -0.22], ['03', 0.5, 0.6, 0.9], ['01', 0.55, 0.35, -0.35], ['11', 0.45, 0.6, 1.1], ['06', 0.55, 0.32, 0.25],
    ['05', 0.42, 0.55, -0.6], ['02', 0.5, 0.45, 0.45], ['09', 0.45, 0.6, -1], ['07', 0.3, 0.3, 0.3]],
  red: [['01', 0.55, 0.38, 0.4], ['04', 0.45, 0.5, -1], ['08', 0.55, 0.5, 0.6], ['03', 0.5, 0.6, 1.1], ['10', 0.5, 0.42, -0.3],
    ['11', 0.45, 0.6, -1.1], ['05', 0.42, 0.55, 0.6], ['07', 0.3, 0.3, -0.3]],
}
const FILES = [...new Set([...SHOTS.mono, ...SHOTS.red].map((s) => s[0]))].map((n) => `cut-${n}.jpg`).concat('driver.webp')

const clamp = (v) => Math.min(1, Math.max(0, v))
const outCubic = (p) => 1 - (1 - p) ** 3
const outExpo = (p) => (p >= 1 ? 1 : 1 - 2 ** (-10 * p))
const inOut = (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2)
// cubic-bezier easing, solved by bisection (used for the strips, on the site intro's soft curve)
const bezier = (x1, y1, x2, y2) => (x) => {
  if (x <= 0) return 0
  if (x >= 1) return 1
  const b = (a1, a2, t) => 3 * a1 * t * (1 - t) ** 2 + 3 * a2 * t * t * (1 - t) + t ** 3
  let lo = 0, hi = 1, t = x
  for (let i = 0; i < 20; i++) { t = (lo + hi) / 2; if (b(x1, x2, t) < x) lo = t; else hi = t }
  return b(y1, y2, t)
}
const soft = bezier(0.65, 0, 0.35, 1)
const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646

export default function IntroCut({ look, onSite, onDone }) {
  const root = useRef(null)
  const ref = useRef(null)
  // the callbacks change on every App render; keep the latest without restarting the intro
  const cb = useRef({ onSite, onDone })
  cb.current = { onSite, onDone }

  useEffect(() => {
    const cv = ref.current
    const ctx = cv.getContext('2d')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0, t0 = 0, site = false, done = false, W = 0, H = 0, dpr = 1, lay = null, still = null
    const timers = []
    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = window.innerWidth; H = window.innerHeight
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr)
      lay = null; still = null
    }
    size()
    window.addEventListener('resize', size)
    const grain = makeGrain(ctx)
    // first paint straight away, so nothing flashes while the photos and font load
    ctx.fillStyle = look === 'red' ? RED : NIGHT
    ctx.fillRect(0, 0, cv.width, cv.height)

    const img = {}
    const load = (f) => new Promise((r) => {
      const im = new Image()
      im.onerror = () => r()
      im.onload = () => { im._dim = dimFor(im); r() }
      im.decoding = 'async'
      const key = f.replace(/\..+$/, '')
      im.src = `/images/intro/${COLOR ? f.replace(/\.(jpg|webp)$/, '-c.$1') : f}`
      img[key] = im
    })

    const T = TIME[look]
    const draw = { mono: drawMono, red: drawRed, rapid: drawRapid, slice: drawSlice }[look]
    const paint = (t) => {
      if (!lay) lay = layout(ctx, W, H, STRIPS[look] ? 0.8 : 1) // C–F set the words a little smaller
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)
      if (STRIPS[look] && t >= T.out) {
        // the ending: the last frame, held, peels away in strips onto the site
        if (!still) {
          draw(ctx, T.out, W, H, lay, img)
          grainOver(ctx, grain, T.out, W, H, 0.5)
          still = document.createElement('canvas')
          still.width = cv.width; still.height = cv.height
          still.getContext('2d').drawImage(cv, 0, 0)
          ctx.clearRect(0, 0, W, H)
        }
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0)
        ;(EXITS[EXIT] || peel)(ctx, still, t - T.out)
        return ctx.restore()
      }
      draw(ctx, t, W, H, lay, img)
      grainOver(ctx, grain, t, W, H, t < T.settle ? 0.9 : 0.5)
    }
    // window.__introClock lets the preview renderer step through frames; the site never sets it
    const clock = () => (window.__introClock ? window.__introClock() : (performance.now() - t0) / 1000)
    const tick = () => {
      const t = Math.min(T.end, clock())
      paint(t)
      if (!site && t >= T.site) { site = true; cb.current.onSite() }
      if (t >= T.end && !done) { done = true; cb.current.onDone(); return }
      raf = requestAnimationFrame(tick)
    }
    const start = () => {
      if (reduce) {
        // reduced motion: the settled poster, still, then a short fade
        paint(Number.isFinite(T.settle) ? T.settle + 0.8 : T.out - 0.2); cb.current.onSite()
        timers.push(setTimeout(() => root.current?.classList.add('is-out'), 1400))
        timers.push(setTimeout(() => cb.current.onDone(), 1850))
        return
      }
      t0 = performance.now()
      raf = requestAnimationFrame(tick)
    }
    let alive = true
    // wait for the photos and the font, but never more than 2.5 s
    Promise.race([Promise.all([...FILES.map(load), document.fonts.load('100px Italiana')]), new Promise((r) => setTimeout(r, 2500))]).then(() => alive && start())
    return () => {
      alive = false
      cancelAnimationFrame(raf)
      timers.forEach(clearTimeout)
      window.removeEventListener('resize', size)
    }
  }, [look])

  return (
    <div ref={root} className={`intro intro-cut intro-cut--${look}`} role="img" aria-label="Simply lovely">
      <canvas ref={ref} />
    </div>
  )
}

/* ---------- type ---------- */

function layout(ctx, W, H, k = 1) {
  ctx.font = '400 100px Italiana'
  const m1 = ctx.measureText('SIMPLY'), m2 = ctx.measureText('LOVELY')
  const cap100 = ctx.measureText('SIMPLYLOVELY').actualBoundingBoxAscent || 72
  const fs = k * Math.min((100 * W * 0.88) / Math.max(m1.width, m2.width), (H * 0.66) / ((cap100 / 100) * 2.25))
  const cap = (cap100 / 100) * fs, gap = cap * 0.22
  const y1 = H / 2 - gap / 2 - cap * 0.06, y2 = H / 2 + gap / 2 + cap - cap * 0.06
  ctx.font = `400 ${fs}px Italiana`
  const word = (w, y) => {
    const width = ctx.measureText(w).width, x0 = W / 2 - width / 2
    return { w, y, width, x0, xs: [...w].map((_, i) => x0 + ctx.measureText(w.slice(0, i)).width) }
  }
  return { fs, cap, gap, ym: H / 2, a: word('SIMPLY', y1), b: word('LOVELY', y2) }
}

const font = (ctx, px) => (ctx.font = `400 ${px}px Italiana`)

// A: one letter of each word lands on every cut, with a small settle
function typeOn(ctx, L, t, color, beats, beatsB = beats, pulse = 1, W = 0, H = 0) {
  font(ctx, L.fs); ctx.fillStyle = color; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'
  ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 24
  ctx.save()
  if (pulse !== 1) { ctx.translate(W / 2, H / 2); ctx.scale(pulse, pulse); ctx.translate(-W / 2, -H / 2) }
  for (const [wd, bt] of [[L.a, beats], [L.b, beatsB]]) {
    wd.xs.forEach((x, i) => {
      const at = bt[i]
      if (t < at) return
      const s = 1 + 0.16 * (1 - outCubic(clamp((t - at) / 0.1)))
      const cx = x + ctx.measureText(wd.w[i]).width / 2, cy = wd.y - L.cap / 2
      ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-cx, -cy)
      ctx.fillText(wd.w[i], x, wd.y)
      ctx.restore()
    })
  }
  ctx.restore()
  ctx.shadowBlur = 0; ctx.shadowColor = 'transparent'
}

function words(ctx, L, color, dxA = 0, dxB = 0) {
  font(ctx, L.fs); ctx.fillStyle = color; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'
  ctx.fillText(L.a.w, L.a.x0 + dxA, L.a.y)
  ctx.fillText(L.b.w, L.b.x0 + dxB, L.b.y)
}

/* ---------- grain ---------- */

function makeGrain(ctx) {
  const c = document.createElement('canvas'); c.width = c.height = 180
  const g = c.getContext('2d'), im = g.createImageData(180, 180), r = rng(11)
  for (let i = 0; i < im.data.length; i += 4) {
    const v = r() * 255
    im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 26
  }
  g.putImageData(im, 0, 0)
  return ctx.createPattern(c, 'repeat')
}
function grainOver(ctx, pat, t, W, H, a) {
  const f = Math.floor(t * 24), ox = (f * 73) % 180, oy = (f * 131) % 180
  ctx.save(); ctx.globalAlpha = a; ctx.translate(-ox, -oy); ctx.fillStyle = pat
  ctx.fillRect(ox, oy, W, H); ctx.restore()
}

/* ---------- the cuts ---------- */

const ok = (im) => im && im.complete && im.naturalWidth > 0

// a photo filling the frame around its focal point, panning, with a smeared echo trailing the pan
function shot(ctx, im, W, H, u, [, fx, fy, v], z) {
  if (!ok(im)) return
  const s = Math.max(W / im.naturalWidth, H / im.naturalHeight) * z
  const iw = im.naturalWidth * s, ih = im.naturalHeight * s
  const pan = v * W * 0.16 * u
  const x = Math.min(0, Math.max(W - iw, W / 2 - fx * iw)) + pan, y = Math.min(0, Math.max(H - ih, H / 2 - fy * ih))
  ctx.drawImage(im, x, y, iw, ih)
  ctx.save(); ctx.globalCompositeOperation = 'screen'
  for (let k = 1; k <= 4; k++) { ctx.globalAlpha = 0.2 - k * 0.03; ctx.drawImage(im, x - v * W * 0.022 * k, y, iw, ih) }
  ctx.restore()
}

// every cut lands with a quick zoom punch and a one-frame shake
function punch(ctx, W, H, u, k) {
  const z = 1 + 0.1 * (1 - outCubic(clamp(u / 0.09)))
  const r = rng(31 + k * 7), sx = u < 0.034 ? (r() - 0.5) * 18 : 0, sy = u < 0.034 ? (r() - 0.5) * 12 : 0
  ctx.translate(W / 2 + sx, H / 2 + sy); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2)
}

function cuts(ctx, t, W, H, look, img) {
  const c = CUTS[look], k = Math.max(0, c.findIndex((v, i) => t >= v && t < c[i + 1])), u = t - c[k]
  const sh = SHOTS[look][k]
  ctx.fillStyle = NIGHT; ctx.fillRect(0, 0, W, H)
  ctx.save(); punch(ctx, W, H, u, k)
  shot(ctx, img[`cut-${sh[0]}`], W, H, u, sh, 1.08 + u * 0.25)
  ctx.restore()
  // a little darker under the type, and a vignette, so the letters always read
  const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.2, W / 2, H / 2, Math.hypot(W, H) * 0.6)
  g.addColorStop(0, 'rgba(0,0,0,0.22)'); g.addColorStop(1, 'rgba(0,0,0,0.62)')
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
  if (look === 'red') {
    // red duotone: black stays black, white turns theme red
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = RED; ctx.fillRect(0, 0, W, H); ctx.restore()
  }
}

/* ---------- the poster ---------- */

// the driver stands in front of both words: helmet across the lower half of SIMPLY, body running off the bottom
function driver(ctx, L, W, H, img, q) {
  const im = img.driver
  if (!ok(im)) return
  const top = L.a.y - L.cap * 0.62, ar = im.naturalWidth / im.naturalHeight
  const base = Math.min((H - top) * 1.3, (W * 0.8) / ar), dh = base * (1 + 0.05 * inOut(clamp(q / 1.45))), dw = dh * ar
  const rise = (1 - outExpo(clamp(q / 0.5))) * base * 0.1
  ctx.drawImage(im, W / 2 - dw / 2, top - (dh - base) * 0.5 + rise, dw, dh)
}

function poster(ctx, t, W, H, L, img, look, settle = SETTLE, withDriver = true) {
  const q = t - settle
  ctx.fillStyle = look === 'red' ? RED : PAPER; ctx.fillRect(0, 0, W, H)
  const sc = 1 + 0.03 * inOut(clamp(q / 1.45)) + 0.06 * (1 - outCubic(clamp(q / 0.28)))
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(sc, sc); ctx.translate(-W / 2, -H / 2)
  const d = look === 'red' ? 14 * inOut(clamp(q / 1.45)) : 0
  words(ctx, L, look === 'red' ? CREAM : INK, d, -d)
  ctx.restore()
  if (withDriver) driver(ctx, L, W, H, img, q)
}

/* ---------- A: black & white ---------- */

function drawMono(ctx, t, W, H, L, img) {
  if (t < SETTLE) {
    cuts(ctx, t, W, H, 'mono', img)
    typeOn(ctx, L, t, '#f6f5f0', CUTS.mono.slice(1, 7))
    return
  }
  if (t < OUT) return poster(ctx, t, W, H, L, img, 'mono')
  // exit: the poster splits open across the middle, top up and bottom down
  const p = inOut(clamp((t - OUT) / (END - OUT)))
  for (const [y0, y1, dy] of [[0, L.ym, -p * (L.ym + 40)], [L.ym, H, p * (H - L.ym + 40)]]) {
    ctx.save(); ctx.translate(0, dy); ctx.beginPath(); ctx.rect(0, y0, W, y1 - y0); ctx.clip()
    poster(ctx, OUT, W, H, L, img, 'mono'); ctx.restore()
  }
}

/* ---------- B: red ---------- */

function drawRed(ctx, t, W, H, L, img) {
  if (t < SETTLE) {
    cuts(ctx, t, W, H, 'red', img)
    slideIn(ctx, L, t, W)
    return
  }
  if (t < OUT) return poster(ctx, t, W, H, L, img, 'red')
  // exit: a whip pan to the left, leaning into it
  const e = clamp((t - OUT) / (END - OUT)) ** 3
  ctx.save(); ctx.translate(-e * W * 1.25, 0); ctx.transform(1, 0, -0.16 * e, 1, 0.16 * e * H * 0.5, 0)
  poster(ctx, OUT, W, H, L, img, 'red'); ctx.restore()
}

// B: the two words race in from opposite sides, stretched and leaning, and land upright by 0.95 s
function slideIn(ctx, L, t, W) {
  font(ctx, L.fs); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'
  for (const [wd, start, dir] of [[L.a, 0.2, -1], [L.b, 0.27, 1]]) {
    const q = clamp((t - start) / 0.7)
    if (q <= 0) continue
    const lag = (1 - q) ** 4
    for (let g = lag > 0.02 ? 3 : 0; g >= 0; g--) {
      ctx.save()
      ctx.globalAlpha = g ? 0.2 : 1; ctx.fillStyle = CREAM
      ctx.translate(wd.x0 + wd.width / 2 + dir * lag * W * 1.05 + dir * g * lag * W * 0.07, wd.y)
      ctx.transform(1 + 0.55 * lag, 0, dir * 0.42 * lag, 1, 0, 0)
      ctx.fillText(wd.w, -wd.width / 2, 0)
      ctx.restore()
    }
  }
}

/* ---------- shared bits for C and D ---------- */

// how much to darken a photo so every cut sits at about the same brightness (fast cuts, no flashing)
function dimFor(im) {
  try {
    const c = document.createElement('canvas'); c.width = c.height = 24
    const g = c.getContext('2d'); g.drawImage(im, 0, 0, 24, 24)
    const d = g.getImageData(0, 0, 24, 24).data
    let m = 0; for (let i = 0; i < d.length; i += 4) m += d[i]
    m /= (d.length / 4) * 255
    return m > 0.34 ? 1 - 0.34 / m : 0
  } catch { return 0 }
}

const FOCAL = { '01': [0.55, 0.35], '02': [0.5, 0.45], '03': [0.5, 0.6], '04': [0.45, 0.5], '05': [0.42, 0.55], '06': [0.55, 0.32],
  '07': [0.3, 0.3], '08': [0.55, 0.5], '09': [0.45, 0.6], '10': [0.5, 0.42], '11': [0.45, 0.6] }

// one photo, cover-fitted around its focal point, with the edit's moves: zoom, slide, roll, smear, zoom blur
function photo(ctx, im, W, H, id, o = {}) {
  if (!ok(im)) return
  const [fx, fy] = FOCAL[id], z = o.z ?? 1.1
  const s = Math.max(W / im.naturalWidth, H / im.naturalHeight) * z
  const iw = im.naturalWidth * s, ih = im.naturalHeight * s
  const x = Math.min(0, Math.max(W - iw, W / 2 - fx * iw)) + (o.dx || 0), y = Math.min(0, Math.max(H - ih, H / 2 - fy * ih)) + (o.dy || 0)
  ctx.save()
  if (o.rot) { ctx.translate(W / 2, H / 2); ctx.rotate(o.rot); ctx.translate(-W / 2, -H / 2) }
  ctx.drawImage(im, x, y, iw, ih)
  ctx.globalCompositeOperation = 'screen'
  for (let k = 1; k <= (o.ghosts || 0); k++) { ctx.globalAlpha = Math.max(0.03, 0.22 - k * 0.03); ctx.drawImage(im, x - o.gdx * k, y - (o.gdy || 0) * k, iw, ih) }
  for (let k = 1; o.zoomBlur && k <= 5; k++) {
    const zs = 1 + o.zoomBlur * k
    ctx.globalAlpha = 0.15
    ctx.drawImage(im, W / 2 - (W / 2 - x) * zs, H / 2 - (H / 2 - y) * zs, iw * zs, ih * zs)
  }
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
  if (im._dim) { ctx.fillStyle = `rgba(0,0,0,${im._dim})`; ctx.fillRect(-W, -H, W * 3, H * 3) }
  ctx.restore()
}

// a hand-held camera: a constant small shake and wobble
function handheld(ctx, W, H, t, amt = 1) {
  const sx = (Math.sin(t * 93) * 4 + Math.sin(t * 151) * 3) * amt, sy = (Math.cos(t * 117) * 3 + Math.sin(t * 61) * 2) * amt
  ctx.translate(W / 2 + sx, H / 2 + sy); ctx.rotate(Math.sin(t * 71) * 0.004 * amt); ctx.translate(-W / 2, -H / 2)
}

function vignette(ctx, W, H, a = 0.62) {
  const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.2, W / 2, H / 2, Math.hypot(W, H) * 0.6)
  g.addColorStop(0, 'rgba(0,0,0,0.2)'); g.addColorStop(1, `rgba(0,0,0,${a})`)
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
}

/* ---------- C: rapid fire ---------- */

// cuts quickening from 0.1 s to 0.045 s apart over the first second, then a steady 0.07 s to the end;
// every cut is a different move. The words type on in the first second and stay; the driver steps in
// front of them at 1.5 s while the cuts keep going behind.
const DRIVER_AT = 1.5
const RAPID = (() => {
  const c = [0]; let t = 0
  while (t < 3.6) { t += t < 1 ? 0.1 - 0.055 * Math.min(1, t / 0.9) : 0.07; c.push(t) }
  return c
})()
const RAPID_SEQ = ['10', '03', '01', '11', '06', '05', '02', '09', '04', '08']
const MOVES = ['punch', 'whipR', 'zoomBlur', 'roll', 'whipL', 'stutter']

function drawRapid(ctx, t, W, H, L, img) {
  {
    const k = Math.max(0, RAPID.findIndex((v, i) => t >= v && t < RAPID[i + 1])), u = t - RAPID[k], d = RAPID[k + 1] - RAPID[k]
    const id = RAPID_SEQ[k % RAPID_SEQ.length], mv = MOVES[k % MOVES.length]
    const o = { z: 1.1 + u * 0.5 }
    if (mv === 'punch') o.z = 1.06 + 0.18 * (1 - outCubic(clamp(u / 0.07)))
    if (mv === 'whipR' || mv === 'whipL') {
      const e = outCubic(clamp(u / 0.05)), dir = mv === 'whipR' ? 1 : -1
      o.dx = dir * (1 - e) * W * 0.55; o.ghosts = 6; o.gdx = dir * ((1 - e) * W * 0.05 + 5)
    }
    if (mv === 'zoomBlur') o.zoomBlur = 0.03 * (1 - outCubic(clamp(u / 0.08))) + 0.006
    if (mv === 'roll') { o.rot = (k % 2 ? 1 : -1) * 0.08 * (1 - outCubic(clamp(u / 0.08))); o.z = 1.2 }
    if (mv === 'stutter') o.z = u < d * 0.5 ? 1.1 : 1.26
    ctx.fillStyle = NIGHT; ctx.fillRect(0, 0, W, H)
    ctx.save(); handheld(ctx, W, H, t, 1.2)
    photo(ctx, img[`cut-${id}`], W, H, id, o)
    ctx.restore()
    vignette(ctx, W, H)
    // SIMPLY types on over cuts 2–7, LOVELY over 8–13, then the words kick on every cut
    const all = RAPID[13], pulse = t > all ? 1 + (t < DRIVER_AT ? 0.05 : 0.025) * (1 - outCubic(clamp(u / 0.06))) : 1
    typeOn(ctx, L, t, '#f6f5f0', RAPID.slice(2, 8), RAPID.slice(8, 14), pulse, W, H)
  }
  if (t >= DRIVER_AT) driver(ctx, L, W, H, img, t - DRIVER_AT)
}

/* ---------- D: slices ---------- */

// four edits in a row: full-frame cuts, three sliding strips, five sliding bands, then a frame inside the frame
const SLICE_SEQ = ['03', '10', '11', '06', '01', '05', '09', '02', '04', '08', '07']
function drawSlice(ctx, t, W, H, L, img) {
  // after the first pass (1.2 s) the strips, bands and frame-in-frame keep cycling behind the words, with fresh photos
  const lap = t < 1.2 ? 0 : 1 + Math.floor((t - 1.2) / 0.9), real = t
  if (lap) t = 0.3 + ((t - 1.2) % 0.9)
  const pick = (n) => SLICE_SEQ[(((n + lap * 3) % SLICE_SEQ.length) + SLICE_SEQ.length) % SLICE_SEQ.length]
  const P = (id, o) => photo(ctx, img[`cut-${id}`], W, H, id, o)
  ctx.fillStyle = NIGHT; ctx.fillRect(0, 0, W, H)
  ctx.save(); handheld(ctx, W, H, t, 0.8)
  if (t < 0.3) {
    // full-frame cuts with a zoom punch and a zoom blur
    const k = Math.floor(t / 0.075), u = t - k * 0.075
    P(pick(k), { z: 1.06 + 0.18 * (1 - outCubic(clamp(u / 0.07))), zoomBlur: k % 2 ? 0.025 * (1 - clamp(u / 0.07)) + 0.005 : 0 })
  } else if (t < 0.62) {
    // three vertical strips sliding against each other, photos swapping every 0.08 s
    const q = (t - 0.3) / 0.32, sw = Math.floor((t - 0.3) / 0.08)
    for (let j = 0; j < 3; j++) {
      ctx.save(); ctx.beginPath(); ctx.rect((j * W) / 3 + 2, 0, W / 3 - 4, H); ctx.clip()
      P(pick(sw + j + 4), { z: 1.4, dy: (j % 2 ? -1 : 1) * (q - 0.5) * H * 0.3, ghosts: 3, gdx: 0, gdy: (j % 2 ? -1 : 1) * 8 })
      ctx.restore()
    }
  } else if (t < 0.9) {
    // five horizontal bands sliding left and right, swapping every 0.07 s
    const q = (t - 0.62) / 0.28, sw = Math.floor((t - 0.62) / 0.07)
    for (let j = 0; j < 5; j++) {
      ctx.save(); ctx.beginPath(); ctx.rect(0, (j * H) / 5 + 2, W, H / 5 - 4); ctx.clip()
      P(pick(sw * 2 + j + 1), { z: 1.4, dx: (j % 2 ? 1 : -1) * (q - 0.5) * W * 0.3, ghosts: 3, gdx: (j % 2 ? 1 : -1) * 10 })
      ctx.restore()
    }
  } else {
    // a frame inside the frame: a dark moving backdrop, and a box of quick cuts in the middle
    const sw = Math.floor((t - 0.9) / 0.06), u = t - 0.9 - sw * 0.06
    P(pick(Math.floor((t - 0.9) / 0.15) + 7), { z: 1.15 + (t - 0.9) * 0.5, ghosts: 4, gdx: 14 })
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-W, -H, W * 3, H * 3)
    const bw = W * 0.5, bh = H * 0.5, bx = (W - bw) / 2, by = (H - bh) / 2
    ctx.save(); ctx.beginPath(); ctx.rect(bx, by, bw, bh); ctx.clip()
    P(pick(sw + 2), { z: 1.08 + 0.2 * (1 - outCubic(clamp(u / 0.05))) })
    ctx.restore()
    ctx.strokeStyle = 'rgba(246,245,240,0.8)'; ctx.lineWidth = 1; ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1)
  }
  ctx.restore()
  vignette(ctx, W, H, 0.55)
  // SIMPLY slams in at 0.30 s, LOVELY at 0.62 s, each with a burst of echoes; both jolt on every swap
  font(ctx, L.fs); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'
  ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 26
  t = real
  const jolt = Math.floor(t / 0.07) % 2 ? 2 : -2
  for (const [wd, at] of [[L.a, 0.3], [L.b, 0.62]]) {
    if (t < at) continue
    const e = outExpo(clamp((t - at) / 0.16)), sc = 1 + 0.7 * (1 - e)
    for (let g = e < 0.98 ? 3 : 0; g >= 0; g--) {
      const sg = sc * (1 + g * 0.06 * (1 - e)), cx = W / 2, cy = wd.y - L.cap / 2
      ctx.save(); ctx.globalAlpha = g ? 0.22 : 1; ctx.fillStyle = '#f6f5f0'
      ctx.translate(cx, cy + jolt); ctx.scale(sg, sg); ctx.translate(-cx, -cy)
      ctx.fillText(wd.w, wd.x0, wd.y)
      ctx.restore()
    }
  }
  ctx.shadowBlur = 0; ctx.shadowColor = 'transparent'
}

// C and D's last move, like the site intro but slower: twelve strips peel away, centre first,
// alternating up and down (0.8 s each on a soft ease, 0.05 s apart from the middle out)
function peel(ctx, still, u) {
  const n = 12, w = still.width, h = still.height
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0)
  for (let i = 0; i < n; i++) {
    const x0 = Math.round((w * i) / n), x1 = Math.round((w * (i + 1)) / n)
    const p = soft(clamp((u - Math.abs(i - (n - 1) / 2) * 0.05) / 0.8))
    if (p >= 1) continue
    const sw = Math.min(w - x0, x1 - x0 + 1) // a pixel of overlap, so no seams show while they're together
    ctx.drawImage(still, x0, 0, sw, h, x0, (i % 2 ? 1 : -1) * 1.01 * h * p, sw, h)
  }
  ctx.restore()
}

/* ---------- trial endings (&out=1…6); each gets the held last frame and the time since it began (0–1.1 s) ---------- */

// a slanted panel: top edge from x to x + bw, bottom edge s to the left
function slant(ctx, x, bw, s, h) {
  ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + bw, 0); ctx.lineTo(x + bw - s, h); ctx.lineTo(x - s, h); ctx.closePath()
}

// 1 broadcast stinger: a white lead, a red panel and a black tail sweep across, like a replay wipe
function stinger(ctx, still, u) {
  const w = still.width, h = still.height, s = h * 0.36, bw = w + 2 * s, lead = w * 0.05, gap = w * 0.014, tail = w * 0.07
  const from = -bw - lead - gap - s, to = w + s + tail + gap
  const x = from + (to - from) * soft(clamp(u / 1.05))
  // the frame only shows ahead of the red panel; behind it the site is already there
  ctx.save(); ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(w + s, 0); ctx.lineTo(w + s, h); ctx.lineTo(x - s, h); ctx.closePath(); ctx.clip()
  ctx.drawImage(still, 0, 0); ctx.restore()
  ctx.fillStyle = '#f6f5f0'; slant(ctx, x + bw + gap, lead, s, h); ctx.fill()
  ctx.fillStyle = RED; slant(ctx, x, bw, s, h); ctx.fill()
  ctx.fillStyle = NIGHT; slant(ctx, x - gap - tail, tail, s, h); ctx.fill()
}

// 2 lights out: five start lights come on one by one, go out together, and the frame lifts away
function lightsOut(ctx, still, u) {
  const w = still.width, h = still.height, go = 0.72, q = soft(clamp((u - go) / 0.36))
  ctx.save(); ctx.translate(0, -q * h * 1.02)
  ctx.drawImage(still, 0, 0)
  ctx.fillStyle = `rgba(0,0,0,${0.6 * outCubic(clamp(u / 0.45))})`; ctx.fillRect(0, 0, w, h)
  const r = Math.min(w, h) * 0.034, step = r * 3.3, x0 = w / 2 - step * 2, y0 = h / 2
  for (let i = 0; i < 5; i++) {
    const x = x0 + step * i, on = u >= 0.05 + i * 0.11 && u < go
    ctx.fillStyle = '#060606'
    ctx.beginPath(); ctx.roundRect(x - r * 1.35, y0 - r * 2.7, r * 2.7, r * 5.4, r * 0.5); ctx.fill()
    for (const dy of [-r * 1.25, r * 1.25]) {
      ctx.fillStyle = on ? RED : '#2a0807'
      ctx.shadowColor = on ? 'rgba(225,6,0,0.8)' : 'transparent'; ctx.shadowBlur = on ? r * 0.9 : 0
      ctx.beginPath(); ctx.arc(x, y0 + dy, r, 0, Math.PI * 2); ctx.fill()
    }
    ctx.shadowBlur = 0
  }
  ctx.restore()
}

// 3 chequered flag: the frame turns into a chequered grid that clears corner to corner
function chequer(ctx, still, u) {
  const w = still.width, h = still.height, cols = 16, c = w / cols, rows = Math.ceil(h / c)
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const odd = (x + y) % 2, d = ((x + y) / (cols + rows - 2)) * 0.55 + odd * 0.07, l = clamp((u - d) / 0.4)
    const px = x * c, py = y * c, cw = Math.min(c + 1, w - px), ch = Math.min(c + 1, h - py)
    if (l <= 0) { ctx.drawImage(still, px, py, cw, ch, px, py, cw, ch); continue }
    const a = clamp(l / 0.3), b = soft(clamp((l - 0.3) / 0.7))
    if (b >= 1) continue
    if (a < 1) ctx.drawImage(still, px, py, cw, ch, px, py, cw, ch)
    ctx.fillStyle = odd ? `rgba(246,245,240,${a})` : `rgba(14,14,15,${a})`
    const k = 1 - b, sz = c * k
    ctx.fillRect(px + (c - sz) / 2, py + (c - sz) / 2, sz, sz)
  }
}

// 4 speed whip: the frame whips off to the left with a smear trailing behind it
function whip(ctx, still, u) {
  const w = still.width, h = still.height, p = soft(clamp(u / 1.0)), dx = -p * w * 1.2, blur = Math.sin(Math.PI * p) * w * 0.07
  for (let k = 6; k >= 1; k--) { ctx.globalAlpha = 0.28 * (1 - k / 7); ctx.drawImage(still, dx + k * blur, 0) }
  ctx.globalAlpha = 1; ctx.drawImage(still, dx, 0)
  ctx.fillStyle = RED; ctx.fillRect(dx + w, 0, w * 0.012, h)
}

// 5 garage shutter: horizontal slats flip up one after another from the bottom
function shutter(ctx, still, u) {
  const w = still.width, h = still.height, n = 10, sh = h / n
  for (let i = 0; i < n; i++) {
    const p = soft(clamp((u - (n - 1 - i) * 0.06) / 0.5)), y = i * sh, dh = sh * (1 - p)
    if (p >= 1) continue
    ctx.drawImage(still, 0, y, w, sh + 1, 0, y, w, dh + 1)
    ctx.fillStyle = `rgba(0,0,0,${0.55 * p})`; ctx.fillRect(0, y, w, dh + 1)
    ctx.fillStyle = `rgba(0,0,0,${0.45 * clamp(u / 0.1)})`; ctx.fillRect(0, y + dh - Math.max(2, sh * 0.03), w, Math.max(2, sh * 0.03))
  }
}

// 6 speed slices: thin horizontal slices shoot off to the left at different moments
let SLICES = null
function slices(ctx, still, u) {
  const w = still.width, h = still.height
  if (!SLICES || SLICES.h !== h) {
    const r = rng(7), list = []; let y = 0
    while (y < h) { const sh = Math.min(h - y, h * (0.012 + r() * 0.045)); list.push([y, sh, r() * 0.45]); y += sh }
    SLICES = { h, list }
  }
  for (const [y, sh, d] of SLICES.list) {
    const p = soft(clamp((u - d) / 0.55))
    if (p >= 1) continue
    const dx = -p * w * 1.25, blur = Math.sin(Math.PI * p) * w * 0.05
    ctx.globalAlpha = 0.3; ctx.drawImage(still, 0, y, w, sh + 1, dx + blur, y, w, sh + 1)
    ctx.globalAlpha = 1; ctx.drawImage(still, 0, y, w, sh + 1, dx, y, w, sh + 1)
  }
  ctx.globalAlpha = 1
}

/* calm endings (&out=7…12): slow, even ease, no black, about 1.25 s */
const calm = (p) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(p))

// 7 soft dissolve: the frame melts into the site with a slight push in
function dissolve(ctx, still, u) {
  const w = still.width, h = still.height, p = calm(u / 0.9), k = 1 + 0.04 * p
  ctx.globalAlpha = 1 - p
  ctx.drawImage(still, (w - w * k) / 2, (h - h * k) / 2, w * k, h * k)
  ctx.globalAlpha = 1
}

// 8 feathered wipe: a very soft edge drifts across from left to right
function feather(ctx, still, u) {
  const w = still.width, h = still.height, f = w * 0.45, e = -0 + calm(u / 1.25) * (w + f)
  ctx.drawImage(still, 0, 0)
  const g = ctx.createLinearGradient(e - f, 0, e, 0)
  g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); ctx.restore()
}

// 9 curtain lift: the frame glides up, with a soft shadow on the site just under its edge
function lift(ctx, still, u) {
  const w = still.width, h = still.height, p = calm(u / 1.25), y = -p * h, sh = h * 0.12
  const g = ctx.createLinearGradient(0, y + h, 0, y + h + sh)
  g.addColorStop(0, `rgba(0,0,0,${0.3 * (1 - p)})`); g.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = g; ctx.fillRect(0, y + h, w, sh)
  ctx.drawImage(still, 0, y)
}

// 10 slow panels: four wide panels float up one after another, fading as they go
function panels(ctx, still, u) {
  const w = still.width, h = still.height, n = 4
  for (let i = 0; i < n; i++) {
    const p = calm((u - i * 0.12) / 0.89), x0 = Math.round((w * i) / n), x1 = Math.round((w * (i + 1)) / n)
    if (p >= 1) continue
    ctx.globalAlpha = 1 - p * 0.7
    ctx.drawImage(still, x0, 0, x1 - x0 + 1, h, x0, -p * h * 0.6, x1 - x0 + 1, h)
  }
  ctx.globalAlpha = 1
}

// 11 focus pull: the frame softly goes out of focus and dissolves
let SOFT = null
function focus(ctx, still, u) {
  const w = still.width, h = still.height, b = calm(u / 0.9), a = 1 - calm((u - 0.2) / 1.05)
  if (!SOFT) SOFT = document.createElement('canvas')
  const k = Math.max(0.025, (1 - b) ** 2)
  SOFT.width = Math.max(2, Math.round(w * k)); SOFT.height = Math.max(2, Math.round(h * k))
  const sc = SOFT.getContext('2d'); sc.imageSmoothingQuality = 'high'
  sc.drawImage(still, 0, 0, SOFT.width, SOFT.height)
  ctx.imageSmoothingQuality = 'high'; ctx.globalAlpha = a
  ctx.drawImage(SOFT, 0, 0, w, h)
  ctx.globalAlpha = 1
}

// 12 white wash: it eases into soft white, and the white dissolves onto the landing page
function wash(ctx, still, u) {
  const w = still.width, h = still.height, a = calm(u / 0.6), b = calm((u - 0.55) / 0.7)
  ctx.globalAlpha = 1 - b
  ctx.drawImage(still, 0, 0)
  ctx.globalAlpha = a * (1 - b); ctx.fillStyle = '#f6f5f0'; ctx.fillRect(0, 0, w, h)
  ctx.globalAlpha = 1
}

const EXITS = { 1: stinger, 2: lightsOut, 3: chequer, 4: whip, 5: shutter, 6: slices, 7: dissolve, 8: feather, 9: lift, 10: panels, 11: focus, 12: wash }
