import { useState, type FormEvent } from 'react'
import { StatusBadge } from '../components/StatusBadge'
import { useLanguage } from '../i18n/LanguageContext'
import { formatMmk, formatWhen } from '../lib/format'
import { useShop } from '../store/ShopContext'
import type { Order } from '../types'

export function TrackOrderPage() {
  const { getOrder } = useShop()
  const { t } = useLanguage()
  const [orderId, setOrderId] = useState('')
  const [phone, setPhone] = useState('')
  const [result, setResult] = useState<Order | null>(null)
  const [error, setError] = useState('')

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    const found = await getOrder(orderId)
    if (!found || found.phone !== phone.trim()) {
      setResult(null)
      setError(t('noOrderMatch'))
      return
    }
    setError('')
    setResult(found)
  }

  return (
    <div className="page stack-lg">
      <form className="panel stack-md narrow" onSubmit={(event) => void onSubmit(event)}>
        <h1>{t('track')}</h1>
        <label>
          {t('orderCode')}
          <input
            value={orderId}
            onChange={(event) => setOrderId(event.target.value)}
            placeholder="ORD-1001"
          />
        </label>
        <label>
          {t('phone')}
          <input value={phone} onChange={(event) => setPhone(event.target.value)} />
        </label>
        {error ? <p className="form-error">{error}</p> : null}
        <button className="button" type="submit">
          {t('checkStatus')}
        </button>
      </form>
      {result ? (
        <div className="panel stack-md">
          <h2>{result.id}</h2>
          <StatusBadge status={result.status} />
          <p>
            {t('total')}: {formatMmk(result.total)}
          </p>
          <p>
            {result.fulfillment === 'pickup' ? t('pickup') : t('delivery')}: {result.address}
          </p>
          <p className="muted">{formatWhen(result.createdAt)}</p>
          <div>
            <strong>{t('items')}</strong>
            {result.items.map((item) => (
              <p key={`${item.productId}-${item.variantId}`}>
                {item.name} / {item.variantLabel} × {item.quantity}
              </p>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}
