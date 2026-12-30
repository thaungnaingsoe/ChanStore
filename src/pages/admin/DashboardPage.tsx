import { Link } from 'react-router'
import { StatusBadge } from '../../components/StatusBadge'
import { useLanguage } from '../../i18n/LanguageContext'
import { formatMmk, isToday } from '../../lib/format'
import { availableOf, productAvailable } from '../../lib/stock'
import { useShop } from '../../store/ShopContext'

export function DashboardPage() {
  const { products, orders, cancelOrder } = useShop()
  const { t } = useLanguage()
  const pendingOrders = orders.filter((order) => order.status === 'awaiting_payment')
  const todayOrders = orders.filter(
    (order) => order.status !== 'cancelled' && isToday(order.createdAt),
  )
  const todaySales = todayOrders.reduce((sum, order) => sum + order.total, 0)
  const websiteSales = todayOrders
    .filter((order) => order.channel === 'web')
    .reduce((sum, order) => sum + order.total, 0)
  const shopSales = todayOrders
    .filter((order) => order.channel === 'shop')
    .reduce((sum, order) => sum + order.total, 0)
  const units = products.reduce((sum, product) => sum + productAvailable(product), 0)
  const lowStock = products.flatMap((product) =>
    product.variants
      .filter((variant) => availableOf(variant) <= 2)
      .map((variant) => ({
        key: `${product.id}-${variant.id}`,
        label: `${product.name} / ${variant.label}: ${availableOf(variant)}`,
      })),
  )

  function hoursWaiting(createdAt: string) {
    const hours = Math.max(
      0,
      Math.floor((new Date().getTime() - new Date(createdAt).getTime()) / 36e5),
    )
    return hours < 1 ? t('justNow') : `${hours} ${t('hoursWaiting')}`
  }

  return (
    <div className="stack-lg">
      <h1>{t('dashboard')}</h1>
      <p className="muted">{t('morningCheck')}</p>
      <div className="stat-grid">
        <article className="stat-card">
          <p>{t('waitingPayment')}</p>
          <strong>{pendingOrders.length}</strong>
        </article>
        <article className="stat-card">
          <p>{t('todaySales')}</p>
          <strong>{formatMmk(todaySales)}</strong>
        </article>
        <article className="stat-card">
          <p>{t('websiteSales')}</p>
          <strong>{formatMmk(websiteSales)}</strong>
        </article>
        <article className="stat-card">
          <p>{t('shopSalesToday')}</p>
          <strong>{formatMmk(shopSales)}</strong>
        </article>
      </div>
      <div className="panel">
        <p>
          {t('unitsAvailable')}: <strong>{units}</strong>
        </p>
      </div>
      <div className="panel stack-md">
        <h2>{t('unpaidOrders')}</h2>
        {pendingOrders.length === 0 ? <p>{t('noUnpaid')}</p> : null}
        {pendingOrders.map((order) => (
          <div className="row" key={order.id}>
            <div>
              <strong>{order.id}</strong>
              <p className="muted">
                {order.customerName} · {formatMmk(order.total)} · {hoursWaiting(order.createdAt)}
              </p>
              <StatusBadge status={order.status} />
            </div>
            <div className="admin-actions">
              <Link className="button button-secondary" to="/admin/orders">
                {t('orders')}
              </Link>
              <button
                type="button"
                className="button button-danger"
                onClick={() => void cancelOrder(order.id)}
              >
                {t('cancelOrder')}
              </button>
            </div>
          </div>
        ))}
      </div>
      <div className="panel">
        <h2>{t('lowStock')}</h2>
        {lowStock.length === 0 ? <p>{t('noLowStock')}</p> : null}
        <ul>
          {lowStock.map((item) => (
            <li key={item.key}>{item.label}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}
