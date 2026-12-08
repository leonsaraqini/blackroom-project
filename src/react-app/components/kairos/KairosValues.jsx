import { useEffect, useRef } from 'react'

const values = [
  {
    icon: 'fa-bolt',
    title: 'Install in minutes',
    description: 'A simple installer gets you up and running fast — no fiddly setup or config files.',
  },
  {
    icon: 'fa-arrows-rotate',
    title: 'Kept up to date',
    description: 'Buy once and keep receiving improvements and fixes — updates included with every plan.',
  },
  {
    icon: 'fa-headset',
    title: 'Real human support',
    description: 'Talk to the people who built it. Priority help whenever you need a hand.',
  },
]

export default function KairosValues() {
  const sectionRef = useRef(null)

  useEffect(() => {
    const gsap = window.gsap
    const ScrollTrigger = window.ScrollTrigger
    if (!gsap || !ScrollTrigger || !sectionRef.current) return undefined

    gsap.registerPlugin(ScrollTrigger)
    const media = gsap.matchMedia()
    const context = gsap.context(() => {
      media.add({
        mobile: '(max-width: 768px)',
        desktop: '(min-width: 769px)',
        reduceMotion: '(prefers-reduced-motion: reduce)',
      }, ({ conditions }) => {
        if (conditions.reduceMotion) return
        const section = sectionRef.current
        const grid = section.querySelector('.brm-values-grid')
        gsap.from(grid.querySelectorAll('.brm-value'), {
          autoAlpha: 0,
          y: 32,
          scale: 0.78,
          transformOrigin: 'center bottom',
          stagger: 0.16,
          duration: 0.72,
          ease: 'back.out(1.7)',
          scrollTrigger: { trigger: grid, start: 'top 84%', once: true },
        })
      })
    }, sectionRef)
    return () => {
      media.revert()
      context.revert()
    }
  }, [])

  return (
    <section ref={sectionRef} className="brm-values">
      <div className="brm-container">
        <div className="brm-section-head">
          <h2>Built to make you faster</h2>
          <p>No bloat, no lock-in. Just well-crafted tools backed by a team that actually answers.</p>
        </div>
        <div className="brm-values-grid">
          {values.map(({ icon, title, description }) => (
            <article className="brm-value" key={title}>
              <div className="brm-value-ic"><i className={`fa-solid ${icon}`} aria-hidden="true" /></div>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
