import { useEffect } from 'react'
import source from '../legacy-pages/product-autoframe.html?raw'
import useFreemiusCheckout from '../hooks/useFreemiusCheckout.js'
import ProjectPage from '../components/ProjectPage.jsx'
import ProductHeroGlassBadge from '../components/ProductHeroGlassBadge.jsx'
import useProductExpressScrollAnimations from '../hooks/useProductExpressScrollAnimations.js'

export default function KairosAutoFramePage() {
  useFreemiusCheckout({ sandboxMode: true, configurationEndpoint: '/api/freemius/autoframe/sandbox' })
  useProductExpressScrollAnimations()

  useEffect(() => {
    const root = document.documentElement
    const favicon = document.querySelector('link[rel~="icon"]')
    const previousHref = favicon?.getAttribute('href')
    const previousType = favicon?.getAttribute('type')

    root.classList.add('brm-product-express-page', 'brm-product-autoframe-page')
    root.style.setProperty('--acc', '#956aff')
    favicon?.setAttribute('href', '/img/blackroom/shop/autoframe-wordmark.png')
    favicon?.setAttribute('type', 'image/png')

    return () => {
      root.classList.remove('brm-product-express-page', 'brm-product-autoframe-page')
      root.style.removeProperty('--acc')
      if (favicon && previousHref) favicon.setAttribute('href', previousHref)
      if (favicon && previousType) favicon.setAttribute('type', previousType)
      else favicon?.removeAttribute('type')
    }
  }, [])

  return (
    <>
    <ProjectPage
      source={source}
      pathname="/kairos/product-autoframe"
      title="Kairos AutoFrame"
      useSourceFooter
    />
    <ProductHeroGlassBadge />
    </>
  )
}
