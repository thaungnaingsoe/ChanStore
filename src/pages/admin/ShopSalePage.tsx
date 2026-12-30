import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useLanguage } from '../../i18n/LanguageContext'
import { availableOf } from '../../lib/stock'
import { useShop } from '../../store/ShopContext'

export function ShopSalePage() {
  const { products, recordShopSale } = useShop()
  const { t } = useLanguage()
  const [productId, setProductId] = useState(products[0]?.id ?? '')
  const product = products.find((item) => item.id === productId)
  const [variantId, setVariantId] = useState(product?.variants[0]?.id ?? '')
  const [quantity, setQuantity] = useState(1)
  const [message, setMessage] = useState('')

  const variant = useMemo(
    () => product?.variants.find((item) => item.id === variantId),
    [product, variantId],
  )
  const available = variant ? availableOf(variant) : 0

  useEffect(() => {
    if (productId || products.length === 0) return
    setProductId(products[0].id)
    setVariantId(products[0].variants[0]?.id ?? '')
  }, [productId, products])

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    const error = await recordShopSale(productId, variantId, quantity)
    setMessage(error ?? t('shopSaleSaved'))
  }

  return (
    <form className="panel stack-md" onSubmit={onSubmit}>
      <h1>{t('recordShopSale')}</h1>
      <p className="muted">{t('shopSaleHint')}</p>
      <label>
        {t('products')}
        <select
          value={productId}
          onChange={(event) => {
            const nextId = event.target.value
            const nextProduct = products.find((item) => item.id === nextId)
            setProductId(nextId)
            setVariantId(nextProduct?.variants[0]?.id ?? '')
          }}
        >
          {products.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        {t('option')}
        <select value={variantId} onChange={(event) => setVariantId(event.target.value)}>
          {product?.variants.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label} ({availableOf(item)} {t('available')})
            </option>
          ))}
        </select>
      </label>
      <label>
        {t('quantity')}
        <input
          type="number"
          min={1}
          max={Math.max(available, 1)}
          value={quantity}
          onChange={(event) => setQuantity(Number(event.target.value))}
        />
      </label>
      {message ? <p>{message}</p> : null}
      <button className="button" type="submit" disabled={available < 1}>
        {t('saveShopSale')}
      </button>
    </form>
  )
}
