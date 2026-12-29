import { useEffect, useRef } from 'react'
import { cancelFrame, frame, motion, useInView, useMotionValue, useScroll, useSpring, useTransform, useVelocity } from 'framer-motion'
import { useReducedMotion } from './ScrollFx'

const STACK = [
  'React.js','TypeScript','Next.js','Node.js','Tailwind CSS',
  'MongoDB','Supabase','PostgreSQL','Express.js','ShadCN',
  'Git','Vercel','JWT','REST APIs','Java','Python',
]

const items = [...STACK, ...STACK]

export default function TechStrip() {
  const ref       = useRef<HTMLDivElement>(null)
  const hovered   = useRef(false)
  const direction = useRef(-1)
  const reduced   = useReducedMotion()
  const visible   = useInView(ref)
  const { scrollY } = useScroll()
  const speed     = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 300 })
  const offset    = useMotionValue(0) // percent of the track; the list is doubled, so -50 looks the same as 0
  const x         = useTransform(offset, (v) => `${v}%`)

  // Drifts by itself; scrolling pushes it faster, and scrolling up turns it round
  // Only runs while the strip is on screen, so the page can go idle otherwise
  useEffect(() => {
    if (reduced || !visible) return
    const step = ({ delta }: { delta: number }) => {
      const v = speed.get()
      if (Math.abs(v) > 40) direction.current = v > 0 ? -1 : 1
      const push = Math.min(Math.abs(v) / 250, 8)
      const pace = hovered.current ? 0 : 1.8
      const next = offset.get() + direction.current * (pace + push) * Math.min(delta, 50) / 1000
      offset.set(((next % 50) - 50) % 50)
    }
    frame.update(step, true)
    return () => cancelFrame(step)
  }, [reduced, visible, offset, speed])

  return (
    <div
      ref={ref}
      onPointerEnter={(e) => { hovered.current = e.pointerType === 'mouse' }}
      onPointerLeave={() => { hovered.current = false }}
      className="overflow-hidden py-4 bg-bg-base relative"
      aria-label="Technology stack"
    >
      {/* Edge fades */}
      <div className="absolute inset-y-0 left-0 w-24 z-10
                      bg-gradient-to-r from-bg-base to-transparent pointer-events-none" aria-hidden />
      <div className="absolute inset-y-0 right-0 w-24 z-10
                      bg-gradient-to-l from-bg-base to-transparent pointer-events-none" aria-hidden />

      <motion.div
        className="flex w-max whitespace-nowrap"
        style={{ x }}
        aria-hidden="true"
      >
        {items.map((tech, i) => (
          <span
            key={i}
            className="inline-flex items-center gap-8 px-8
                       font-mono text-[0.65rem] tracking-[0.12em] text-ink-muted
                       after:content-['·'] after:text-rose-600/40"
          >
            {tech}
          </span>
        ))}
      </motion.div>
    </div>
  )
}
