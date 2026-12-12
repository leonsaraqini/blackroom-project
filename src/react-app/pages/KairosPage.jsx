import { useEffect } from 'react'
import KairosCookieConsent from '../components/kairos/KairosCookieConsent.jsx'
import KairosFooter from '../components/kairos/KairosFooter.jsx'
import KairosHero from '../components/kairos/KairosHero.jsx'
import KairosShowcase from '../components/kairos/KairosShowcase.jsx'
import KairosValues from '../components/kairos/KairosValues.jsx'
import useKairosHeroEntrance from '../hooks/useKairosHeroEntrance.js'

const products = [
  {
    id: 'bundle',
    eyebrow: 'Adobe After Effects',
    title: 'Kairos Express',
    titleImage: '/img/blackroom/shop/express-wordmark.png',
    platform: 'after-effects',
    description: 'The expression library & composer for After Effects — save, search and inject your favorite expressions, each with a visual control for every variable.',
    accent: '#ff6a1a',
    accent2: '#ff3d00',
    href: '/kairos/product-express',
    video: 'https://media.blackroomprod.com/kairos-express/KairosExpress-HeroSection.mp4',
    poster: '/img/blackroom/shop/express-hero-poster-black.png',
    label: 'Learn more',
  },
  {
    id: 'kairos-captions',
    eyebrow: 'Adobe Premiere Pro',
    title: 'Kairos Captions',
    // Express assets and copy are placeholders until Captions media is supplied.
    titleImage: '/img/blackroom/shop/captions-wordmark.png',
    platform: 'premiere-pro',
    description: 'Local auto-captions for Premiere Pro. Transcribe your timeline in one click, fix any word, pick a look, and drop animated captions straight onto your timeline. Try it free for 3 days.',
    accent: '#43a358',
    accent2: '#43a358',
    video: 'https://media.blackroomprod.com/kairos-captions/KairosCaptions-HeroSection.mp4',
    poster: '/img/blackroom/shop/express-hero-poster-black.png',
    href: '/kairos/product-captions',
    label: 'Learn more',
  },
  {
    id: 'kairos-autoframe',
    eyebrow: 'Adobe Premiere Pro',
    title: 'Kairos AutoFrame',
    titleImage: '/img/blackroom/shop/autoframe-wordmark.png',
    platform: 'premiere-pro',
    description: 'Auto-cut and reframe inside Premiere Pro. Remove dead air, split every camera cut, and reframe for every social format with your subject kept in frame. Try it free for 3 days.',
    accent: '#956aff',
    accent2: '#956aff',
    video: 'https://media.blackroomprod.com/kairos-autoframe/KairosAutoFrame-HeroSection.mp4',
    poster: '/img/blackroom/shop/express-hero-poster-black.png',
    href: '/kairos/product-autoframe',
    label: 'Learn more',
  },
  {
    id: 'kairos-hand-drawn',
    eyebrow: 'Adobe After Effects',
    title: 'Kairos Hand Drawn',
    description: 'The authentic sketch engine — transform standard fonts into dynamic, hand-written typography with built-in wiggle and raw, frame-by-frame animation styles.',
    accent: '#ffd84d',
    accent2: '#ff7043',
    image: '/img/blackroom/shop/Kairos_HandDrawn.jpg',
  },
  {
    id: 'kairos-podcast-director',
    eyebrow: 'Adobe Premiere Pro',
    title: 'Kairos Podcast Director',
    titleImage: '/img/blackroom/shop/podcast-director-wordmark.png',
    platform: 'premiere-pro',
    description: "Active-speaker auto-cut for two-camera podcasts. It listens to every mic, cuts to whoever's talking, goes wide when you both talk, and makes the 9:16 version in one click. Try it free for 3 days.",
    accent: '#d60f61',
    accent2: '#d60f61',
    video: 'https://media.blackroomprod.com/kairos-podcast-director/KairosPodcastDirector-HeroSection.mp4',
    poster: '/img/blackroom/shop/express-hero-poster-black.png',
    href: '/kairos/product-podcast-director',
    label: 'Learn more',
  },
  {
    id: 'kairos-film-emulation',
    eyebrow: 'Adobe Premiere Pro, Final Cut, Davinci Resolve',
    title: 'Kairos Film Emulation',
    description: 'The advanced color grading suite — take total control over your aesthetic with deep, professional-grade tools designed to give any digital footage a rich, true-to-life film look.',
    accent: '#d6a85f',
    accent2: '#8c6239',
    image: '/img/blackroom/shop/Kairos_FilmEmulation.jpg',
  },
  
]

export default function KairosPage() {
  useKairosHeroEntrance()

  useEffect(() => {
    document.title = 'Kairos'
    window.scrollTo(0, 0)
  }, [])

  return (
    <div className="mil-wrapper kairos-overview" id="top">
      <main className="mil-content">
        <div id="swupMain" className="mil-main-transition">
          <div className="mil-dark-bg brm">
            <div className="mi-invert-fix brm-fix">
              <KairosHero />
              {products.filter((product) => product.href).map((product) => <KairosShowcase key={product.id} {...product} />)}
              <KairosValues />
            </div>
          </div>
          <KairosFooter />
        </div>
      </main>
      <KairosCookieConsent />
    </div>
  )
}
