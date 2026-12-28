import { useEffect, useRef, useState } from 'react'

// ?home=car: the RB22 turning slowly behind the driver. three.js and the model load only on this trial.
export default function HeroCar() {
  const ref = useRef(null)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let alive = true
    let stage
    import('./heroCar.js')
      .then(({ startHeroCar }) => startHeroCar(ref.current))
      .then((s) => {
        if (!alive) return s.dispose()
        stage = s
        setReady(true)
      })
      .catch(() => {})
    return () => {
      alive = false
      stage?.dispose()
    }
  }, [])
  return <div ref={ref} className={`hero-car3d${ready ? ' is-ready' : ''}`} aria-hidden="true" />
}
