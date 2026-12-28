// Trial 3D components for the main demo (?home=r3&c3=1 … 4), from React Bits
// (reactbits.dev, MIT + Commons Clause, see LICENSE-react-bits.md), dressed for the F1 page.
import Lanyard from './Lanyard.jsx'
import HoloCard from './HoloCard.jsx'
import MetallicPaint from './MetallicPaint.jsx'
import Cubes from './Cubes.jsx'

const IMG = '/images/c3/'

export default function C3({ v }) {
  let el = null
  switch (v) {
    case 1: // a paddock pass on a lanyard: it swings in, and you can grab it and throw it
      el = (
        <Lanyard
          frontImage={`${IMG}pass.webp`}
          backImage={`${IMG}back.webp`}
          strapImage={`${IMG}strap.webp`}
          strapColor="#e10600"
          cardColor="#f4f1ec"
          finish="glossy"
          metal="silver"
          size={0.62}
          strapLength={0.42}
          breeze={0.35}
        />
      )
      break
    case 2: // a holographic driver card that tilts to the cursor and catches the light
      el = <HoloCard image={`${IMG}holo.webp`} backImage={`${IMG}back.webp`} alt="" preset="shards" intensity={0.6} foilColor="#ffe3dc" width={205} radius={14} tiltMax={16} />
      break
    case 3: // his number in moving liquid metal
      el = <MetallicPaint text="06" fontFamily="'Saira', sans-serif" fontWeight={900} color="#ffffff" scale={0.78} speed={0.8} mouseTilt={0.7} />
      break
    case 4: // a flag of 3D cubes that roll toward the cursor; click to send a ripple
      el = <Cubes gridSize={8} gap={0.14} faceColor="#1a0d0c" edgeColor="#ffffff" edgeWidth={1.2} shading={1} perspective={0.6} maxAngle={50} radius={2.6} rippleColor="#ffffff" />
      break
    default:
      return null
  }
  return <div className={`c3 c3--${v}`}>{el}</div>
}
