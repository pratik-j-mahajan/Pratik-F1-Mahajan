// White photo-studio scene for the RB22 model (CC-BY, Dave Love on Sketchfab).
// Used by the ?home=sb / ?home=sd trial homes. mount(el, { view, fov, x, y, reflect, drag }) — renders into el with a transparent background,
// so the page's own white cove gradient shows behind the car and its soft floor shadow.
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'

const VIEWS = {
  // camera position, look-at target (car is ~5.6 m long, nose toward +Z after normalising)
  hero: { pos: [4.6, 1.15, 5.4], look: [0.15, 0.32, 0.2] },
  front3q: { pos: [3.4, 1.0, 5.6], look: [0, 0.3, 0.4] },
  side: { pos: [7.4, 0.62, 0.0], look: [0, 0.38, 0] },
  rear3q: { pos: [-4.2, 1.3, -5.2], look: [0, 0.3, -0.2] },
  low: { pos: [2.6, 0.32, 5.0], look: [0, 0.42, 0.6] },
  top: { pos: [0.01, 9.5, 0.0], look: [0, 0, 0] },
  nose: { pos: [0.9, 0.55, 4.2], look: [0, 0.3, 0.6] },
}

export async function mount(el, opts = {}) {
  const v = typeof opts.view === 'object' ? opts.view : VIEWS[opts.view || 'hero']
  let w = el.clientWidth
  let h = el.clientHeight
  // opts.keep keeps the last frame readable (for exporting stills); off by default since it slows every frame
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: !!opts.keep })
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1))
  renderer.setSize(w, h)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = opts.exposure ?? 1.0
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.VSMShadowMap
  // the lights never move, so the two big soft shadows are drawn once and redrawn only when the car turns
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  renderer.setClearColor(0xffffff, 0)
  el.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(studioEnv(), 0.02).texture
  scene.environmentIntensity = opts.env ?? 0.95

  // studio lights: big soft key from above-front, a rim from behind, and a shadow caster straight above
  const key = new THREE.DirectionalLight(0xffffff, 1.6)
  key.position.set(3, 9, 5)
  key.castShadow = opts.keyShadow !== false
  key.shadow.mapSize.set(4096, 4096)
  key.shadow.radius = 14
  key.shadow.blurSamples = 25
  key.shadow.bias = -0.0004
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 })
  scene.add(key)
  // tight contact shadow straight down, so the tyres sit on the floor
  const top = new THREE.DirectionalLight(0xffffff, 0.35)
  top.position.set(0, 12, 0.01)
  top.castShadow = true
  top.shadow.mapSize.set(4096, 4096)
  top.shadow.radius = 3
  top.shadow.bias = -0.0003
  Object.assign(top.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 })
  scene.add(top)
  const rim = new THREE.DirectionalLight(0xffffff, 0.9)
  rim.position.set(-6, 4, -6)
  scene.add(rim)
  scene.add(new THREE.HemisphereLight(0xffffff, 0xe9e9ee, 0.6))

  // floor: catches only the shadow, so it melts into the page's white
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: opts.shadow ?? 0.28 }))
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  scene.add(floor)

  // opts.buffer: the model's bytes (or a promise of them) fetched early by the page, so the download
  // runs alongside three.js instead of after it
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const gltf = opts.buffer ? await loader.parseAsync(await opts.buffer, '') : await loader.loadAsync(opts.src || '/models/rb22/rb22-web.glb')
  const car = gltf.scene
  car.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true
      o.receiveShadow = true
      const m = o.material
      if (m && /paint|color|number|detail|decal/i.test(m.name) && !m.isMeshPhysicalMaterial) {
        const p = new THREE.MeshPhysicalMaterial()
        THREE.MeshStandardMaterial.prototype.copy.call(p, m)
        p.clearcoat = 1
        p.clearcoatRoughness = 0.05
        p.roughness = Math.min(m.roughness, 0.35)
        o.material = p
      }
    }
  })
  // normalise: wheels on the floor, centred, longest side along Z
  let box = new THREE.Box3().setFromObject(car)
  let size = box.getSize(new THREE.Vector3())
  if (size.x > size.z) car.rotation.y = Math.PI / 2
  box = new THREE.Box3().setFromObject(car)
  size = box.getSize(new THREE.Vector3())
  const s = 5.6 / size.z
  car.scale.setScalar(s)
  box = new THREE.Box3().setFromObject(car)
  const c = box.getCenter(new THREE.Vector3())
  car.position.x -= c.x
  car.position.z -= c.z
  car.position.y -= box.min.y
  if (opts.flip) car.rotation.y += Math.PI
  const pivot = new THREE.Group()
  scene.add(pivot)
  pivot.add(car)
  const ghost = opts.reflect ? mirror(car, opts.reflect, opts.reflectFade) : null
  if (ghost) pivot.add(ghost)
  pivot.rotation.y = opts.turn || 0
  // opts.leanRide: the body rides on its springs with the pointer's height, over wheels that stay on the floor.
  // Everything but the wheels (discs, hubs, tyre walls) moves into its own group, kept where it was.
  const WHEEL = /disc|wheel_hub|sidewall|tyre|tire/i
  const rig = (src) => {
    const g = new THREE.Group()
    pivot.add(g)
    pivot.updateMatrixWorld(true)
    const parts = []
    src.traverse((o) => o.isMesh && !WHEEL.test(o.material?.name || '') && parts.push(o))
    parts.forEach((o) => g.attach(o))
    return g
  }
  const body = opts.leanRide ? rig(car) : null
  const bodyGhost = body && ghost ? rig(ghost) : null

  const cam = new THREE.PerspectiveCamera(opts.fov || 28, w / h, 0.1, 100)
  cam.position.set(...v.pos)
  cam.lookAt(new THREE.Vector3(...v.look))
  // shift the frame so the car can sit anywhere in the canvas (x, y in fractions of the view)
  if (opts.x || opts.y) cam.setViewOffset(w, h, -(opts.x || 0) * w, -(opts.y || 0) * h, w, h)

  // director: a one-time push-in with the car turning into pose, then the camera leans with the pointer
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const look = new THREE.Vector3(...v.look)
  const base = new THREE.Vector3(...v.pos).sub(look)
  const intro = opts.intro && !calm ? { t0: 0, dur: 2400, spin: -0.85, last: 0 } : null
  const lean = { tx: 0, ty: 0, x: 0, y: 0 }
  const ease = (t) => 1 - Math.pow(1 - t, 4)
  const pose = (k) => {
    // k: 0 at the start of the intro, 1 when settled
    const d = 1 + 0.3 * (1 - k)
    const p = base.clone().multiplyScalar(d).applyAxisAngle(new THREE.Vector3(0, 1, 0), lean.x * (opts.leanTurn ?? 0.07))
    // the camera rises and dips a touch with the pointer's height
    p.y += 0.18 * (1 - k) + lean.y * 0.14
    // opts.leanTilt: the camera also tips a touch over or under the car with the pointer's height (radians)
    if (opts.leanTilt) p.applyAxisAngle(new THREE.Vector3().crossVectors(p, cam.up).normalize(), lean.y * opts.leanTilt)
    cam.position.copy(look).add(p)
    cam.lookAt(look)
    if (intro) {
      const spin = intro.spin * (1 - k)
      pivot.rotation.y += spin - intro.last
      intro.last = spin
      renderer.shadowMap.needsUpdate = true
    }
  }
  pose(intro ? 0 : 1)
  let dirRaf = 0
  let k = intro ? 0 : 1
  // the suspension: pointer up lets the springs out (the body rises), pointer down presses them in (it dips);
  // a damped spring, so the body overshoots a touch and settles like a car on its dampers
  const ride = { h: 0, v: 0, t: 0, to: 0 }
  const suspend = (now) => {
    const dt = ride.t ? Math.min(0.05, (now - ride.t) / 1000) : 1 / 60
    ride.t = now
    ride.to = -lean.ty * opts.leanRide * (lean.ty < 0 ? 1 : 0.7)
    ride.v += (70 * (ride.to - ride.h) - 9 * ride.v) * dt
    ride.h += ride.v * dt
    body.position.y = ride.h
    if (bodyGhost) bodyGhost.position.y = -ride.h
  }
  const tick = (now) => {
    if (intro && k < 1) {
      if (!intro.t0) intro.t0 = now
      k = ease(Math.min(1, (now - intro.t0) / intro.dur))
    }
    lean.x += (lean.tx - lean.x) * 0.06
    lean.y += (lean.ty - lean.y) * 0.06
    if (body) suspend(now)
    pose(k)
    renderer.render(scene, cam)
    const riding = body && (Math.abs(ride.v) > 0.0002 || Math.abs(ride.to - ride.h) > 0.00005)
    const moving = k < 1 || riding || Math.abs(lean.tx - lean.x) > 0.0005 || Math.abs(lean.ty - lean.y) > 0.0005
    dirRaf = moving ? requestAnimationFrame(tick) : 0
    if (!dirRaf) ride.t = 0
  }
  const wake = () => { if (!dirRaf) dirRaf = requestAnimationFrame(tick) }
  const dirAc = new AbortController()
  let paused = false
  if (opts.parallax && !calm) {
    window.addEventListener('pointermove', (e) => {
      if (paused) return
      lean.tx = (e.clientX / innerWidth) * 2 - 1
      lean.ty = (e.clientY / innerHeight) * 2 - 1
      wake()
    }, { signal: dirAc.signal })
  }

  // compile the shaders off the main thread where the browser allows it, so nothing else on the page stalls
  await renderer.compileAsync(scene, cam)
  renderer.render(scene, cam)
  await new Promise((r) => requestAnimationFrame(r))
  renderer.render(scene, cam)
  el.dataset.ready = '1'
  if (intro) wake()
  // drag to turn the car on its turntable; renders only while something changes
  const ac = new AbortController()
  const on = (t, f) => el.addEventListener(t, f, { signal: ac.signal })
  let raf = 0
  if (opts.drag) {
    let x0 = null, vel = 0
    const draw = () => {
      renderer.shadowMap.needsUpdate = true
      renderer.render(scene, cam)
    }
    const coast = () => {
      vel *= 0.92
      pivot.rotation.y += vel
      draw()
      raf = Math.abs(vel) > 0.0004 ? requestAnimationFrame(coast) : 0
    }
    el.style.cursor = 'grab'
    el.style.touchAction = 'pan-y'
    on('pointerdown', (e) => { x0 = e.clientX; vel = 0; cancelAnimationFrame(raf); el.setPointerCapture(e.pointerId); el.style.cursor = 'grabbing' })
    on('pointermove', (e) => {
      if (x0 === null) return
      vel = (e.clientX - x0) * 0.006
      x0 = e.clientX
      pivot.rotation.y += vel
      draw()
    })
    const end = () => { if (x0 === null) return; x0 = null; el.style.cursor = 'grab'; if (!matchMedia('(prefers-reduced-motion: reduce)').matches) raf = requestAnimationFrame(coast) }
    on('pointerup', end)
    on('pointercancel', end)
  }
  // world point (metres) -> pixel position inside el, for placing photos at true scale
  const toScreen = (x, y, z) => {
    const p = new THREE.Vector3(x, y, z).project(cam)
    return { x: ((p.x + 1) / 2) * w, y: ((1 - p.y) / 2) * h }
  }
  const frameView = () => {
    cam.aspect = w / h
    cam.clearViewOffset()
    if (opts.x || opts.y) cam.setViewOffset(w, h, -(opts.x || 0) * w, -(opts.y || 0) * h, w, h)
    cam.updateProjectionMatrix()
  }
  const resize = () => {
    if (!el.clientWidth || (el.clientWidth === w && el.clientHeight === h)) return
    w = el.clientWidth
    h = el.clientHeight
    renderer.setSize(w, h)
    frameView()
    renderer.render(scene, cam)
  }
  const ro = new ResizeObserver(resize)
  ro.observe(el)
  const dispose = () => {
    ac.abort()
    dirAc.abort()
    cancelAnimationFrame(dirRaf)
    ro.disconnect()
    cancelAnimationFrame(raf)
    scene.traverse((o) => {
      if (!o.isMesh) return
      o.geometry?.dispose()
      ;[].concat(o.material).forEach((m) => m?.dispose())
    })
    pmrem.dispose()
    renderer.dispose()
    renderer.domElement.remove()
  }
  // park the stage without throwing it away (the page left), then put it back into a new element later:
  // no re-parse, no shader compile, no new WebGL context, so returning to the page is instant
  const detach = () => {
    paused = true
    ro.disconnect()
    cancelAnimationFrame(dirRaf)
    dirRaf = 0
    ride.t = 0
    renderer.domElement.remove()
  }
  const attach = (next) => {
    el = next
    el.appendChild(renderer.domElement)
    el.dataset.ready = '1'
    paused = false
    ro.observe(el)
    resize()
    renderer.render(scene, cam)
  }
  return { renderer, scene, cam, car, pivot, toScreen, dispose, detach, attach }
}

// the studio the car reflects: a dim grey room with big white softboxes (overhead, two side strips, a back wall)
function studioEnv() {
  const env = new THREE.Scene()
  const room = new THREE.Mesh(new THREE.BoxGeometry(30, 14, 30), new THREE.MeshBasicMaterial({ color: 0x5a5a60, side: THREE.BackSide }))
  room.position.y = 6
  env.add(room)
  const panel = (w, h, x, y, z, rx, ry, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i, i) }))
    m.position.set(x, y, z)
    m.rotation.set(rx, ry, 0)
    env.add(m)
  }
  panel(16, 7, 0, 12.8, 0, Math.PI / 2, 0, 4.5) // overhead softbox
  panel(2.2, 9, -14.8, 5, 0, 0, Math.PI / 2, 3.2) // left strip
  panel(2.2, 9, 14.8, 5, 0, 0, -Math.PI / 2, 3.2) // right strip
  panel(18, 3, 0, 4, -14.8, 0, 0, 1.6) // back wall glow
  panel(18, 3, 0, 4, 14.8, 0, Math.PI, 1.6) // front wall glow
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshBasicMaterial({ color: 0xdedee2 }))
  fl.rotation.x = -Math.PI / 2
  fl.position.y = -0.99
  env.add(fl)
  return env
}

// glossy studio floor: an upside-down copy of the car that fades out with depth below the floor
function mirror(car, strength, fade = 0.28) {
  const g = car.clone(true)
  g.scale.y *= -1
  g.position.y = -g.position.y
  g.traverse((o) => {
    if (!o.isMesh) return
    o.castShadow = false
    o.receiveShadow = false
    const m = o.material.clone()
    m.transparent = true
    m.depthWrite = false
    m.side = THREE.DoubleSide
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uK = { value: strength }
      sh.uniforms.uF = { value: fade }
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying float vWY;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWY = (modelMatrix * vec4(transformed, 1.0)).y;')
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vWY;\nuniform float uK;\nuniform float uF;')
        .replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor *= uK * smoothstep(-uF, 0.0, vWY);')
    }
    m.premultipliedAlpha = true
    o.material = m
    o.renderOrder = -1
  })
  return g
}
