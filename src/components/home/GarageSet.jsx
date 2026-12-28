/*
  Trial home (?home=garage&g=1..3): three garage sets that keep the red stage.
  1 · Red garage: a one-point garage box built only in reds (graduated, like Ferrari's red
      glass wall in Maranello), white LED bars on the side walls, a glossy floor.
  2 · Shutter: the flat red stage with a roller door half-raised behind the driver.
  3 · Studio cove: a seamless red cove with one big overhead light panel, like a car reveal.
  The visible band of the 1600×1000 drawing is about y 118 to 864 (nav above, white base below).
*/
const W = 1600
const H = 1000
const q = (pts) => pts.map(([x, y]) => `${x},${y}`).join(' ')
const lerp = (a, b, t) => a + (b - a) * t

function RedGarage() {
  const WL = { x0: 470, x1: 1130, y0: 300, y1: 610 }
  // a vertical LED bar on a side wall, at depth t (0 = screen edge, 1 = back wall)
  const bar = (side, t0, t1, h0 = 0.18, h1 = 0.72) => {
    const X = (t) => (side < 0 ? lerp(0, WL.x0, t) : lerp(W, WL.x1, t))
    const Y = (t, h) => lerp(lerp(0, WL.y0, t), lerp(H, WL.y1, t), h)
    return q([[X(t0), Y(t0, h0)], [X(t1), Y(t1, h0)], [X(t1), Y(t1, h1)], [X(t0), Y(t0, h1)]])
  }
  return (
    <>
      <defs>
        <linearGradient id="g1-l" x1="0" x2="1"><stop offset="0" stopColor="#6e0300" /><stop offset="1" stopColor="#9c0500" /></linearGradient>
        <linearGradient id="g1-r" x1="1" x2="0"><stop offset="0" stopColor="#6e0300" /><stop offset="1" stopColor="#9c0500" /></linearGradient>
        <linearGradient id="g1-c" y1="0" y2="1"><stop offset="0" stopColor="#4a0200" /><stop offset="1" stopColor="#860400" /></linearGradient>
        <linearGradient id="g1-f" y1="0" y2="1"><stop offset="0" stopColor="#b20600" /><stop offset="0.3" stopColor="#5c0200" /><stop offset="1" stopColor="#2a0100" /></linearGradient>
        <linearGradient id="g1-w" y1="0" y2="1"><stop offset="0" stopColor="#e00b02" /><stop offset="1" stopColor="#c00700" /></linearGradient>
      </defs>
      <polygon points={q([[0, 0], [W, 0], [WL.x1, WL.y0], [WL.x0, WL.y0]])} fill="url(#g1-c)" />
      <polygon points={q([[0, 0], [WL.x0, WL.y0], [WL.x0, WL.y1], [0, H]])} fill="url(#g1-l)" />
      <polygon points={q([[W, 0], [WL.x1, WL.y0], [WL.x1, WL.y1], [W, H]])} fill="url(#g1-r)" />
      <polygon points={q([[0, H], [W, H], [WL.x1, WL.y1], [WL.x0, WL.y1]])} fill="url(#g1-f)" />
      <rect x={WL.x0} y={WL.y0} width={WL.x1 - WL.x0} height={WL.y1 - WL.y0} fill="url(#g1-w)" />
      {[0.25, 0.5, 0.75].map((u) => (
        <line key={u} x1={lerp(WL.x0, WL.x1, u)} x2={lerp(WL.x0, WL.x1, u)} y1={WL.y0} y2={WL.y1} stroke="rgba(0,0,0,.12)" strokeWidth="2" />
      ))}
      {/* white LED bars on the side walls */}
      <g fill="#fff5f2">
        <polygon points={bar(-1, 0.5, 0.53, 0.22, 0.62)} />
        <polygon points={bar(-1, 0.78, 0.795, 0.22, 0.66)} opacity="0.85" />
        <polygon points={bar(1, 0.5, 0.53, 0.22, 0.62)} />
        <polygon points={bar(1, 0.78, 0.795, 0.22, 0.66)} opacity="0.85" />
      </g>
      <g stroke="rgba(255,255,255,.1)" strokeWidth="2" fill="none">
        <polyline points={q([[0, 0], [WL.x0, WL.y0], [WL.x0, WL.y1], [0, H]])} />
        <polyline points={q([[W, 0], [WL.x1, WL.y0], [WL.x1, WL.y1], [W, H]])} />
      </g>
      {/* the bars, mirrored faintly in the glossy floor */}
      <g fill="#fff5f2" opacity="0.12">
        <polygon points={bar(-1, 0.5, 0.53, 1.0, 1.25)} />
        <polygon points={bar(1, 0.5, 0.53, 1.0, 1.25)} />
      </g>
    </>
  )
}

function Shutter() {
  const X0 = 450, X1 = 1150, TOP = 230, BOT = 560
  const slats = []
  for (let y = TOP + 34; y < BOT - 18; y += 24) slats.push(y)
  return (
    <>
      <defs>
        <linearGradient id="g2-bg" y1="0" y2="1"><stop offset="0" stopColor="#d10a02" /><stop offset="1" stopColor="#b40600" /></linearGradient>
        <linearGradient id="g2-in" y1="0" y2="1"><stop offset="0" stopColor="#1a0101" /><stop offset="1" stopColor="#4a0300" /></linearGradient>
        <linearGradient id="g2-door" y1="0" y2="1"><stop offset="0" stopColor="#a50500" /><stop offset="1" stopColor="#8a0400" /></linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#g2-bg)" />
      {/* the opening, dark inside, with the floor light under the door */}
      <rect x={X0} y={TOP} width={X1 - X0} height={660 - TOP} fill="url(#g2-in)" />
      <rect x={X0} y={652} width={X1 - X0} height="8" fill="#fff1ec" opacity="0.85" />
      {/* the roller door, raised most of the way */}
      <rect x={X0} y={TOP} width={X1 - X0} height={BOT - TOP} fill="url(#g2-door)" />
      {slats.map((y) => (
        <g key={y}>
          <rect x={X0} y={y} width={X1 - X0} height="2" fill="rgba(0,0,0,.22)" />
          <rect x={X0} y={y + 2} width={X1 - X0} height="1.5" fill="rgba(255,255,255,.08)" />
        </g>
      ))}
      <rect x={X0} y={BOT - 14} width={X1 - X0} height="14" fill="#5e0200" />
      {/* the housing and the frame */}
      <rect x={X0 - 18} y={TOP - 34} width={X1 - X0 + 36} height="34" rx="4" fill="#8f0400" />
      <rect x={X0 - 18} y={TOP} width="18" height={660 - TOP} fill="#9c0500" />
      <rect x={X1} y={TOP} width="18" height={660 - TOP} fill="#9c0500" />
      {/* a hazard edge on the door's bottom rail, in white */}
      {Array.from({ length: 22 }, (_, i) => (
        <polygon key={i} points={q([[X0 + i * 32, BOT - 14], [X0 + i * 32 + 14, BOT - 14], [X0 + i * 32 + 24, BOT], [X0 + i * 32 + 10, BOT]])} fill="rgba(255,255,255,.18)" />
      ))}
    </>
  )
}

function Cove() {
  return (
    <>
      <defs>
        <linearGradient id="g3-wall" y1="0" y2="1">
          <stop offset="0" stopColor="#a80600" />
          <stop offset="0.45" stopColor="#d40a02" />
          <stop offset="0.66" stopColor="#e41a0e" />
          <stop offset="0.8" stopColor="#c00800" />
          <stop offset="1" stopColor="#8a0400" />
        </linearGradient>
        <radialGradient id="g3-light" cx="0.5" cy="0" r="0.75">
          <stop offset="0" stopColor="#fff" stopOpacity="0.2" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="g3-box" y1="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#ffe9e4" /></linearGradient>
        <radialGradient id="g3-sheen" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff" stopOpacity="0.22" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#g3-wall)" />
      {/* the light the panel throws down the wall */}
      <rect width={W} height={H * 0.7} fill="url(#g3-light)" />
      {/* the overhead softbox, seen from below */}
      <polygon points={q([[330, 118], [1270, 118], [1180, 150], [420, 150]])} fill="url(#g3-box)" />
      <polygon points={q([[420, 150], [1180, 150], [1176, 156], [424, 156]])} fill="#5e0200" opacity="0.5" />
      {/* where the cove curves from wall to floor, and the panel's sheen on the floor */}
      <path d={`M0 700 Q${W / 2} 610 ${W} 700`} fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="2" />
      <ellipse cx={W / 2} cy="760" rx="520" ry="60" fill="url(#g3-sheen)" />
    </>
  )
}

const LOOKS = { 1: RedGarage, 2: Shutter, 3: Cove }
export const GARAGE_LOOK = LOOKS[Number(new URLSearchParams(window.location.search).get('g'))] ? Number(new URLSearchParams(window.location.search).get('g')) : 1

export default function GarageSet({ look = GARAGE_LOOK }) {
  const Look = LOOKS[look]
  return (
    <svg className={`gs gs--${look}`} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <Look />
    </svg>
  )
}
