/* Original backgrounds for the main demo, from F1 engineering and installation art (?home=r3&bg=6 … 8).
   6 · Shadow sculpture — a floating cluster of F1 parts; from one angle its shadow on the wall is "06"
   7 · Seat-fit mould — the wall is expanding foam with his imprint, lit by a raking studio light
   8 · Mechanical mirror — a wall of tilting painted tiles; START flips them into the start gantry */
import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'
import * as THREE from 'three'
import {
  lerp,
  useHot,
  usePointerRef,
  useLatest,
  photoMask,
  distance,
  makeRenderer,
  fit,
  studio,
} from './BgFX.jsx'

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const clamp01 = (v) => Math.min(1, Math.max(0, v))

/* ================================================================ 6 · SHADOW SCULPTURE */

// "06" as separate pieces (bars and rounded corners), in digit units: each digit 1 tall
function pieces06() {
  const W = 0.62, H = 1, S = 0.17, R = 0.16, B = 0.58, G = 0.5, K = 0.2
  const rects = [], corners = []
  const bar = (x0, y0, x1, y1, split = 1) => {
    for (let i = 0; i < split; i++) {
      if (x1 - x0 > y1 - y0) rects.push([x0 + ((x1 - x0) * i) / split, y0, x0 + ((x1 - x0) * (i + 1)) / split, y1])
      else rects.push([x0, y0 + ((y1 - y0) * i) / split, x1, y0 + ((y1 - y0) * (i + 1)) / split])
    }
  }
  // corner: quarter disc of radius R, centre (cx, cy), facing (sx, sy)
  const corner = (cx, cy, sx, sy) => corners.push([cx, cy, sx, sy])
  // 0
  bar(R, 0, W - R, S)
  bar(R, H - S, W - R, H)
  bar(0, R, S, H - R, 2)
  bar(W - S, R, W, H - R, 2)
  corner(R, R, -1, -1); corner(W - R, R, 1, -1); corner(R, H - R, -1, 1); corner(W - R, H - R, 1, 1)
  // 6
  const o = W + G
  bar(o + R, 0, o + W - R, S)
  bar(o, R, o + S, B, 1)
  bar(o, B, o + S, H - R, 1)
  bar(o + R, H - S, o + W * 0.86, H)
  bar(o + S, B - S, o + W - R, B)
  bar(o + W - S, R, o + W, B - R)
  corner(o + R, R, -1, -1); corner(o + W - R, R, 1, -1); corner(o + R, H - R, -1, 1); corner(o + W - R, B - R, 1, 1)
  const cx = (2 * W + G) / 2 + K * 0.5, cy = 0.5
  const sh = (x, y) => [x + K * y - cx, y - cy] // italic, centred
  const shapes = []
  for (const [x0, y0, x1, y1] of rects) {
    const s = new THREE.Shape()
    const p = [sh(x0, y0), sh(x1, y0), sh(x1, y1), sh(x0, y1)]
    s.moveTo(...p[0]); p.slice(1).forEach((q) => s.lineTo(...q)); s.closePath()
    shapes.push({ shape: s, rect: [x0, y0, x1, y1], sh })
  }
  for (const [cx0, cy0, sx, sy] of corners) {
    const s = new THREE.Shape()
    s.moveTo(...sh(cx0, cy0))
    for (let i = 0; i <= 10; i++) {
      const a = (i / 10) * (Math.PI / 2)
      s.lineTo(...sh(cx0 + sx * R * Math.cos(a), cy0 + sy * R * Math.sin(a)))
    }
    s.closePath()
    shapes.push({ shape: s, rect: null, sh })
  }
  return { shapes, width: 2 * W + G + K }
}

function ShadowSculpture({ race, reduce }) {
  const ref = useRef(null)
  const hintRef = useRef(null)
  const hot = useHot()
  const ptr = usePointerRef()
  const raceRef = useLatest(race)

  useEffect(() => {
    const cv = ref.current
    const hint = hintRef.current
    const renderer = makeRenderer(cv)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    const room = studio()
    scene.environment = pmrem.fromScene(room, 0.02).texture
    room.traverse((o) => { o.geometry?.dispose(); o.material?.dispose() })

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60)
    camera.position.set(0, 0, 10)
    fit(renderer, camera, cv)
    const aspect = camera.aspect
    const tall = aspect < 0.9
    const tan = Math.tan(THREE.MathUtils.degToRad(15))

    // the wall only shows shadow, so the red stays exactly the page's red
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.ShadowMaterial({ color: 0x2a0000, opacity: 0.5 }))
    wall.receiveShadow = true
    scene.add(wall)

    // where the 06 lands, where the sculpture floats, and the one lamp behind it on the same line
    const Hs = tall ? 2.2 : 3.5
    const C = new THREE.Vector3(tall ? 0 : 0.1, tall ? 0.35 : 0.2, 0)
    const Pz = 4.5
    const half = (10 - Pz) * tan
    const P = new THREE.Vector3(tall ? 0.36 * half * aspect : -0.66 * half * aspect, tall ? 1.05 : 0.42, Pz)
    const m = 1.14
    const L = C.clone().add(P.clone().sub(C).multiplyScalar(m))

    const lamp = new THREE.SpotLight(0xfff1e6, 7, 0, 0.62, 0.35, 2)
    lamp.position.copy(L)
    lamp.target.position.copy(C)
    lamp.castShadow = true
    lamp.shadow.mapSize.set(2048, 2048)
    lamp.shadow.camera.near = 0.2
    lamp.shadow.camera.far = 30
    lamp.shadow.bias = -0.0015
    lamp.shadow.normalBias = 0.02
    lamp.shadow.radius = 5
    scene.add(lamp, lamp.target)
    scene.add(new THREE.AmbientLight(0xffffff, 0.35))

    // the sculpture: every piece of the 06, each pushed to its own depth along the lamp's rays and
    // scaled so its shadow lands exactly in place; plus loose parts hidden inside the strokes
    const group = new THREE.Group()
    group.position.copy(P)
    scene.add(group)
    const carbon = new THREE.MeshPhysicalMaterial({ color: 0x15151a, roughness: 0.32, metalness: 0.4, clearcoat: 1, clearcoatRoughness: 0.08 })
    const paint = new THREE.MeshPhysicalMaterial({ color: 0x8c0404, roughness: 0.3, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05 })
    const steel = new THREE.MeshStandardMaterial({ color: 0xc8c8d0, roughness: 0.22, metalness: 1 })
    const gold = new THREE.MeshStandardMaterial({ color: 0xc9a24a, roughness: 0.3, metalness: 1 })
    const disposables = [carbon, paint, steel, gold, wall.geometry, wall.material]
    let seed = 7
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    const place = (mesh, wallX, wallY, s) => {
      // a point on the wall (x, y, 0) → the same ray, at scale s from the lamp
      const Q = new THREE.Vector3(C.x + wallX * Hs, C.y + wallY * Hs, 0)
      const X = L.clone().multiplyScalar(1 - s).add(Q.multiplyScalar(s))
      mesh.position.copy(X.sub(P))
    }
    const { shapes } = pieces06()
    shapes.forEach(({ shape, rect, sh }, i) => {
      const s = (L.z - (Pz + (rnd() - 0.5) * 0.75)) / L.z
      const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.06 / s, bevelEnabled: true, bevelThickness: 0.008 / s, bevelSize: 0.006 / s, bevelSegments: 2, curveSegments: 6 })
      geo.scale(Hs * s, Hs * s, s)
      disposables.push(geo)
      const mesh = new THREE.Mesh(geo, i % 3 === 0 ? paint : carbon)
      mesh.castShadow = true
      const Q = new THREE.Vector3(C.x, C.y, 0)
      const X = L.clone().multiplyScalar(1 - s).add(Q.multiplyScalar(s))
      mesh.position.copy(X.sub(P))
      group.add(mesh)
      // loose parts on the same rays, small enough to vanish inside this stroke when aligned
      if (rect) {
        const n = 1 + Math.floor(rnd() * 2)
        for (let k = 0; k < n; k++) {
          const [x0, y0, x1, y1] = rect
          const [wx, wy] = sh(lerp(x0, x1, 0.25 + rnd() * 0.5), lerp(y0, y1, 0.25 + rnd() * 0.5))
          const sj = (L.z - (Pz + (rnd() - 0.5) * 1.0)) / L.z
          const stroke = Math.min(x1 - x0, y1 - y0) * Hs * sj
          const pick = rnd()
          let g, mat
          if (pick < 0.4) { g = new THREE.CylinderGeometry(stroke * 0.32, stroke * 0.32, stroke * 0.3, 6); mat = steel } // wheel nut
          else if (pick < 0.7) { g = new THREE.TorusGeometry(stroke * 0.26, stroke * 0.07, 10, 28); mat = gold } // bearing ring
          else { g = new THREE.CylinderGeometry(stroke * 0.06, stroke * 0.06, stroke * 0.9, 10); mat = steel } // push-rod
          disposables.push(g)
          const part = new THREE.Mesh(g, mat)
          part.castShadow = true
          part.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3)
          place(part, wx, wy, sj)
          group.add(part)
        }
      }
    })

    const resize = () => fit(renderer, camera, cv)
    const ro = new ResizeObserver(resize)
    ro.observe(cv)

    const sp = new THREE.Vector3()
    let raf = 0, rx = 0.9, ry = -1.25, t0 = performance.now(), aligned = 0, last = t0
    // easing per frame, but measured in time, so it feels the same at 30, 60 or 120 fps
    const kt = (k, f) => 1 - Math.pow(1 - Math.min(k, 0.999), f)
    const frame = (now) => {
      const f = Math.min(6, Math.max(0, (now - last) / 16.7))
      last = now
      const t = (now - t0) / 1000, r = raceRef.current, p = ptr.current
      const rect = cv.getBoundingClientRect()
      sp.copy(P).project(camera)
      const sx = rect.left + (sp.x * 0.5 + 0.5) * rect.width, sy = rect.top + (-sp.y * 0.5 + 0.5) * rect.height
      let tx, ty, k = 0.06
      if (t < 3.4) {
        // opening: the mess assembles into 06, holds, then lets go
        const e = ease(clamp01((t - 0.4) / 2.2))
        tx = lerp(0.9, 0, e); ty = lerp(-1.25, 0, e); k = 1
      } else if (r.running || hot.current) {
        tx = 0; ty = 0; k = 0.12
      } else if (p.in) {
        const dx = (p.x - sx) / (rect.width * 0.28), dy = (p.y - sy) / (rect.height * 0.28)
        const d = Math.hypot(dx, dy)
        // a gentle pull into the sweet spot when the pointer is close to the sculpture
        const pull = d < 0.2 ? 0 : 1
        ty = dx * 1.15 * pull; tx = dy * 0.85 * pull
        k = d < 0.2 ? 0.1 : 0.06
      } else {
        // no pointer (phones, or the pointer is away): it finds the angle by itself every few seconds
        const c = (t - 3.4) % 7
        const settle = c > 4.2 && c < 6.4 ? 0 : 1
        tx = (0.45 * Math.sin(t * 0.31) + 0.2) * settle; ty = 0.7 * Math.sin(t * 0.23 + 1) * settle
        k = settle ? 0.04 : 0.07
      }
      rx = lerp(rx, tx, kt(k, f)); ry = lerp(ry, ty, kt(k, f))
      group.rotation.set(rx, ry, 0)
      aligned = lerp(aligned, Math.hypot(rx, ry) < 0.08 ? 1 : 0, kt(0.15, f))
      if (hint) {
        hint.style.transform = `translate(${sx - rect.left}px, ${sy - rect.top}px)`
        hint.style.opacity = t > 3.4 && !r.running ? String(0.85 * (1 - aligned)) : '0'
      }
      renderer.render(scene, camera)
      raf = requestAnimationFrame(frame)
    }
    if (reduce) {
      group.rotation.set(0, 0, 0)
      renderer.render(scene, camera)
    } else raf = requestAnimationFrame(frame)
    cv.classList.add('is-on')

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      disposables.forEach((d) => d.dispose())
      scene.environment.dispose()
      pmrem.dispose()
      renderer.dispose()
    }
  }, [reduce, hot, ptr, raceRef])

  return (
    <>
      <canvas ref={ref} className="bgfx bgfx--6" aria-hidden="true" />
      <p ref={hintRef} className="fx-hint" aria-hidden="true">
        Find the angle
      </p>
    </>
  )
}

/* ================================================================ 7 · SEAT-FIT MOULD */

const FOAM_FRAG = `
precision highp float;
uniform vec2 uRes;
uniform vec4 uBox;      // photo box in canvas px: x, y (from top), w, h
uniform sampler2D uDist; // distance outside his outline, 0…1 over 48 cells
uniform float uCell;    // px per cell
uniform vec3 uL;        // light direction
uniform float uDepth;
uniform float uTime;
varying vec2 vUv;

vec2 hash2(vec2 p){ p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
// closed-cell foam: distance to the nearest bubble centre
float cells(vec2 p){
  vec2 i = floor(p), f = fract(p); float d = 1.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(float(x), float(y)); vec2 o = hash2(i + g);
    d = min(d, length(g + o - f));
  }
  return d;
}
float distPx(vec2 px){
  vec2 u = (px - uBox.xy) / uBox.zw;
  float far = 48. * uCell;
  if (u.x < 0. || u.y < 0. || u.x > 1. || u.y > 1.) return far;
  return texture2D(uDist, vec2(u.x, 1. - u.y)).r * far;
}
float height(vec2 px){
  float R = uBox.z * 0.075;
  float d = distPx(px);
  float cav = 1. - smoothstep(0., R, d);
  cav = pow(cav, .65);
  float lip = exp(-pow((d - R * 1.05) / (R * .38), 2.)) * .2;
  float foam = (cells(px / 9.) * .6 + cells(px / 3.6) * .4);
  return (-cav + lip) * uDepth * 26. + foam * .9;
}
void main(){
  vec2 px = vec2(vUv.x, 1. - vUv.y) * uRes;
  float e = 1.5;
  float hx = height(px + vec2(e, 0.)) - height(px - vec2(e, 0.));
  float hy = height(px + vec2(0., e)) - height(px - vec2(0., e));
  vec3 n = normalize(vec3(-hx / (2. * e), hy / (2. * e), 1.));
  float shade = dot(n, uL) - uL.z;
  float d = distPx(px);
  float R = uBox.z * 0.075;
  float ao = (1. - smoothstep(0., R * 1.2, d)) * .22 * uDepth;
  float dark = clamp(-shade * 1.1 + ao, 0., .78);
  float lit = clamp(shade * .55, 0., .38);
  float a = clamp(dark + lit, 0., .85);
  gl_FragColor = vec4(vec3(1., .86, .8) * lit, a);
}`

function SeatMould({ race, reduce }) {
  const ref = useRef(null)
  const hot = useHot()
  const ptr = usePointerRef()
  const raceRef = useLatest(race)

  useEffect(() => {
    const cv = ref.current
    const renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, premultipliedAlpha: true, antialias: false })
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.25))
    renderer.setClearColor(0, 0)
    const scene = new THREE.Scene()
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    const dtex = new THREE.Texture()
    dtex.minFilter = THREE.LinearFilter
    dtex.generateMipmaps = false
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uRes: { value: new THREE.Vector2() },
        uBox: { value: new THREE.Vector4(0, 0, 1, 1) },
        uDist: { value: dtex },
        uCell: { value: 1 },
        uL: { value: new THREE.Vector3(-0.6, 0.6, 0.5).normalize() },
        uDepth: { value: 0 },
        uTime: { value: 0 },
      },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: FOAM_FRAG,
      transparent: true,
      blending: THREE.NoBlending,
    })
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat)
    scene.add(quad)
    const GW = 280, GH = 350
    let ready = false

    const size = () => {
      const r = cv.getBoundingClientRect()
      renderer.setSize(r.width, r.height, false)
      mat.uniforms.uRes.value.set(r.width, r.height)
    }
    const ro = new ResizeObserver(size)
    ro.observe(cv)
    size()

    ;(async () => {
      const m = await photoMask(GW, GH)
      const d = distance(m, GW, GH)
      const c = document.createElement('canvas')
      c.width = GW
      c.height = GH
      const g = c.getContext('2d')
      const img = g.createImageData(GW, GH)
      for (let i = 0; i < GW * GH; i++) {
        const v = Math.round(Math.min(1, d[i] / 48) * 255)
        img.data.set([v, v, v, 255], i * 4)
      }
      g.putImageData(img, 0, 0)
      g.filter = 'blur(1.5px)'
      g.drawImage(c, 0, 0)
      dtex.image = c
      dtex.needsUpdate = true
      ready = true
      cv.classList.add('is-on')
    })()

    let raf = 0, depth = 0, ang = 2.4, elev = 0.5, t0 = performance.now()
    const frame = (now) => {
      const t = (now - t0) / 1000, r = raceRef.current, p = ptr.current
      const rect = cv.getBoundingClientRect()
      const box = cv.closest('.st')?.querySelector('.st-driver')?.getBoundingClientRect()
      if (box) {
        mat.uniforms.uBox.value.set(box.left - rect.left, box.top - rect.top, box.width, box.height)
        mat.uniforms.uCell.value = box.width / GW
      }
      // the foam rises around him on load, presses a little deeper on START hover, releases at lights out
      const target = r.running ? 0 : hot.current ? 1.18 : 1
      depth = t < 2.2 ? ease(clamp01((t - 0.3) / 1.9)) : lerp(depth, target, r.running ? 0.09 : 0.06)
      mat.uniforms.uDepth.value = depth
      // the raking lamp sits where the pointer is, low across the surface
      let ta, te
      if (p.in && box) {
        const cx = box.left + box.width / 2, cy = box.top + box.height * 0.45
        ta = Math.atan2(-(p.y - cy), p.x - cx)
        te = 0.32 + 0.25 * clamp01(1 - Math.hypot(p.x - cx, p.y - cy) / rect.width)
      } else {
        ta = 2.4 + Math.sin(t * 0.25) * 0.6
        te = 0.42
      }
      let da = ta - ang
      da = Math.atan2(Math.sin(da), Math.cos(da))
      ang += da * 0.06
      elev = lerp(elev, te, 0.05)
      mat.uniforms.uL.value.set(Math.cos(ang) * Math.cos(elev), Math.sin(ang) * Math.cos(elev), Math.sin(elev))
      mat.uniforms.uTime.value = t
      if (ready) renderer.render(scene, camera)
      raf = requestAnimationFrame(frame)
    }
    if (reduce) {
      depth = 1
      const once = () => {
        if (!ready) return requestAnimationFrame(once)
        const rect = cv.getBoundingClientRect()
        const box = cv.closest('.st')?.querySelector('.st-driver')?.getBoundingClientRect()
        if (box) {
          mat.uniforms.uBox.value.set(box.left - rect.left, box.top - rect.top, box.width, box.height)
          mat.uniforms.uCell.value = box.width / GW
        }
        mat.uniforms.uDepth.value = 1
        renderer.render(scene, camera)
      }
      once()
    } else raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      quad.geometry.dispose()
      mat.dispose()
      dtex.dispose()
      renderer.dispose()
    }
  }, [reduce, hot, ptr, raceRef])

  return <canvas ref={ref} className="bgfx bgfx--7" aria-hidden="true" />
}

/* ================================================================ 8 · MECHANICAL MIRROR */

function TileMirror({ race, reduce }) {
  const ref = useRef(null)
  const hot = useHot()
  const ptr = usePointerRef()
  const raceRef = useLatest(race)

  useEffect(() => {
    const cv = ref.current
    const renderer = makeRenderer(cv)
    renderer.toneMapping = THREE.NoToneMapping
    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    const room = studio()
    scene.environment = pmrem.fromScene(room, 0.02).texture
    room.traverse((o) => { o.geometry?.dispose(); o.material?.dispose() })
    scene.add(new THREE.AmbientLight(0xffffff, 0.55))
    const sun = new THREE.DirectionalLight(0xffffff, 0.95)
    sun.position.set(-0.15, 1, 0.75)
    scene.add(sun)

    const camera = new THREE.PerspectiveCamera(20, 1, 1, 20000)
    let W = 0, H = 0, mesh = null, geo = null, n = 0, cols = 0, rows = 0, cell = 26
    let px = null, py = null, ax = null, ay = null, base06 = null, gantry = null, light = null, delay = null, flip = null, shade = null
    const front = new THREE.MeshStandardMaterial({ color: 0xd80f06, roughness: 0.4, metalness: 0.08, envMapIntensity: 0.55 })
    const side = new THREE.MeshStandardMaterial({ color: 0x4a0000, roughness: 0.6 })
    const back = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45, metalness: 0.1, envMapIntensity: 0.4 })

    const build = () => {
      const r = cv.getBoundingClientRect()
      W = r.width
      H = r.height
      if (!W || !H) return
      renderer.setSize(W, H, false)
      camera.aspect = W / H
      camera.position.set(0, 0, H / 2 / Math.tan(THREE.MathUtils.degToRad(10)))
      camera.updateProjectionMatrix()
      cell = W < 700 ? 20 : 26
      cols = Math.ceil(W / cell) + 1
      rows = Math.ceil(H / cell) + 1
      n = cols * rows
      if (mesh) { scene.remove(mesh); geo.dispose(); mesh.dispose() }
      geo = new THREE.BoxGeometry(cell * 0.9, cell * 0.9, cell * 0.16)
      mesh = new THREE.InstancedMesh(geo, [side, side, side, side, front, back], n)
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
      scene.add(mesh)
      px = new Float32Array(n); py = new Float32Array(n)
      ax = new Float32Array(n); ay = new Float32Array(n)
      base06 = new Float32Array(n); gantry = new Uint8Array(n); light = new Int8Array(n).fill(-1)
      delay = new Float32Array(n); flip = new Float32Array(n); shade = new Float32Array(n)
      // a faint 06 held in the tiles at rest: drawn with the page's own number font
      const c = document.createElement('canvas')
      c.width = cols
      c.height = rows
      const g = c.getContext('2d', { willReadFrequently: true })
      g.fillStyle = '#fff'
      g.font = `italic 900 ${Math.round(rows * 0.86)}px Saira, sans-serif`
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      const tall = W / H < 0.9
      g.fillText('0', cols * (tall ? 0.3 : 0.36), rows * 0.5)
      g.fillText('6', cols * (tall ? 0.72 : 0.64), rows * 0.5)
      const glyph = g.getImageData(0, 0, cols, rows).data
      // the start gantry: a band across the top third with five lights
      const gx0 = W * (tall ? 0.06 : 0.22), gx1 = W * (tall ? 0.94 : 0.78)
      const gy0 = H * (tall ? 0.13 : 0.075), gy1 = H * (tall ? 0.21 : 0.215)
      const lr = Math.min((gx1 - gx0) / 12, (gy1 - gy0) * 0.36)
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < cols; i++) {
          const k = j * cols + i
          const x = i * cell + cell / 2, y = j * cell + cell / 2
          px[k] = x; py[k] = y
          base06[k] = glyph[k * 4 + 3] > 120 ? 1 : 0
          const inG = x > gx0 && x < gx1 && y > gy0 && y < gy1
          gantry[k] = inG ? 1 : 0
          delay[k] = inG ? ((x - gx0) / (gx1 - gx0)) * 0.32 : 0
          if (inG) {
            for (let L = 0; L < 5; L++) {
              const lx = gx0 + ((L + 0.5) * (gx1 - gx0)) / 5, ly = (gy0 + gy1) / 2
              if (Math.hypot(x - lx, y - ly) < lr) light[k] = L
            }
          }
          // the room's light: brighter in the middle, falling off to the edges, tiny tile-to-tile variation
          const rx = (x / W - 0.5) / 0.8, ry = (y / H - 0.3) / 1.0
          shade[k] = (0.62 + 0.42 * Math.max(0, 1 - Math.hypot(rx, ry))) * (0.97 + ((i * 73 + j * 151) % 7) * 0.01)
        }
    }
    const ro = new ResizeObserver(build)
    ro.observe(cv)
    build()

    const dummy = new THREE.Object3D()
    const col = new THREE.Color()
    const ripples = []
    let lastX = -1, lastY = -1, gantryOn = 0, gantryAt = 0, wasLit = false, release = 0, t0 = performance.now(), last = t0
    const update = (now, still) => {
      if (!mesh) return
      const fr = Math.min(6, Math.max(0, (now - last) / 16.7))
      last = now
      const k14 = 1 - Math.pow(0.86, fr), k12 = 1 - Math.pow(0.88, fr)
      const t = (now - t0) / 1000, r = raceRef.current, p = ptr.current
      const rect = cv.getBoundingClientRect()
      const mx = p.in ? p.x - rect.left : -9999, my = p.in ? p.y - rect.top : -9999
      if (p.in && Math.hypot(mx - lastX, my - lastY) > 70) {
        ripples.push({ x: mx, y: my, t })
        if (ripples.length > 6) ripples.shift()
        lastX = mx; lastY = my
      }
      const want = r.running || hot.current ? 1 : 0
      if (want && !gantryOn) gantryAt = t
      gantryOn = want
      if (r.running && r.lit > 0) wasLit = true
      if (r.running && r.lit === 0 && wasLit && !release) release = t
      const intro = still ? 1 : clamp01((t - 0.2) / 1.6)
      for (let k = 0; k < n; k++) {
        const x = px[k], y = py[k]
        // at rest the 06 tiles tip away from the top light, so the number reads as a darker press in the paint
        let tx = base06[k] ? -0.36 * intro : 0, ty = 0
        // tiles near the pointer turn to face it, like a mirror following you
        const dx = mx - x, dy = my - y, d = Math.hypot(dx, dy)
        if (d < 260) {
          const f = Math.exp(-d / 110)
          ty += Math.atan2(dx, 220) * f * 1.1
          tx -= Math.atan2(dy, 220) * f * 1.1
        }
        for (const rp of ripples) {
          const age = t - rp.t
          if (age > 1.6) continue
          const rd = Math.hypot(x - rp.x, y - rp.y)
          const front = age * 520
          const w = Math.exp(-Math.pow((rd - front) / 60, 2)) * (1 - age / 1.6)
          tx += 0.5 * w
        }
        // opening: a wave sweeps across and sets every tile
        if (!still && t < 2.2) tx += Math.sin(clamp01((t * 700 - x - y * 0.4) / 300) * Math.PI) * 0.9
        // START: the gantry band turns over to its dark back, left to right
        let fl = 0
        if (gantryOn && gantry[k] && t - gantryAt > delay[k] && !release) fl = Math.PI
        if (release) {
          const front2 = (t - release) * 2400
          if (Math.hypot(x - W / 2, y - H * 0.4) < front2) fl = 0, tx += 0.6 * Math.exp(-Math.pow((Math.hypot(x - W / 2, y - H * 0.4) - front2) / 90, 2))
        }
        flip[k] = still ? fl : lerp(flip[k], fl, k14)
        ax[k] = still ? tx : lerp(ax[k], tx, k12)
        ay[k] = still ? ty : lerp(ay[k], ty, k12)
        dummy.position.set(x - W / 2, H / 2 - y, 0)
        dummy.rotation.set(-ax[k] + flip[k], ay[k], 0)
        dummy.updateMatrix()
        mesh.setMatrixAt(k, dummy.matrix)
        // colour: the back of gantry tiles is the black gantry; the light tiles glow red as they come on
        if (gantry[k] && flip[k] > 0.3) {
          const L = light[k]
          if (L >= 0 && r.running && L < r.lit) col.setRGB(1, 0.1, 0.05)
          else if (L >= 0) col.setRGB(0.16, 0.035, 0.03)
          else col.setRGB(0.05, 0.05, 0.055)
        } else col.setScalar(shade[k])
        mesh.setColorAt(k, col)
      }
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
      renderer.render(scene, camera)
    }
    let raf = 0
    const frame = (now) => {
      update(now, false)
      raf = requestAnimationFrame(frame)
    }
    document.fonts?.ready.then(() => {
      build()
      if (reduce) update(performance.now(), true)
      else raf = requestAnimationFrame(frame)
      cv.classList.add('is-on')
    })

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      geo?.dispose()
      mesh?.dispose()
      ;[front, side, back].forEach((m) => m.dispose())
      scene.environment.dispose()
      pmrem.dispose()
      renderer.dispose()
    }
  }, [reduce, hot, ptr, raceRef])

  return <canvas ref={ref} className="bgfx bgfx--8" aria-hidden="true" />
}

export default function BgFX2({ v, race }) {
  const reduce = useReducedMotion()
  if (v === 6) return <ShadowSculpture race={race} reduce={reduce} />
  if (v === 7) return <SeatMould race={race} reduce={reduce} />
  if (v === 8) return <TileMirror race={race} reduce={reduce} />
  return null
}
