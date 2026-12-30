import { Link } from 'react-router'
import { QtyStepper } from '../components/QtyStepper'
import { useLanguage } from '../i18n/LanguageContext'
import { formatMmk } from '../lib/format'
import { availableOf } from '../lib/stock'
import { useShop } from '../store/ShopContext'

export function CartPage() {
  const { cart, products, updateCartQuantity, removeFromCart } = useShop()
  const { t } = useLanguage()

  const rows = cart.map((item) => {
    const product = products.find((entry) => entry.id === item.productId)
    const variant = product?.variants.find((entry) => entry.id === item.variantId)
    return { item, product, variant }
  })

  const total = rows.reduce((sum, row) => {
    if (!row.product) return sum
    return sum + row.product.price * row.item.quantity
  }, 0)

  if (cart.length === 0) {
    return (
      <div className="page empty-state">
        <h1>{t('emptyCart')}</h1>
        <Link className="button" to="/shop">
          {t('goToShop')}
        </Link>
      </div>
    )
  }

  return (
    <div className="page stack-lg">
      <h1>{t('cart')}</h1>
      <div className="table-card">
        {rows.map(({ item, product, variant }) => (
          <div className="row" key={`${item.productId}-${item.variantId}`}>
            <div>
              <strong>{product?.name ?? 'Unknown item'}</strong>
              <p className="muted">{variant?.label}</p>
            </div>
            <QtyStepper
              value={item.quantity}
              max={variant ? availableOf(variant) : 1}
              onChange={(quantity) =>
                updateCartQuantity(item.productId, item.variantId, quantity)
              }
            />
            <span>{formatMmk((product?.price ?? 0) * item.quantity)}</span>
            <button
              type="button"
              className="text-button"
              onClick={() => removeFromCart(item.productId, item.variantId)}
            >
              {t('remove')}
            </button>
          </div>
        ))}
      </div>
      <div className="summary-bar">
        <strong>
          {t('total')}: {formatMmk(total)}
        </strong>
        <Link className="button" to="/checkout">
          {t('checkout')}
        </Link>
      </div>
    </div>
  )
}
