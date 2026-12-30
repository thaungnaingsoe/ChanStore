import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { QtyStepper } from '../components/QtyStepper'
import { categoryLabel } from '../i18n/messages'
import { useLanguage } from '../i18n/LanguageContext'
import { formatMmk } from '../lib/format'
import { availableOf } from '../lib/stock'
import { useShop } from '../store/ShopContext'

export function ProductPage() {
  const { productId } = useParams()
  const navigate = useNavigate()
  const { visibleProducts, addToCart, ready } = useShop()
  const { language, t } = useLanguage()
  const product = visibleProducts.find((item) => item.id === productId)
  const firstAvailable = product?.variants.find((variant) => availableOf(variant) > 0)
  const [variantId, setVariantId] = useState(firstAvailable?.id ?? product?.variants[0]?.id ?? '')
  const [quantity, setQuantity] = useState(1)
  const [message, setMessage] = useState('')

  const variant = useMemo(
    () => product?.variants.find((item) => item.id === variantId),
    [product, variantId],
  )
  const available = variant ? availableOf(variant) : 0

  useEffect(() => {
    if (!product) return
    const stillValid = product.variants.some((item) => item.id === variantId)
    if (stillValid) return
    const nextVariant =
      product.variants.find((item) => availableOf(item) > 0) ?? product.variants[0]
    setVariantId(nextVariant?.id ?? '')
  }, [product, variantId])

  useEffect(() => {
    setQuantity(1)
  }, [variantId])

  if (!ready) return <p className="page">{t('loading')}</p>

  if (!product) {
    return (
      <div className="page empty-state">
        <h1>{t('productNotFound')}</h1>
        <Link to="/shop">{t('backToShop')}</Link>
      </div>
    )
  }

  const mediaStyle = product.imageUrl
    ? { backgroundImage: `linear-gradient(180deg, transparent, rgba(0,0,0,0.4)), url(${product.imageUrl})` }
    : { background: product.color }

  return (
    <div className="page product-layout">
      <div className="product-media" style={mediaStyle}>
        <span className="badge">{categoryLabel(language, product.category)}</span>
      </div>
      <div className="panel stack-md">
        <p className="eyebrow">{categoryLabel(language, product.category)}</p>
        <h1>{product.name}</h1>
        <p className="muted">{product.description}</p>
        <strong className="price">{formatMmk(product.price)}</strong>
        <label>
          {t('option')}
          <select value={variantId} onChange={(event) => setVariantId(event.target.value)}>
            {product.variants.map((item) => {
              const left = availableOf(item)
              return (
                <option key={item.id} value={item.id} disabled={left < 1}>
                  {item.label} {left < 1 ? `(${t('soldOut')})` : `(${left} ${t('left')})`}
                </option>
              )
            })}
          </select>
        </label>
        <p className={available > 0 ? 'stock-ok' : 'stock-out'}>
          {available > 0
            ? `${available} ${t('availableInOption')}`
            : t('optionSoldOut')}
        </p>
        <label>
          {t('quantity')}
          <QtyStepper value={quantity} max={Math.max(available, 1)} onChange={setQuantity} />
        </label>
        {message ? <p className="form-error">{message}</p> : null}
        <div className="hero-actions">
          <button
            type="button"
            className="button"
            disabled={available < 1}
            onClick={() => {
              const error = addToCart(product.id, variantId, quantity)
              if (error) {
                setMessage(error)
                return
              }
              navigate('/cart')
            }}
          >
            {t('addToCart')}
          </button>
          <Link className="button button-secondary" to="/shop">
            {t('continueShopping')}
          </Link>
        </div>
      </div>
    </div>
  )
}
