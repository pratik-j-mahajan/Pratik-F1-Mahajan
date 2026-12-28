/* 3D background trials for the main demo (?home=r3&bg=1 … 5). Loaded only when &bg is set.
   1 wind tunnel · 2 car-paint 06 · 3 the circuit is the door   → BgFX (behind the photo)
   4 photo in 3D · 5 engine heat haze                           → PhotoFX (inside the photo box) */
import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'
import * as THREE from 'three'

const PHOTO = '/images/driver.webp'
export const lerp = (a, b, k) => a + (b - a) * k

/* ---------------- shared helpers ---------------- */

// is the pointer (or keyboard focus) on START?
export function useHot() {
  const hot = useRef(false)
  useEffect(() => {
    const sel = '.px, .rf-go button'
    const on = (e) => {
      if (e.target.closest?.(sel)) hot.current = true
    }
    const off = (e) => {
      if (e.target.closest?.(sel) && !e.relatedTarget?.closest?.(sel)) hot.current = false
    }
    document.addEventListener('pointerover', on)
    document.addEventListener('pointerout', off)
    document.addEventListener('focusin', on)
    document.addEventListener('focusout', off)
    return () => {
      document.removeEventListener('pointerover', on)
      document.removeEventListener('pointerout', off)
      document.removeEventListener('focusin', on)
      document.removeEventListener('focusout', off)
    }
  }, [])
  return hot
}

// pointer: px in the window plus -1…1 across it
export function usePointerRef() {
  const p = useRef({ x: -9999, y: -9999, nx: 0, ny: 0, in: false })
  useEffect(() => {
    const move = (e) => {
      if (e.pointerType === 'touch') return
      p.current = { x: e.clientX, y: e.clientY, nx: (e.clientX / innerWidth) * 2 - 1, ny: (e.clientY / innerHeight) * 2 - 1, in: true }
    }
    const leave = () => (p.current = { ...p.current, x: -9999, y: -9999, in: false })
    window.addEventListener('pointermove', move)
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [])
  return p
}

export function useLatest(v) {
  const r = useRef(v)
  r.current = v
  return r
}

export function loadImage(src) {
  return new Promise((res, rej) => {
    const im = new Image()
    im.onload = () => res(im)
    im.onerror = rej
    im.src = src
  })
}

// the photo's alpha at a small size: 1 = him, 0 = air
export async function photoMask(w, h) {
  const im = await loadImage(PHOTO)
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d', { willReadFrequently: true })
  g.drawImage(im, 0, 0, w, h)
  const d = g.getImageData(0, 0, w, h).data
  const m = new Uint8Array(w * h)
  for (let i = 0; i < w * h; i++) m[i] = d[i * 4 + 3] > 110 ? 1 : 0
  return m
}

// two-pass chamfer distance to the nearest "feature" cell
export function distance(feature, w, h) {
  const d = new Float32Array(w * h)
  for (let i = 0; i < w * h; i++) d[i] = feature[i] ? 0 : 1e9
  const b = Math.SQRT2
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x
      let v = d[i]
      if (!v) continue
      if (x > 0) v = Math.min(v, d[i - 1] + 1)
      if (y > 0) {
        v = Math.min(v, d[i - w] + 1)
        if (x > 0) v = Math.min(v, d[i - w - 1] + b)
        if (x < w - 1) v = Math.min(v, d[i - w + 1] + b)
      }
      d[i] = v
    }
  for (let y = h - 1; y >= 0; y--)
    for (let x = w - 1; x >= 0; x--) {
      const i = y * w + x
      let v = d[i]
      if (!v) continue
      if (x < w - 1) v = Math.min(v, d[i + 1] + 1)
      if (y < h - 1) {
        v = Math.min(v, d[i + w] + 1)
        if (x < w - 1) v = Math.min(v, d[i + w + 1] + b)
        if (x > 0) v = Math.min(v, d[i + w - 1] + b)
      }
      d[i] = v
    }
  return d
}

export function photoBox(canvas) {
  const el = canvas.closest('.st')?.querySelector('.st-driver')
  return el ? el.getBoundingClientRect() : null
}

/* ---------------- 1 · WIND TUNNEL ----------------
   Smoke lines flow left to right and part around his outline; the pointer is a second body in the
   flow. START hover speeds the air up, lights out turns it into a rush. */
function WindTunnel({ race, reduce }) {
  const ref = useRef(null)
  const hot = useHot()
  const ptr = usePointerRef()
  const raceRef = useLatest(race)

  useEffect(() => {
    const cv = ref.current
    const ctx = cv.getContext('2d')
    let W = 0, H = 0, raf = 0, dead = false
    const GW = 112, GH = 140
    let dOut = null, dIn = null, mask = null
    let parts = []

    const size = () => {
      const r = cv.getBoundingClientRect()
      const dpr = Math.min(devicePixelRatio || 1, 1.5)
      W = r.width
      H = r.height
      cv.width = W * dpr
      cv.height = H * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      lanes = Math.ceil(H / LANE) + 1
      const per = Math.ceil(W / 46)
      parts = []
      for (let l = 0; l < lanes; l++) for (let j = 0; j < per; j++) parts.push(spawn(l, (j / per) * W))
    }
    // smoke rake: one nozzle every LANE px down the left edge, so the lines come out parallel
    const LANE = 22
    let lanes = 0
    const spawn = (l, x = -Math.random() * 6) => ({ x, y: l * LANE + 6, l, pale: l % 4 === 0 })
    const ro = new ResizeObserver(size)
    ro.observe(cv)

    const sample = (arr, gx, gy) => arr[Math.min(GH - 1, Math.max(0, gy | 0)) * GW + Math.min(GW - 1, Math.max(0, gx | 0))]

    let t = 0, speed = 2
    const step = (k, box) => {
      const r = raceRef.current
      const target = r.running ? 9 : hot.current ? 3.8 : 2
      speed = lerp(speed, target, 0.06)
      t += 0.016 * k
      const s = speed * k
      const P = ptr.current
      const c = cv.getBoundingClientRect()
      const mx = P.x - c.left, my = P.y - c.top
      const bl = box.left - c.left, bt = box.top - c.top, sc = box.width / GW
      const R = 120
      const segs = [[], []]
      for (const p of parts) {
        let vx = s, vy = Math.sin(p.x * 0.004 + p.l * 0.7 + t * 0.5) * 0.05 * s
        // his body
        const gx = (p.x - bl) / sc, gy = (p.y - bt) / sc
        // above the shoulders the air goes round him; lower down it passes behind (it is 3D air)
        if (dOut && gx > 1 && gy > 1 && gx < GW - 2 && gy < GH * 0.5) {
          const ix = gx | 0, iy = gy | 0
          if (mask[iy * GW + ix]) {
            // inside the cut-out (hidden behind the photo): slide out the nearest way
            const nx = -(sample(dIn, gx + 1, gy) - sample(dIn, gx - 1, gy))
            const ny = -(sample(dIn, gx, gy + 1) - sample(dIn, gx, gy - 1))
            const l = Math.hypot(nx, ny) || 1
            vx += (nx / l) * s * 1.6
            vy += (ny / l) * s * 1.6
          } else {
            const d = sample(dOut, gx, gy) * sc
            if (d < R) {
              let nx = sample(dOut, gx + 1, gy) - sample(dOut, gx - 1, gy)
              let ny = sample(dOut, gx, gy + 1) - sample(dOut, gx, gy - 1)
              const l = Math.hypot(nx, ny) || 1
              nx /= l
              ny /= l
              let q = 1 - d / R
              q = q * q * (3 - 2 * q)
              const dot = vx * nx + vy * ny
              if (dot < 0) {
                vx -= nx * dot * q * 1.15
                vy -= ny * dot * q * 1.15
                // never stall head-on: slide over the top or round the side it already leans to
                const ty = ny < -0.05 ? -1 : ny > 0.05 ? 1 : -1
                vy += ty * Math.abs(nx) * -dot * q * 0.9
              }
              const up = 1 + 0.55 * q
              vx *= up
              vy *= up
            }
          }
        }
        // the pointer
        const dx = p.x - mx, dy = p.y - my, dd = Math.hypot(dx, dy)
        if (dd < 120 && dd > 0.1) {
          const nx = dx / dd, ny = dy / dd
          let q = 1 - dd / 120
          q = q * q * (3 - 2 * q)
          const dot = vx * nx + vy * ny
          if (dot < 0) {
            vx -= nx * dot * q * 1.3
            vy -= ny * dot * q * 1.3
          }
        }
        // no line ever stalls in a hollow of the outline: it slips up and over instead
        const sp = Math.hypot(vx, vy)
        if (sp < 0.6 * s) {
          vx = Math.max(vx, 0.6 * s)
          vy -= 0.9 * s
        }
        const ox = p.x, oy = p.y
        p.x += vx
        p.y += vy
        segs[p.pale ? 1 : 0].push(ox, oy, p.x, p.y)
        if (p.x > W + 10 || p.y < -20 || p.y > H + 20) Object.assign(p, spawn(p.l))
      }
      return segs
    }
    const draw = (segs, a) => {
      ctx.lineWidth = 1.25
      ctx.lineCap = 'round'
      const cols = [`rgba(70,0,0,${0.55 * a})`, `rgba(255,220,208,${0.2 * a})`]
      segs.forEach((sg, j) => {
        ctx.strokeStyle = cols[j]
        ctx.beginPath()
        for (let i = 0; i < sg.length; i += 4) {
          ctx.moveTo(sg[i], sg[i + 1])
          ctx.lineTo(sg[i + 2], sg[i + 3])
        }
        ctx.stroke()
      })
    }

    let last = performance.now()
    const frame = (now) => {
      if (dead) return
      const k = Math.min(2.5, (now - last) / 16.7)
      last = now
      const box = photoBox(cv)
      if (box) {
        ctx.globalCompositeOperation = 'destination-out'
        ctx.fillStyle = `rgba(0,0,0,${raceRef.current.running ? 0.02 : 0.03})`
        ctx.fillRect(0, 0, W, H)
        ctx.globalCompositeOperation = 'source-over'
        draw(step(k, box), 1)
      }
      raf = requestAnimationFrame(frame)
    }

    ;(async () => {
      mask = await photoMask(GW, GH)
      const air = mask.map((v) => 1 - v)
      dOut = distance(mask, GW, GH)
      dIn = distance(air, GW, GH)
      if (dead) return
      size()
      cv.classList.add('is-on')
      if (reduce) {
        // a still picture of the flow
        const box = photoBox(cv)
        for (let i = 0; i < 420 && box; i++) draw(step(1, box), 0.1)
        return
      }
      raf = requestAnimationFrame(frame)
    })()

    return () => {
      dead = true
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [reduce, hot, ptr, raceRef])

  return <canvas ref={ref} className="bgfx bgfx--1" aria-hidden="true" />
}

/* ---------------- three.js canvas helper ---------------- */
export function makeRenderer(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5))
  r.setClearColor(0x000000, 0)
  return r
}
export function fit(renderer, camera, canvas) {
  const { width, height } = canvas.getBoundingClientRect()
  if (!width || !height) return
  renderer.setSize(width, height, false)
  camera.aspect = width / height
  camera.updateProjectionMatrix()
}

/* ---------------- 2 · CAR-PAINT 06 ----------------
   His race number as a solid object in deep red clear-coat paint, standing behind him.
   Studio reflections slide across the paint as the pointer moves. */
function rrect(p, x, y, w, h, r) {
  p.moveTo(x + r, y)
  p.lineTo(x + w - r, y)
  p.quadraticCurveTo(x + w, y, x + w, y + r)
  p.lineTo(x + w, y + h - r)
  p.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  p.lineTo(x + r, y + h)
  p.quadraticCurveTo(x, y + h, x, y + h - r)
  p.lineTo(x, y + r)
  p.quadraticCurveTo(x, y, x + r, y)
}
function digits06() {
  const W = 0.62, H = 1, S = 0.17, R = 0.16, B = 0.58, G = 0.62
  const zero = new THREE.Shape()
  rrect(zero, 0, 0, W, H, R)
  const zh = new THREE.Path()
  rrect(zh, S, S, W - 2 * S, H - 2 * S, R * 0.45)
  zero.holes.push(zh)
  const o = W + G
  const six = new THREE.Shape()
  six.moveTo(o + R, 0)
  six.lineTo(o + W - R, 0)
  six.quadraticCurveTo(o + W, 0, o + W, R)
  six.lineTo(o + W, B - R)
  six.quadraticCurveTo(o + W, B, o + W - R, B)
  six.lineTo(o + S, B)
  six.lineTo(o + S, H - S)
  six.lineTo(o + W * 0.86, H - S)
  six.lineTo(o + W * 0.86, H)
  six.lineTo(o + R, H)
  six.quadraticCurveTo(o, H, o, H - R)
  six.lineTo(o, R)
  six.quadraticCurveTo(o, 0, o + R, 0)
  const sh = new THREE.Path()
  rrect(sh, o + S, S, W - 2 * S, B - 2 * S, R * 0.45)
  six.holes.push(sh)
  const g = new THREE.ExtrudeGeometry([zero, six], {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.028,
    bevelSegments: 5,
    curveSegments: 14,
  })
  // italic, like his number everywhere else
  g.applyMatrix4(new THREE.Matrix4().set(1, 0.2, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1))
  g.computeBoundingBox()
  const c = new THREE.Vector3()
  g.boundingBox.getCenter(c)
  g.translate(-c.x, -c.y, -c.z)
  return g
}

// a car-launch studio for the reflections: dark room, long soft strip lights overhead and to the sides
export function studio() {
  const room = new THREE.Scene()
  const box = new THREE.Mesh(new THREE.BoxGeometry(12, 6, 12), new THREE.MeshBasicMaterial({ color: 0x0b0b0e, side: THREE.BackSide }))
  room.add(box)
  const strip = (w, h, x, y, z, ry, rx, k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), side: THREE.DoubleSide }))
    m.position.set(x, y, z)
    m.rotation.set(rx, ry, 0)
    room.add(m)
  }
  strip(8, 0.5, 0, 2.9, -1.5, 0, Math.PI / 2, 6)
  strip(8, 0.5, 0, 2.9, 1.5, 0, Math.PI / 2, 6)
  strip(0.4, 4, -5.9, 0.5, 0, Math.PI / 2, 0, 3.5)
  strip(0.4, 4, 5.9, 0.5, 2, -Math.PI / 2, 0, 3.5)
  strip(3, 1.6, 0, 0.6, 5.9, Math.PI, 0, 1.4)
  return room
}

function Paint06({ race, reduce }) {
  const ref = useRef(null)
  const hot = useHot()
  const ptr = usePointerRef()
  const raceRef = useLatest(race)

  useEffect(() => {
    const cv = ref.current
    const renderer = makeRenderer(cv)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.05
    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    const room = studio()
    const env = pmrem.fromScene(room, 0.02).texture
    room.traverse((o) => {
      o.geometry?.dispose()
      o.material?.dispose()
    })
    scene.environment = env
    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50)
    camera.position.set(0, 0, 3.5)
    const geo = digits06()
    const mat = new THREE.MeshPhysicalMaterial({
      color: 0x7a0202,
      metalness: 0.45,
      roughness: 0.3,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.1,
    })
    const mesh = new THREE.Mesh(geo, mat)
    const group = new THREE.Group()
    group.add(mesh)
    group.position.y = 0.06
    scene.add(group)
    const key = new THREE.DirectionalLight(0xffffff, 1.2)
    key.position.set(-1, 2, 2)
    scene.add(key)

    const resize = () => {
      fit(renderer, camera, cv)
      // the pair is ~2.3 units wide: step back on narrow screens so both digits stay in frame
      camera.position.z = Math.max(3.5, 2.4 / (0.499 * camera.aspect))
    }
    const ro = new ResizeObserver(resize)
    ro.observe(cv)
    resize()

    let raf = 0, sweep = 0, scale = 1.08, push = 0, ry = 0, rx = 0
    const frame = () => {
      const P = ptr.current, r = raceRef.current
      sweep += r.running ? 0.09 : hot.current ? 0.022 : 0.003
      ry = lerp(ry, P.nx * 0.32, 0.05)
      rx = lerp(rx, P.ny * 0.12, 0.05)
      scale = lerp(scale, 1, 0.04)
      push = lerp(push, r.running ? 0.9 : 0, 0.08)
      group.rotation.set(rx, ry, 0)
      group.scale.setScalar(scale)
      group.position.z = push
      scene.environmentRotation.set(0.2, P.nx * 1.1 + sweep, 0)
      renderer.render(scene, camera)
      raf = requestAnimationFrame(frame)
    }
    if (reduce) {
      scale = 1
      group.rotation.set(0, 0, 0)
      renderer.render(scene, camera)
    } else raf = requestAnimationFrame(frame)
    cv.classList.add('is-on')

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      geo.dispose()
      mat.dispose()
      env.dispose()
      pmrem.dispose()
      renderer.dispose()
    }
  }, [reduce, hot, ptr, raceRef])

  return <canvas ref={ref} className="bgfx bgfx--2" aria-hidden="true" />
}

/* ---------------- 3 · THE CIRCUIT IS THE DOOR ----------------
   A circuit floats behind him and draws itself in; a marker laps it. On START the camera drops onto
   the grid and takes the first corner, straight into the circuit map. */
const LOOP = [
  [-4.0, 2.2], [-1.0, 2.25], [2.0, 2.2], [3.4, 2.05], [4.4, 1.5], [4.6, 0.5], [3.8, -0.25],
  [2.5, -0.15], [1.3, -0.75], [0.5, -1.9], [-0.9, -2.55], [-2.3, -2.5], [-2.9, -1.85],
  [-1.9, -1.05], [-2.5, -0.2], [-3.8, 0.35], [-4.8, 1.15], [-4.7, 1.95],
]

function ribbon(curve, n, w) {
  const pos = [], idx = []
  const up = new THREE.Vector3(0, 1, 0)
  for (let i = 0; i <= n; i++) {
    const u = i / n
    const p = curve.getPointAt(u % 1)
    const t = curve.getTangentAt(u % 1)
    const side = new THREE.Vector3().crossVectors(t, up).normalize().multiplyScalar(w / 2)
    pos.push(p.x - side.x, p.y, p.z - side.z, p.x + side.x, p.y, p.z + side.z)
    if (i < n) {
      const a = i * 2
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  return g
}
function edges(curve, n, w) {
  const out = []
  const up = new THREE.Vector3(0, 1, 0)
  for (const sgn of [-1, 1]) {
    const pts = []
    for (let i = 0; i <= n; i++) {
      const u = (i / n) % 1
      const p = curve.getPointAt(u)
      const side = new THREE.Vector3().crossVectors(curve.getTangentAt(u), up).normalize().multiplyScalar((sgn * w) / 2)
      pts.push(p.add(side))
    }
    out.push(new THREE.BufferGeometry().setFromPoints(pts))
  }
  return out
}

function CircuitDoor({ race, reduce }) {
  const ref = useRef(null)
  const hot = useHot()
  const ptr = usePointerRef()
  const raceRef = useLatest(race)

  useEffect(() => {
    const cv = ref.current
    const renderer = makeRenderer(cv)
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(34, 1, 0.05, 80)
    const home = new THREE.Vector3(0, 6.2, 8.4)
    camera.position.copy(home)
    const look = new THREE.Vector3(0, 0, 0.2)
    camera.lookAt(look)

    const curve = new THREE.CatmullRomCurve3(
      LOOP.map(([x, z], i) => new THREE.Vector3(x, Math.sin(i * 0.9) * 0.12, z)),
      true,
      'centripetal',
    )
    const N = 900, WID = 0.34
    const tg = ribbon(curve, N, WID)
    const world = new THREE.Group()
    scene.add(world)
    const track = new THREE.Mesh(tg, new THREE.MeshBasicMaterial({ color: 0x2a0000, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }))
    world.add(track)
    const lineMat = new THREE.LineBasicMaterial({ color: 0xffe2da, transparent: true, opacity: 0.3 })
    const eg = edges(curve, N, WID)
    const lines = eg.map((g) => new THREE.Line(g, lineMat))
    lines.forEach((l) => world.add(l))
    // start line
    const s0 = curve.getPointAt(0.02), t0 = curve.getTangentAt(0.02)
    const grid = new THREE.Mesh(new THREE.PlaneGeometry(WID, 0.05), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, side: THREE.DoubleSide }))
    grid.position.copy(s0).add(new THREE.Vector3(0, 0.003, 0))
    grid.rotation.x = -Math.PI / 2
    grid.rotation.z = -Math.atan2(t0.z, t0.x) + Math.PI / 2
    world.add(grid)
    // the marker and its short trail
    const car = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff }))
    world.add(car)
    const TL = 46
    const trailPos = new Float32Array(TL * 3), trailCol = new Float32Array(TL * 4)
    for (let i = 0; i < TL; i++) trailCol.set([1, 0.9, 0.86, (1 - i / TL) * 0.8], i * 4)
    const trailG = new THREE.BufferGeometry()
    trailG.setAttribute('position', new THREE.BufferAttribute(trailPos, 3))
    trailG.setAttribute('color', new THREE.BufferAttribute(trailCol, 4))
    const trail = new THREE.Line(trailG, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true }))
    world.add(trail)

    let dist = 1
    const resize = () => {
      fit(renderer, camera, cv)
      // portrait screens: stand the circuit upright and step back so it fits
      const tall = camera.aspect < 0.8
      world.rotation.y = tall ? Math.PI / 2 : 0
      dist = tall ? 1.25 : 1
    }
    const ro = new ResizeObserver(resize)
    ro.observe(cv)
    resize()

    const total = tg.index.count
    let raf = 0, drawn = reduce ? 1 : 0, u = 0.02, lapSpeed = 1 / 15, dive = 0, cx = 0, cy = 0, last = performance.now()
    const tmp = new THREE.Vector3()
    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const r = raceRef.current, P = ptr.current
      drawn = Math.min(1, drawn + dt / 1.8)
      const d = 1 - Math.pow(1 - drawn, 3)
      tg.setDrawRange(0, Math.floor((total * d) / 6) * 6)
      eg.forEach((g) => g.setDrawRange(0, Math.floor((N + 1) * d)))
      lapSpeed = lerp(lapSpeed, hot.current ? 1 / 7 : 1 / 15, 0.05)
      u = (u + lapSpeed * dt) % 1
      const cp = curve.getPointAt(u)
      car.position.copy(cp).add(tmp.set(0, 0.06, 0))
      car.visible = drawn > 0.95
      for (let i = TL - 1; i > 0; i--) trailPos.copyWithin(i * 3, (i - 1) * 3, i * 3)
      trailPos.set([car.position.x, car.position.y, car.position.z], 0)
      trailG.attributes.position.needsUpdate = true

      // lights out: drop onto the grid and take the first corner
      dive = lerp(dive, r.running ? 1 : 0, r.running ? 0.075 : 0.1)
      cx = lerp(cx, P.nx * 1.1, 0.04)
      cy = lerp(cy, P.ny * 0.5, 0.04)
      const g0 = world.localToWorld(curve.getPointAt(0.03)), g1 = world.localToWorld(curve.getPointAt(0.12))
      const e = dive * dive * (3 - 2 * dive)
      camera.position.set(
        lerp(home.x + cx, g0.x, e),
        lerp(home.y * dist - cy, g0.y + 0.18, e),
        lerp(home.z * dist, g0.z + 0.05, e),
      )
      tmp.set(lerp(look.x, g1.x, e), lerp(look.y, g1.y + 0.05, e), lerp(look.z, g1.z, e))
      camera.lookAt(tmp)
      renderer.render(scene, camera)
      raf = requestAnimationFrame(frame)
    }
    if (reduce) {
      car.position.copy(curve.getPointAt(u))
      renderer.render(scene, camera)
    } else raf = requestAnimationFrame(frame)
    cv.classList.add('is-on')

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      scene.traverse((o) => {
        o.geometry?.dispose()
        o.material?.dispose()
      })
      renderer.dispose()
    }
  }, [reduce, hot, ptr, raceRef])

  return <canvas ref={ref} className="bgfx bgfx--3" aria-hidden="true" />
}

export default function BgFX({ v, race }) {
  const reduce = useReducedMotion()
  if (v === 1) return <WindTunnel race={race} reduce={reduce} />
  if (v === 2) return <Paint06 race={race} reduce={reduce} />
  if (v === 3) return <CircuitDoor race={race} reduce={reduce} />
  return null
}

/* ---------------- 4 · PHOTO IN 3D  /  5 · HEAT HAZE ----------------
   Both redraw his real photo on the GPU, exactly over the original (which is then hidden). */
const NOISE = `
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y); }`

// depth from his outline: the further inside the silhouette, the closer to the camera
async function depthCanvas() {
  const w = 280, h = 350
  const m = await photoMask(w, h)
  const d = distance(m.map((v) => 1 - v), w, h)
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')
  const img = g.createImageData(w, h)
  for (let i = 0; i < w * h; i++) {
    const v = m[i] ? 1 - Math.exp(-d[i] / 22) : 0
    const b = Math.round(v * 255)
    img.data.set([b, b, b, 255], i * 4)
  }
  g.putImageData(img, 0, 0)
  g.filter = 'blur(3px)'
  g.drawImage(c, 0, 0)
  return c
}

export function PhotoFX({ v, race, onReady }) {
  const ref = useRef(null)
  const hot = useHot()
  const ptr = usePointerRef()
  const raceRef = useLatest(race)
  const readyRef = useLatest(onReady)

  useEffect(() => {
    const cv = ref.current
    const renderer = makeRenderer(cv)
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace // pass the photo's colours straight through
    const scene = new THREE.Scene()
    const aspect = 1122 / 1402
    let camera, mat, geo, raf = 0, dead = false
    const tex = new THREE.Texture()
    tex.colorSpace = THREE.NoColorSpace
    tex.minFilter = THREE.LinearFilter
    tex.generateMipmaps = false

    if (v === 5) {
      camera = new THREE.OrthographicCamera(-0.5, 0.5, 0.5, -0.5, 0, 1)
      geo = new THREE.PlaneGeometry(1, 1)
      mat = new THREE.ShaderMaterial({
        uniforms: { map: { value: tex }, t: { value: 0 }, amp: { value: 0.0018 } },
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy * 2., 0., 1.); }',
        fragmentShader: `${NOISE}
          uniform sampler2D map; uniform float t, amp; varying vec2 vUv;
          void main(){
            float low = pow(1. - vUv.y, 1.7);
            vec2 q = vec2(vUv.x * 22., vUv.y * 12. - t * 1.8);
            vec2 off = vec2(noise(q) - .5, noise(q + 7.3) - .5) * amp * (.3 + 1.6 * low);
            vec4 c = texture2D(map, vUv + off);
            gl_FragColor = vec4(c.rgb * c.a, c.a);
          }`,
        blending: THREE.NoBlending,
      })
    } else {
      camera = new THREE.PerspectiveCamera(20, aspect, 0.1, 20)
      camera.position.z = 0.5 / Math.tan(THREE.MathUtils.degToRad(10))
      geo = new THREE.PlaneGeometry(aspect, 1, 160, 200)
      const dtex = new THREE.Texture()
      dtex.minFilter = THREE.LinearFilter
      mat = new THREE.ShaderMaterial({
        uniforms: { map: { value: tex }, dmap: { value: dtex }, amt: { value: 0.15 }, L: { value: new THREE.Vector3(0, 0, 1) }, texel: { value: new THREE.Vector2(1 / 280, 1 / 350) } },
        vertexShader: `uniform sampler2D dmap; uniform float amt; varying vec2 vUv;
          void main(){ vUv = uv; vec3 p = position; p.z += texture2D(dmap, uv).r * amt;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
        fragmentShader: `uniform sampler2D map, dmap; uniform vec3 L; uniform vec2 texel; varying vec2 vUv;
          void main(){
            vec4 c = texture2D(map, vUv);
            if (c.a < .02) discard;
            float dx = texture2D(dmap, vUv + vec2(texel.x, 0.)).r - texture2D(dmap, vUv - vec2(texel.x, 0.)).r;
            float dy = texture2D(dmap, vUv + vec2(0., texel.y)).r - texture2D(dmap, vUv - vec2(0., texel.y)).r;
            vec3 n = normalize(vec3(-dx * 7., -dy * 7., 1.));
            float lam = max(dot(n, normalize(L)), 0.);
            vec3 rgb = c.rgb * mix(.84, 1.13, lam) + vec3(1., .3, .2) * pow(1. - n.z, 2.) * .12;
            gl_FragColor = vec4(rgb * c.a, c.a);
          }`,
        blending: THREE.NoBlending,
      })
      depthCanvas().then((c) => {
        if (dead) return
        dtex.image = c
        dtex.needsUpdate = true
      })
    }
    const mesh = new THREE.Mesh(geo, mat)
    scene.add(mesh)

    const resize = () => {
      const { width, height } = cv.getBoundingClientRect()
      if (width && height) renderer.setSize(width, height, false)
    }
    const ro = new ResizeObserver(resize)
    ro.observe(cv)
    resize()

    let amp = 0.0018, ry = 0, rx = 0, lx = 0, ly = 0
    const t0 = performance.now()
    const frame = (now) => {
      const r = raceRef.current, P = ptr.current
      if (v === 5) {
        const target = r.running ? (r.lit === 0 ? 0.016 : 0.004 + r.lit * 0.0018) : hot.current ? 0.0045 : 0.0018
        amp = lerp(amp, target, 0.08)
        mat.uniforms.amp.value = amp
        mat.uniforms.t.value = (now - t0) / 1000
      } else {
        ry = lerp(ry, P.nx * 0.17, 0.06)
        rx = lerp(rx, P.ny * 0.07, 0.06)
        lx = lerp(lx, P.nx, 0.08)
        ly = lerp(ly, -P.ny, 0.08)
        mesh.rotation.set(rx, ry, 0)
        mat.uniforms.L.value.set(lx * 1.2, ly * 1.2 + 0.3, 0.9)
      }
      renderer.render(scene, camera)
      raf = requestAnimationFrame(frame)
    }

    loadImage(PHOTO).then((im) => {
      if (dead) return
      tex.image = im
      tex.needsUpdate = true
      renderer.render(scene, camera)
      cv.classList.add('is-on')
      readyRef.current?.()
      raf = requestAnimationFrame(frame)
    })

    return () => {
      dead = true
      cancelAnimationFrame(raf)
      ro.disconnect()
      geo.dispose()
      mat.dispose()
      tex.dispose()
      renderer.dispose()
    }
  }, [v, hot, ptr, raceRef, readyRef])

  return <canvas ref={ref} className="photofx" aria-hidden="true" />
}
