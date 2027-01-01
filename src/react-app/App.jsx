import KairosCookieConsent from './components/kairos/KairosCookieConsent.jsx'
import usePageTransitions from './hooks/usePageTransitions.js'
import './page-transitions.css'
import ContactPage from './pages/ContactPage.jsx'
import DuravoPage from './pages/DuravoPage.jsx'
import HomePage from './pages/HomePage.jsx'
import KairosPodcastDirectorPage from './pages/KairosPodcastDirectorPage.jsx'
import KairosPage from './pages/KairosPage.jsx'
import KairosAutoFramePage from './pages/KairosAutoFramePage.jsx'
import KairosCaptionsPage from './pages/KairosCaptionsPage.jsx'
import OrderSuccessPage from './pages/OrderSuccessPage.jsx'
import PekonPage from './pages/PekonPage.jsx'
import PerlastonePage from './pages/PerlastonePage.jsx'
import PortfolioPage from './pages/PortfolioPage.jsx'
import PositanoPage from './pages/PositanoPage.jsx'
import ProductExpressAnimatedPage from './pages/ProductExpressAnimatedPage.jsx'
import RavePage from './pages/RavePage.jsx'
import ServicesPage from './pages/ServicesPage.jsx'
import ShopPage from './pages/ShopPage.jsx'
import ShopTestPage from './pages/ShopTestPage.jsx'
import TrokoPage from './pages/TrokoPage.jsx'
import WiegeparadiesPage from './pages/WiegeparadiesPage.jsx'

const routes = {
  '/': HomePage,
  '/index': HomePage,
  '/portfolio': PortfolioPage,
  '/services': ServicesPage,
  '/contact': ContactPage,
  '/shop': ShopPage,
  '/shop-test': ShopTestPage,
  '/order-success': OrderSuccessPage,
  '/perlastone': PerlastonePage,
  '/duravo': DuravoPage,
  '/troko': TrokoPage,
  '/rave': RavePage,
  '/pekon': PekonPage,
  '/positano': PositanoPage,
  '/wiegeparadies': WiegeparadiesPage,
  '/kairos': KairosPage,
  '/kairos/product-podcast-director': KairosPodcastDirectorPage,
  '/kairos/podcast-director': KairosPodcastDirectorPage,
  '/kairos/product-captions': KairosCaptionsPage,
  '/kairos/captions': KairosCaptionsPage,
  '/kairos/product-autoframe': KairosAutoFramePage,
  '/kairos/autoframe': KairosAutoFramePage,
  '/product-express': ProductExpressAnimatedPage,
  '/kairos/product-express': ProductExpressAnimatedPage,
  '/kairos/product-express-animated': ProductExpressAnimatedPage,
}

function normalisePath(pathname) {
  const clean = pathname.replace(/\/+$/, '') || '/'
  return clean.replace(/\.html$/, '')
}

export default function App() {
  const { location, curtain } = usePageTransitions(routes, normalisePath)
  const Page = routes[normalisePath(location.url.pathname)] || HomePage
  return (
    <>
      <Page key={location.key} />
      <KairosCookieConsent pageKey={location.key} />
      <div ref={curtain} className="page-transition-curtain" aria-hidden="true" />
    </>
  )
}
