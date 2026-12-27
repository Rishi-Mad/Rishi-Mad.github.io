import { person } from '../content'
import blueRidges from '../photos/blue-ridges.webp'
import pinkPeak from '../photos/pink-peak.webp'
import snowyPeaks from '../photos/snowy-peaks.webp'

const PHOTOS = [blueRidges, pinkPeak, snowyPeaks]

/** Each visit gets the photo after the last one. It stays the same until the page is loaded again. */
function nextPhoto() {
  try {
    const next = (Number(localStorage.getItem('photo') ?? -1) + 1) % PHOTOS.length || 0 // 0 if the saved value is damaged
    localStorage.setItem('photo', String(next))
    return PHOTOS[next]
  } catch {
    return PHOTOS[0] // storage is blocked
  }
}
const photo = nextPhoto()

/** The first page: a still photo, who this is, and the ways in. */
export function Home() {
  return (
    <div className="hello">
      <img src={photo} alt="" />
      <h1>{person.name}</h1>
      <p>{person.headline}</p>
      <nav aria-label="Ways to look around">
        <a href="#meadow">
          <span className="swatch meadow" />
          Meadow
        </a>
        <a href="#garden">
          <span className="swatch garden" />
          Garden
        </a>
        <a href="#quick">
          <span className="page" />
          Just the facts
        </a>
      </nav>
    </div>
  )
}
