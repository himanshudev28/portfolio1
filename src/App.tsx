import { MotionConfig } from 'framer-motion'
import { ThemeProvider } from './context/ThemeContext'
import Navbar       from './components/Navbar'
import Hero         from './components/Hero'
import TechStrip    from './components/TechStrip'
import Projects     from './components/Projects'
import Experience   from './components/Experience'
import About        from './components/About'
import Achievements from './components/Achievements'
import Contact      from './components/Contact'
import Footer       from './components/Footer'
import { ScrollProgress } from './components/ScrollFx'

export default function App() {
  return (
    <ThemeProvider>
      {/* reducedMotion="user" strips transform/layout motion from every Framer
          reveal when the visitor asks for it, leaving a calm opacity crossfade. */}
      <MotionConfig reducedMotion="user">
        <ScrollProgress />
        <Navbar />
        <Hero />
        <TechStrip />
        <Projects />
        <Experience />
        <About />
        <Achievements />
        <Contact />
        <Footer />
      </MotionConfig>
    </ThemeProvider>
  )
}
