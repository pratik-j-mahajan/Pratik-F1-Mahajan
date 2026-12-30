import { useLayoutEffect, useState } from 'react'

// Holds a page back (hidden, see .is-fonts in content-gridtimes.css) until the web fonts its text uses have
// arrived, at most `max` ms, so the type never jumps when the real fonts replace the stand-ins.
// Returns true once the page may show. With the fonts already cached it is true before the first paint.
export default function useFontsIn(max = 800) {
  const [ok, setOk] = useState(false)
  useLayoutEffect(() => {
    let alive = true
    const show = () => alive && setOk(true)
    void document.body.offsetHeight // lay the page out now, so the fonts it uses start loading at once
    const t = setTimeout(show, max)
    document.fonts?.ready.then(show, show) ?? show()
    return () => {
      alive = false
      clearTimeout(t)
    }
  }, [max])
  return ok
}
