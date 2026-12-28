// Trial backgrounds for the main demo (?home=r3&rb=1 … 10), taken from React Bits
// (reactbits.dev, MIT + Commons Clause, see LICENSE-react-bits.md) and tuned for the F1 page.
import { useEffect, useState } from 'react'
import Silk from './Silk.jsx'
import LightRays from './LightRays.jsx'
import LiquidEther from './LiquidEther.jsx'
import Hyperspeed from './Hyperspeed.jsx'
import GradientBlinds from './GradientBlinds.jsx'
import Dither from './Dither.jsx'
import Grainient from './Grainient.jsx'
import LiquidChrome from './LiquidChrome.jsx'
import SideRays from './SideRays.jsx'
import PixelBlast from './PixelBlast.jsx'

// START hovered or focused, so a background can answer it
function useHot() {
  const [hot, setHot] = useState(false)
  useEffect(() => {
    const on = (e) => e.target.closest?.('.px, .rf-go button') && setHot(true)
    const off = (e) => e.target.closest?.('.px, .rf-go button') && setHot(false)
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

export const RB_NAMES = ['', 'Silk', 'Light Rays', 'Liquid Ether', 'Hyperspeed', 'Gradient Blinds', 'Dither', 'Grainient', 'Liquid Chrome', 'Side Rays', 'Pixel Blast']

export default function BgLib({ v, race }) {
  const hot = useHot()
  const go = hot || race.running
  const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let el = null
  switch (v) {
    case 1: // red satin, like a race suit or a flag in the wind
      el = <Silk color="#c40c04" sheenColor="#ffd2c4" speed={go ? 7 : 3.2} scale={1.1} sheen={0.55} depth={0.6} glow={0.22} noiseIntensity={1.1} rotation={0.35} paused={reduce} />
      break
    case 2: // floodlights over the grid at a night race
      el = <LightRays raysOrigin="top-center" raysColor="#fff1e8" raysSpeed={0.8} lightSpread={0.9} rayLength={2.2} intensity={go ? 1.5 : 1.05} glow={0.5} haze={0.3} followMouse mouseInfluence={0.12} />
      break
    case 3: // dirty air: the wake your cursor leaves, like a car through the air
      el = <LiquidEther colors={['#ff2a12', '#ffffff', '#ff8a2a']} mouseForce={22} cursorSize={110} autoDemo autoSpeed={0.55} autoIntensity={3} resolution={0.5} />
      break
    case 4: // a night circuit; hover START and it boosts
      el = <Hyperspeed curve="winding" speed={1} boosting={go} tailColors={['#ff1e00', '#ff4a1c', '#c40c04']} headColors={['#ffffff', '#ffe3d6']} poleColors={['#ff2a12']} roadColor="#1c0807" lineColor="#ffffff" background="#2a0503" density={60} lightSize={1.4} glow={0.9} reflections={0.8} roadOpacity={0.35} interactive={false} />
      break
    case 5: // the pit garage shutter, with a work lamp that follows you
      el = <GradientBlinds gradientColors={['#ff3a1a', '#d40a04', '#5a0000']} angle={0} blindCount={18} spotlightRadius={0.9} spotlightOpacity={0.7} shine={0.45} relief={0.55} glow={0.35} mixBlendMode="normal" />
      break
    case 6: // the F1 game menu: dithered red waves that clear under the cursor
      el = <Dither waveColor="#e8140a" backgroundColor="#1a0202" colorNum={4} pixelSize={2} waveSpeed={go ? 0.12 : 0.04} waveFrequency={2.6} waveAmplitude={0.32} mouseRadius={0.35} disableAnimation={reduce} />
      break
    case 7: // a grainy broadcast gradient: red, ember, carbon
      el = <Grainient colors={['#1a0000', '#6e0200', '#d40a04', '#ff5a1f', '#ffc7a8']} type="linear" angle={115} speed={go ? 2 : 0.7} grainAmount={0.09} silk={0.4} />
      break
    case 8: // liquid red chrome, like wet car paint
      el = <LiquidChrome color="#d40c04" speed={0.18} amplitude={0.32} frequencyX={2.6} frequencyY={2.6} roughness={0.28} exposure={1.05} />
      break
    case 9: // late sun raking across the track from the top right
      el = <SideRays rayColor1="#ffbe7a" rayColor2="#ffffff" origin="top-right" speed={1.6} intensity={go ? 2.6 : 1.8} spread={2} density={5} followMouse mouseInfluence={0.4} />
      break
    case 10: // pixels of the game screen; click the wall and it ripples
      el = <PixelBlast variant="square" color="#ff6a4a" pixelSize={4} patternScale={2.2} patternDensity={1.3} glow={0.7} speed={0.45} edgeFade={0.35} enableRipples transparent />
      break
    default:
      return null
  }
  return (
    <div className={`rbg rbg--${v}`} aria-hidden="true">
      {el}
    </div>
  )
}
