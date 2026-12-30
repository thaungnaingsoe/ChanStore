import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { StatusBadge } from '../components/StatusBadge'
import { useLanguage } from '../i18n/LanguageContext'
import { formatMmk } from '../lib/format'
import { useShop } from '../store/ShopContext'
import type { Order } from '../types'

export function OrderConfirmPage() {
  const { orderId } = useParams()
  const { getOrder, settings } = useShop()
  const { t } = useLanguage()
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    async function load() {
      if (!orderId) return
      const found = await getOrder(orderId)
      if (active) {
        setOrder(found)
        setLoading(false)
      }
    }
    void load()
    return () => {
      active = false
    }
  }, [getOrder, orderId])

  if (loading) return <p className="page">{t('loading')}</p>

  if (!order) {
    return (
      <div className="page empty-state">
        <h1>{t('orderNotFound')}</h1>
        <Link to="/track">{t('trackOrder')}</Link>
      </div>
    )
  }

  return (
    <div className="page panel stack-md">
      <p className="eyebrow">{t('orderPlaced')}</p>
      <h1>{order.id}</h1>
      <StatusBadge status={order.status} />
      <p>
        {t('payAmount')}: <strong>{formatMmk(order.total)}</strong>
      </p>
      <ol className="steps">
        <li>{t('viberStep1')}</li>
        <li>
          {t('viberStep2')} {settings.viberNumber}.
        </li>
        <li>
          {t('viberStep3')} {order.id}
        </li>
        <li>{t('viberStep4')}</li>
      </ol>
      <p className="muted">{settings.paymentInstructions}</p>
      <Link className="button" to="/shop">
        {t('continueShopping')}
      </Link>
    </div>
  )
}
