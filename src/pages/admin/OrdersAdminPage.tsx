import { useMemo, useState } from 'react'
import { StatusBadge } from '../../components/StatusBadge'
import { statusLabel } from '../../i18n/messages'
import { useLanguage } from '../../i18n/LanguageContext'
import { formatMmk, formatWhen } from '../../lib/format'
import { useShop } from '../../store/ShopContext'
import type { Order, OrderStatus } from '../../types'

const statuses: OrderStatus[] = [
  'awaiting_payment',
  'paid',
  'packing',
  'ready_for_pickup',
  'out_for_delivery',
  'completed',
  'cancelled',
]

export function OrdersAdminPage() {
  const { orders, confirmPayment, advanceOrder, cancelOrder } = useShop()
  const { language, t } = useLanguage()
  const [filter, setFilter] = useState<OrderStatus | 'all'>('all')
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [message, setMessage] = useState('')

  const visible = useMemo(
    () => (filter === 'all' ? orders : orders.filter((order) => order.status === filter)),
    [filter, orders],
  )

  async function run(action: Promise<string | null>) {
    const error = await action
    setMessage(error ?? t('orderUpdated'))
  }

  function nextAction(order: Order) {
    if (order.status === 'paid') {
      return (
        <button
          type="button"
          className="button"
          onClick={() => void run(advanceOrder(order.id, 'packing'))}
        >
          {t('startPacking')}
        </button>
      )
    }
    if (order.status === 'packing') {
      const next = order.fulfillment === 'pickup' ? 'ready_for_pickup' : 'out_for_delivery'
      return (
        <button
          type="button"
          className="button"
          onClick={() => void run(advanceOrder(order.id, next))}
        >
          {order.fulfillment === 'pickup' ? t('markReadyPickup') : t('markOutDelivery')}
        </button>
      )
    }
    if (order.status === 'ready_for_pickup' || order.status === 'out_for_delivery') {
      return (
        <button
          type="button"
          className="button"
          onClick={() => void run(advanceOrder(order.id, 'completed'))}
        >
          {t('markCompleted')}
        </button>
      )
    }
    return null
  }

  return (
    <div className="stack-lg">
      <h1>{t('orders')}</h1>
      <label>
        {t('filterStatus')}
        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value as OrderStatus | 'all')}
        >
          <option value="all">{t('allStatuses')}</option>
          {statuses.map((status) => (
            <option key={status} value={status}>
              {statusLabel(language, status)}
            </option>
          ))}
        </select>
      </label>
      {message ? <p>{message}</p> : null}
      {visible.length === 0 ? <p>{t('noOrders')}</p> : null}
      <div className="panel">
        {visible.map((order) => (
          <article className="order-card" key={order.id}>
            <div className="section-heading">
              <div>
                <strong>
                  {order.id} · {order.channel === 'shop' ? t('shopSaleChannel') : t('website')}
                </strong>
                <p className="muted">
                  {order.customerName} · {order.phone} · {formatMmk(order.total)}
                </p>
                <p className="muted">{formatWhen(order.createdAt)}</p>
              </div>
              <StatusBadge status={order.status} />
            </div>
            {order.items.map((item) => (
              <p key={`${item.productId}-${item.variantId}`}>
                {item.name} / {item.variantLabel} × {item.quantity}
              </p>
            ))}
            <p className="muted">
              {order.fulfillment === 'pickup' ? t('pickup') : t('delivery')}: {order.address}
            </p>
            {order.paymentConfirmedAt ? (
              <p className="muted">
                {t('confirmPayment')}: {order.confirmedBy} · {formatWhen(order.paymentConfirmedAt)}
                {order.paymentNote ? ` · ${order.paymentNote}` : ''}
              </p>
            ) : null}
            {order.status === 'awaiting_payment' ? (
              <label>
                {t('paymentNote')}
                <input
                  value={notes[order.id] ?? ''}
                  onChange={(event) =>
                    setNotes({ ...notes, [order.id]: event.target.value })
                  }
                />
              </label>
            ) : null}
            <div className="admin-actions">
              {order.status === 'awaiting_payment' ? (
                <button
                  type="button"
                  className="button"
                  onClick={() => void run(confirmPayment(order.id, notes[order.id] ?? ''))}
                >
                  {t('confirmPayment')}
                </button>
              ) : null}
              {nextAction(order)}
              {order.status !== 'cancelled' && order.status !== 'completed' && order.channel === 'web' ? (
                <button
                  type="button"
                  className="button button-danger"
                  onClick={() => void run(cancelOrder(order.id))}
                >
                  {t('cancelOrder')}
                </button>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
