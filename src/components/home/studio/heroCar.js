// ?home=car trial: the RB22 on a studio turntable behind the driver, in place of the 06.
// Car-launch look: a level camera at body height that never moves, so it reads as a pure side profile;
// the car sways gently either side of side-on on a smooth sine, white rim lights trace the silhouette,
// with a soft contact shadow and a glossy floor reflection. Renders only while on screen.
import * as THREE from 'three'
import { mount } from './rb22.js'

const SWAY = 0.3 // radians either side of side-on
const PERIOD = 22 // seconds for one full sway
const SIDE = Math.PI / 2 // turn at which the camera sees the car side-on

export async function startHeroCar(el) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const stage = await mount(el, {
    view: { pos: [0, 0.42, 7.4], look: [0, 0.42, 0] },
    fov: 20,
    shadow: 0.26,
    reflect: 0.32,
    exposure: 1.0,
    env: 0.8,
    turn: SIDE,
  })
  const { renderer, scene, cam, pivot } = stage

  // the car turns, so shadows are redrawn every frame: keep them lighter
  scene.traverse((o) => {
    if (o.isDirectionalLight && o.castShadow) {
      o.shadow.mapSize.set(2048, 2048)
      o.shadow.blurSamples = 12
      o.shadow.map?.dispose()
      o.shadow.map = null
    }
  })
  // two white rim lights from behind outline the car; a soft red bounce from the floor sits it in the page
  for (const x of [-7, 7]) {
    const rim = new THREE.DirectionalLight(0xffffff, 2.0)
    rim.position.set(x, 2.6, -5.5)
    scene.add(rim)
  }
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb3140b, 0.35))

  let raf = 0
  let last = 0
  let t = 0
  let onScreen = true
  const frame = (now) => {
    t += last ? Math.min(0.05, (now - last) / 1000) : 0
    last = now
    pivot.rotation.y = SIDE + SWAY * Math.sin((t / PERIOD) * Math.PI * 2)
    renderer.render(scene, cam)
    raf = requestAnimationFrame(frame)
  }
  const run = () => {
    if (calm || raf || !onScreen || document.hidden) return
    last = 0
    raf = requestAnimationFrame(frame)
  }
  const stop = () => {
    cancelAnimationFrame(raf)
    raf = 0
  }
  const io = new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting
    onScreen ? run() : stop()
  })
  io.observe(el)
  const onVis = () => (document.hidden ? stop() : run())
  document.addEventListener('visibilitychange', onVis)
  renderer.compile(scene, cam)
  renderer.render(scene, cam)
  run()

  return {
    dispose() {
      stop()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      stage.dispose()
    },
  }
}
