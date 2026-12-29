import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { fetchPortrait } from './components/portrait'

const render = () => createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))

/* The intro in index.html covers the page while the fonts and the portrait load. The app is only
   rendered as it opens, so the dots are seen flying together. A slow connection never holds it past 2.5 s. */
async function openIntro(intro: HTMLElement) {
  const loaded = Promise.allSettled([
    fetchPortrait(),
    document.fonts.load('800 40px Syne'),
    document.fonts.load('400 16px Inter'),
  ])
  // Long enough for the braces to draw and the dots to wave once, counted from when the page opened
  const seen = wait(Math.max(0, 1300 - performance.now()))
  await Promise.race([Promise.all([loaded, seen]), wait(2500)])

  render()
  try { sessionStorage.setItem('intro', '1') } catch { /* private mode: it plays again next time */ }
  await wait(60) // let the first render land before the curtains move
  intro.classList.add('open')
  await wait(900)
  intro.remove()
}

const intro = document.getElementById('intro')
if (!intro || document.documentElement.classList.contains('seen')) {
  intro?.remove()
  render()
} else {
  void openIntro(intro)
}
