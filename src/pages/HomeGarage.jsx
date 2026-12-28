import Home from './Home.jsx'
import '../styles/home-new.css'
import '../styles/home-garage.css'

// Trial home (?home=garage): the new home, set inside a minimal F1 garage. The main home is untouched.
export default function HomeGarage() {
  return <Home variant="garage" />
}
