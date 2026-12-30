import { useState } from 'react'
import { movementLabel } from '../../i18n/messages'
import { useLanguage } from '../../i18n/LanguageContext'
import { formatWhen } from '../../lib/format'
import { availableOf } from '../../lib/stock'
import { useShop } from '../../store/ShopContext'

export function InventoryPage() {
  const { products, movements, adjustStock } = useShop()
  const { language, t } = useLanguage()
  const [qty, setQty] = useState<Record<string, number>>({})
  const [message, setMessage] = useState('')

  async function run(
    productId: string,
    variantId: string,
    type: 'receive' | 'damage' | 'count',
  ) {
    const key = `${productId}-${variantId}`
    const error = await adjustStock({
      productId,
      variantId,
      type,
      quantity: qty[key] ?? (type === 'count' ? 0 : 1),
      note: type,
    })
    setMessage(error ?? t('stockUpdated'))
  }

  return (
    <div className="stack-lg">
      <h1>{t('inventory')}</h1>
      <p className="muted">{t('shopLive')}</p>
      {message ? <p>{message}</p> : null}
      <div className="table-card">
        {products.flatMap((product) =>
          product.variants.map((variant) => {
            const key = `${product.id}-${variant.id}`
            return (
              <div className="row" key={key}>
                <div>
                  <strong>{product.name}</strong>
                  <p className="muted">{variant.label}</p>
                  <p>
                    {t('onHand')} {variant.onHand} · {t('reserved')} {variant.reserved} ·{' '}
                    {t('available')} {availableOf(variant)}
                  </p>
                </div>
                <input
                  type="number"
                  min={0}
                  value={qty[key] ?? 1}
                  onChange={(event) =>
                    setQty({ ...qty, [key]: Number(event.target.value) })
                  }
                />
                <div className="admin-actions">
                  <button
                    type="button"
                    className="button"
                    onClick={() => void run(product.id, variant.id, 'receive')}
                  >
                    {t('receiveStock')}
                  </button>
                  <button
                    type="button"
                    className="button button-secondary"
                    onClick={() => void run(product.id, variant.id, 'damage')}
                  >
                    {t('damageStock')}
                  </button>
                  <button
                    type="button"
                    className="button button-forest"
                    onClick={() => void run(product.id, variant.id, 'count')}
                  >
                    {t('countStock')}
                  </button>
                </div>
              </div>
            )
          }),
        )}
      </div>
      <div className="panel stack-md">
        <h2>{t('stockHistory')}</h2>
        {movements.length === 0 ? <p>{t('noHistory')}</p> : null}
        {movements.length > 0 ? (
          <table className="history-table">
            <thead>
              <tr>
                <th>{t('status')}</th>
                <th>{t('products')}</th>
                <th>{t('quantity')}</th>
                <th>{t('onHand')}</th>
                <th>{t('reserved')}</th>
              </tr>
            </thead>
            <tbody>
              {movements.slice(0, 40).map((item) => (
                <tr key={item.id}>
                  <td>
                    {movementLabel(language, item.type)}
                    <div className="muted">{formatWhen(item.createdAt)}</div>
                  </td>
                  <td>
                    {item.productName} / {item.variantLabel}
                  </td>
                  <td>{item.quantity}</td>
                  <td>{item.onHandAfter}</td>
                  <td>{item.reservedAfter}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
      </div>
    </div>
  )
}
