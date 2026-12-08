// GTM applies the visitor's consent settings before forwarding conversions.
export function pushFreemiusConversion(response, trigger, productId, planId) {
  const purchase = response?.purchase
  const trial = response?.trial
  if (!purchase && !trial) return false

  const isTrial = Boolean(trial || purchase?.trial_ends)
  const currency = String(purchase?.currency || 'usd').toUpperCase()
  const value = isTrial ? 0 : Number(purchase?.initial_amount ?? purchase?.gross ?? 0) || 0

  window.dataLayer ||= []
  window.dataLayer.push({ ecommerce: null }, {
    event: isTrial ? 'start_trial' : 'purchase',
    ecommerce: {
      transaction_id: String((isTrial ? trial?.id : undefined) || purchase?.id || Date.now()),
      value,
      currency,
      items: [{
        item_id: String(productId),
        item_name: trigger.dataset.freemiusName || 'Kairos',
        item_variant: String(planId),
        item_category: 'Kairos',
        price: value,
        quantity: 1,
      }],
    },
  })
  return true
}
