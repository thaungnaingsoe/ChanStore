import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { useLanguage } from '../i18n/LanguageContext'
import { formatMmk } from '../lib/format'
import { useShop } from '../store/ShopContext'

export function CheckoutPage() {
  const navigate = useNavigate()
  const { cart, products, checkout, settings } = useShop()
  const { t } = useLanguage()
  const [customerName, setCustomerName] = useState('')
  const [phone, setPhone] = useState('')
  const [viber, setViber] = useState('')
  const [fulfillment, setFulfillment] = useState<'pickup' | 'delivery'>('pickup')
  const [address, setAddress] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const rows = cart.map((item) => {
    const product = products.find((entry) => entry.id === item.productId)
    const variant = product?.variants.find((entry) => entry.id === item.variantId)
    return { item, product, variant }
  })
  const total = rows.reduce(
    (sum, row) => sum + (row.product?.price ?? 0) * row.item.quantity,
    0,
  )

  if (cart.length === 0) {
    return (
      <div className="page empty-state">
        <h1>{t('noCheckoutItems')}</h1>
        <Link className="button" to="/shop">
          {t('goToShop')}
        </Link>
      </div>
    )
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setSaving(true)
    const result = await checkout({ customerName, phone, viber, fulfillment, address })
    setSaving(false)
    if (typeof result === 'string') {
      setError(result)
      return
    }
    navigate(`/order/${result.id}`)
  }

  return (
    <div className="page checkout-layout">
      <form className="panel stack-md" onSubmit={onSubmit}>
        <h1>{t('checkout')}</h1>
        <p className="muted">{t('checkoutHint')}</p>
        <label>
          {t('fullName')}
          <input value={customerName} onChange={(event) => setCustomerName(event.target.value)} />
        </label>
        <label>
          {t('phone')}
          <input value={phone} onChange={(event) => setPhone(event.target.value)} />
        </label>
        <label>
          {t('viberNumber')}
          <input value={viber} onChange={(event) => setViber(event.target.value)} />
        </label>
        <label>
          {t('receiveBy')}
          <select
            value={fulfillment}
            onChange={(event) =>
              setFulfillment(event.target.value as 'pickup' | 'delivery')
            }
          >
            <option value="pickup">{t('pickup')}</option>
            <option value="delivery">{t('delivery')}</option>
          </select>
        </label>
        {fulfillment === 'delivery' ? (
          <label>
            {t('deliveryAddress')}
            <textarea value={address} onChange={(event) => setAddress(event.target.value)} />
          </label>
        ) : (
          <p>
            {t('pickupAddress')}: {settings.pickupAddress}
          </p>
        )}
        {error ? <p className="form-error">{error}</p> : null}
        <button className="button" type="submit" disabled={saving}>
          {t('placeOrder')}
        </button>
      </form>
      <aside className="panel stack-md">
        <h2>{t('orderSummary')}</h2>
        {rows.map(({ item, product, variant }) => (
          <div className="row" key={`${item.productId}-${item.variantId}`}>
            <div>
              <strong>{product?.name}</strong>
              <p className="muted">
                {variant?.label} × {item.quantity}
              </p>
            </div>
            <span>{formatMmk((product?.price ?? 0) * item.quantity)}</span>
          </div>
        ))}
        <strong>
          {t('total')}: {formatMmk(total)}
        </strong>
      </aside>
    </div>
  )
}
