import { useEffect } from 'react'
import { pushFreemiusConversion } from '../lib/freemiusTracking.js'

const CHECKOUT_SCRIPT_ID = 'freemius-checkout-script'
const CHECKOUT_SCRIPT_SRC = 'https://checkout.freemius.com/js/v1/'
const SANDBOX_ENDPOINT = '/api/freemius/sandbox'
const CHECKOUT_RESULT_KEY = 'freemiusCheckoutResult'

function loadFreemiusCheckout() {
  if (window.FS?.Checkout) return Promise.resolve()

  const existing = document.getElementById(CHECKOUT_SCRIPT_ID)
  if (existing) {
    return new Promise((resolve, reject) => {
      existing.addEventListener('load', resolve, { once: true })
      existing.addEventListener('error', reject, { once: true })
    })
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.id = CHECKOUT_SCRIPT_ID
    script.src = CHECKOUT_SCRIPT_SRC
    script.async = true
    script.addEventListener('load', resolve, { once: true })
    script.addEventListener('error', reject, { once: true })
    document.body.appendChild(script)
  })
}

async function getSandboxOptions(endpoint) {
  const response = await fetch(endpoint)
  if (!response.ok) throw new Error(`Freemius sandbox endpoint failed: ${response.status}`)
  return response.json()
}

export default function useFreemiusCheckout({ sandboxMode = false, sandboxEndpoint = SANDBOX_ENDPOINT, configurationEndpoint } = {}) {
  useEffect(() => {
    const handleCheckoutClick = async (event) => {
      const trigger = event.target.closest('[data-freemius-checkout]')
      if (!trigger) return

      event.preventDefault()

      try {
        const configuration = configurationEndpoint ? await getSandboxOptions(configurationEndpoint) : null
        const freemiusProductId = configuration?.product_id || trigger.dataset.freemiusProductId
        const freemiusPlanId = configuration?.plans?.[trigger.dataset.freemiusPlanId] || configuration?.plan_id || trigger.dataset.freemiusPlanId
        const freemiusPublicKey = configuration?.public_key || trigger.dataset.freemiusPublicKey
        if (!freemiusProductId || !freemiusPlanId || !freemiusPublicKey) {
          throw new Error('Invalid Freemius product or plan configuration.')
        }

        await loadFreemiusCheckout()

        if (!window.FS?.Checkout) {
          throw new Error('Freemius checkout could not be opened.')
        }

        const licenses = document.getElementById('freemius-test-licenses')?.value || '1'
        const handler = new window.FS.Checkout({
          product_id: freemiusProductId,
          plan_id: freemiusPlanId,
          public_key: freemiusPublicKey,
          ...(trigger.dataset.freemiusImage ? { image: new URL(trigger.dataset.freemiusImage, window.location.origin).href } : {}),
        })

        const isFreeTrial = trigger.dataset.freemiusTrial === 'free'

        let tracked = false
        const track = (response) => {
          if (tracked || sandboxMode) return
          tracked = pushFreemiusConversion(response, trigger, freemiusProductId, freemiusPlanId)
        }

        const checkoutOptions = {
          name: trigger.dataset.freemiusName || 'Blackroom Plugin',
          licenses,
          purchaseCompleted: track,
          success: (response) => {
            track(response)
            const trialEndsAt = response?.trial?.trial_ends_at || null
            try {
              sessionStorage.setItem(CHECKOUT_RESULT_KEY, JSON.stringify({
                type: response?.trial ? 'trial' : 'purchase',
                trialEndsAt,
              }))
            } finally {
              window.dispatchEvent(new CustomEvent('blackroom:navigate', { detail: '/order-success' }))
            }
          },
        }

        // Freemius determines the duration and payment requirement from the selected plan.
        // `free` explicitly requests its no-payment-method trial checkout.
        if (isFreeTrial) checkoutOptions.trial = 'free'
        if (sandboxMode) {
          checkoutOptions.sandbox = configuration?.sandbox || await getSandboxOptions(sandboxEndpoint)
        }
        await handler.open(checkoutOptions)
      } catch (error) {
        console.error(error)
        const message = error instanceof Error ? error.message : ''
        alert(message.startsWith('Invalid Freemius')
          ? 'Invalid product or plan ID. Please contact support.'
          : sandboxMode
            ? 'Freemius sandbox checkout could not be opened. Please try again shortly.'
            : 'Freemius checkout could not be opened. Please try again shortly.')
      }
    }

    document.addEventListener('click', handleCheckoutClick)
    return () => document.removeEventListener('click', handleCheckoutClick)
  }, [sandboxMode, sandboxEndpoint, configurationEndpoint])
}
