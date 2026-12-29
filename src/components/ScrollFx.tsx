import { Fragment, useRef, useSyncExternalStore, type ReactNode } from 'react'
import { motion, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion'

/* MotionConfig's reducedMotion only covers animate/whileInView, not values tied
   to scroll, so each of these checks the preference itself. framer's own hook only
   reads it once; this one follows changes made while the page is open. */
const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
export const useReducedMotion = () => useSyncExternalStore(
  (notify) => { motionQuery.addEventListener('change', notify); return () => motionQuery.removeEventListener('change', notify) },
  () => motionQuery.matches,
)

/** Thin bar along the top edge showing how far down the page you are. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const smooth  = useSpring(scrollYProgress, { stiffness: 140, damping: 28, restDelta: 0.001 })
  const reduced = useReducedMotion()
  return (
    <motion.div
      aria-hidden
      className="fixed inset-x-0 top-0 h-[2px] z-[110] origin-left pointer-events-none
                 bg-gradient-to-r from-rose-500 via-rose-400 to-amber-500"
      style={{ scaleX: reduced ? scrollYProgress : smooth }}
    />
  )
}

/** Rises, tilts upright and fades in as it is scrolled into view; reverses on the way back. */
export function ScrollRise({ children, className, lag = 0 }: {
  children: ReactNode
  className?: string
  /** 0–1: finish a little later than its neighbour, for a staggered row. */
  lag?: number
}) {
  const ref     = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 0.78'] })
  const range   = [lag * 0.3, 0.7 + lag * 0.3]
  const y       = useTransform(scrollYProgress, range, [90, 0])
  const scale   = useTransform(scrollYProgress, range, [0.93, 1])
  const rotateX = useTransform(scrollYProgress, range, [14, 0])
  const opacity = useTransform(scrollYProgress, range, [0.35, 1])

  // The ref sits on a still wrapper: measuring the moving element would feed back into its own progress.
  return (
    <div ref={ref} className={className}>
      <motion.div
        className="h-full"
        style={reduced
          ? { y: 0, scale: 1, rotateX: 0, opacity: 1 } // explicit, or a half-risen card would stay faded
          : { y, scale, rotateX, opacity, transformPerspective: 1100 }}
      >
        {children}
      </motion.div>
    </div>
  )
}

/** Vertical line that draws itself as its (position: relative) parent scrolls past. */
export function ScrollLine() {
  const ref     = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.75', 'end 0.6'] })
  return (
    <div ref={ref} className="absolute left-0 inset-y-0 w-px pointer-events-none" aria-hidden>
      <motion.div
        className="w-full h-full origin-top bg-gradient-to-b from-rose-500 to-amber-500
                   shadow-[0_0_12px_rgba(244,63,94,0.7)]"
        style={{ scaleY: reduced ? 1 : scrollYProgress }}
      />
    </div>
  )
}

function Word({ progress, range, children }: { progress: MotionValue<number>; range: [number, number]; children: string }) {
  const reduced = useReducedMotion()
  const opacity = useTransform(progress, range, [0.12, 1])
  const y       = useTransform(progress, range, ['0.55em', '0em'])
  return (
    <motion.span className="inline-block" style={reduced ? { opacity: 1, y: 0 } : { opacity, y }}>
      {children}
    </motion.span>
  )
}

/** Heading text that comes up word by word with the scroll. Goes inside the heading tag. */
export function ScrollWords({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.95', 'start 0.7'] })
  const words = text.split(' ')
  const step  = 0.5 / words.length
  return (
    <span ref={ref} className="block">
      {words.map((word, i) => (
        <Fragment key={i}>
          {i > 0 && ' '}
          <Word progress={scrollYProgress} range={[i * step, i * step + 0.5]}>{word}</Word>
        </Fragment>
      ))}
    </span>
  )
}

/** Brightens and settles to full size as it is scrolled to. Nothing moves sideways, so it stays readable. */
export function ScrollFocus({ children, className, from = 1, early = false }: {
  children: ReactNode
  className?: string
  /** Starting scale. */
  from?: number
  /** Finish sooner. Needed near the page end, where a tall screen runs out of page to scroll. */
  early?: boolean
}) {
  const ref     = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: early ? ['start 1', 'start 0.85'] : ['start 0.95', 'start 0.7'] })
  const opacity = useTransform(scrollYProgress, [0, 1], [0.2, 1])
  const scale   = useTransform(scrollYProgress, [0, 1], [from, 1])
  return (
    <div ref={ref} className={className}>
      <motion.div style={reduced ? { opacity: 1, scale: 1 } : { opacity, scale }}>{children}</motion.div>
    </div>
  )
}
