import { useEffect, useRef, useState } from 'react'

// The RB22 in a white studio. three.js and the model load only on the trial homes that use it.
export default function CarStage({ className = '', label = 'Red Bull RB22 car, drag to turn it', ...opts }) {
  const ref = useRef(null)
  const [ready, setReady] = useState(false)
  const key = JSON.stringify(opts)
  useEffect(() => {
    let alive = true
    let stage
    import('./rb22.js')
      .then(({ mount }) => mount(ref.current, { drag: true, ...JSON.parse(key) }))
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
  }, [key])
  return <div ref={ref} className={`hs-car${ready ? ' is-ready' : ''} ${className}`} role="img" aria-label={label} />
}
