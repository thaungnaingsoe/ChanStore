import { StatusBadge } from '../../components/StatusBadge'
import { useLanguage } from '../../i18n/LanguageContext'
import { formatWhen } from '../../lib/format'
import { useShop } from '../../store/ShopContext'

const resultStatuses = new Set([
  'paid',
  'packing',
  'ready_for_pickup',
  'out_for_delivery',
  'completed',
])

export function WorkerResultsPage() {
  const { orders } = useShop()
  const { t } = useLanguage()
  const results = orders.filter((order) => resultStatuses.has(order.status))

  return (
    <div className="stack-lg">
      <h1>{t('workerResults')}</h1>
      <p className="muted">{t('workerResultsHint')}</p>
      {results.length === 0 ? <p>{t('noWorkerResults')}</p> : null}
      <div className="panel">
        {results.map((order) => (
          <article className="order-card" key={order.id}>
            <div className="section-heading">
              <div>
                <strong>
                  {order.id} · {order.channel === 'shop' ? t('shopSaleChannel') : t('website')}
                </strong>
                <p className="muted">{formatWhen(order.createdAt)}</p>
                <p className="muted">{order.customerName}</p>
              </div>
              <StatusBadge status={order.status} />
            </div>
            {order.items.map((item) => (
              <p key={`${item.productId}-${item.variantId}`}>
                {item.name} / {item.variantLabel} × {item.quantity}
              </p>
            ))}
            <p className="muted">
              {order.fulfillment === 'pickup' ? t('pickup') : t('delivery')}
            </p>
          </article>
        ))}
      </div>
    </div>
  )
}
