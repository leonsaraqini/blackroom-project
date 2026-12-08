import FloatingLines from '../FloatingLines.jsx'
import GradientText from '../GradientText.jsx'

const heroColors = ['#EA580C', '#F59E0B', '#FDE68A']

export default function KairosHero() {
  return (
    <section className="brm-hero" style={{ '--acc': heroColors[1], '--acc2': heroColors[2] }}>
      <div className="brm-hero-bg" aria-hidden="true">
        <FloatingLines
          linesGradient={heroColors}
          brightness={1.6}
          enabledWaves={['top', 'middle', 'bottom']}
          lineCount={8}
          lineDistance={27.5}
          animationSpeed={2.2}
          interactive={false}
          parallax={false}
          clickSwirl={false}
          bendRadius={16.5}
          bendStrength={5}
        />
      </div>
      <div className="brm-hero-vignette" aria-hidden="true" />
      <div className="brm-hero-inner">
        {/* <span className="brm-eyebrow">Blackroom Tools</span> */}
        <h1><span className="brm-kreate" aria-label="Keep"><span className="brm-kreate-mark" aria-hidden="true"><img src="/img/blackroom/shop/kairos-mark-transparent.png" alt="" /></span><span aria-hidden="true">eep</span></span> <GradientText variant="conic" colors={heroColors}>breaking limits</GradientText></h1>
        <p>Pro creative tools built by our team to speed up your workflow — starting with Kairos Express for After Effects.</p>
        <div className="brm-hero-actions">
          <a href="#bundle" className="brm-btn brm-btn-primary" onClick={(event) => {
            event.preventDefault()
            event.stopPropagation()
            document.getElementById('bundle')?.scrollIntoView({
              behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
              block: 'start',
            })
          }}>
            Explore Kairos <i className="fa-solid fa-arrow-right" aria-hidden="true" />
          </a>
          <a href="/contact" className="brm-btn brm-btn-ghost">Talk to us</a>
        </div>
      </div>
      <div className="brm-scrollcue" aria-hidden="true">Scroll<span /></div>
    </section>
  )
}
