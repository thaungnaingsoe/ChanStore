import { useState, type FormEvent } from 'react'
import { categoryLabel } from '../../i18n/messages'
import { useLanguage } from '../../i18n/LanguageContext'
import { formatMmk } from '../../lib/format'
import { productAvailable } from '../../lib/stock'
import { useShop } from '../../store/ShopContext'
import type { Category, Product, Variant } from '../../types'

const categories: Category[] = ['Clothes', 'Umbrella', 'Bags', 'Daily']

const emptyVariant = (): Variant => ({
  id: `opt-${Date.now().toString(36)}`,
  label: '',
  onHand: 0,
  reserved: 0,
})

const emptyForm = (): Omit<Product, 'id'> & { id?: string } => ({
  name: '',
  category: 'Daily',
  price: 0,
  description: '',
  color: '#1d3b32',
  imageUrl: '',
  active: true,
  variants: [emptyVariant()],
})

export function ProductsAdminPage() {
  const { products, saveProduct } = useShop()
  const { language, t } = useLanguage()
  const [form, setForm] = useState(emptyForm())
  const [message, setMessage] = useState('')

  function edit(product: Product) {
    setForm({ ...product, variants: product.variants.map((variant) => ({ ...variant })) })
    setMessage('')
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    const error = await saveProduct(form)
    setMessage(error ?? t('productSaved'))
    if (!error) setForm(emptyForm())
  }

  return (
    <div className="stack-lg">
      <h1>{t('products')}</h1>
      <form className="panel form-grid" onSubmit={onSubmit}>
        <h2>{form.id ? t('editProduct') : t('addProduct')}</h2>
        <label>
          {t('productName')}
          <input
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
          />
        </label>
        <label>
          {t('category')}
          <select
            value={form.category}
            onChange={(event) =>
              setForm({ ...form, category: event.target.value as Category })
            }
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {categoryLabel(language, category)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t('price')}
          <input
            type="number"
            min={0}
            value={form.price}
            onChange={(event) => setForm({ ...form, price: Number(event.target.value) })}
          />
        </label>
        <label>
          {t('description')}
          <textarea
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
          />
        </label>
        <label>
          {t('color')}
          <input
            type="color"
            value={form.color}
            onChange={(event) => setForm({ ...form, color: event.target.value })}
          />
        </label>
        <label>
          {t('imageUrl')}
          <input
            value={form.imageUrl}
            onChange={(event) => setForm({ ...form, imageUrl: event.target.value })}
          />
        </label>
        <label>
          <span>
            <input
              type="checkbox"
              checked={form.active}
              onChange={(event) => setForm({ ...form, active: event.target.checked })}
            />{' '}
            {t('visibleOnShop')}
          </span>
        </label>
        <div className="variant-editor">
          <strong>{t('variants')}</strong>
          {form.variants.map((variant, index) => (
            <div className="variant-line" key={variant.id}>
              <input
                placeholder={t('variantLabel')}
                value={variant.label}
                onChange={(event) => {
                  const variants = form.variants.map((item, itemIndex) =>
                    itemIndex === index ? { ...item, label: event.target.value } : item,
                  )
                  setForm({ ...form, variants })
                }}
              />
              <input
                type="number"
                min={0}
                value={variant.onHand}
                onChange={(event) => {
                  const variants = form.variants.map((item, itemIndex) =>
                    itemIndex === index
                      ? { ...item, onHand: Number(event.target.value) }
                      : item,
                  )
                  setForm({ ...form, variants })
                }}
              />
              <input type="number" value={variant.reserved} disabled />
              <button
                type="button"
                className="text-button"
                onClick={() =>
                  setForm({
                    ...form,
                    variants: form.variants.filter((_, itemIndex) => itemIndex !== index),
                  })
                }
              >
                {t('remove')}
              </button>
            </div>
          ))}
          <button
            type="button"
            className="button button-secondary"
            onClick={() => setForm({ ...form, variants: [...form.variants, emptyVariant()] })}
          >
            {t('addVariant')}
          </button>
        </div>
        {message ? <p>{message}</p> : null}
        <div className="admin-actions">
          <button className="button" type="submit">
            {t('saveProduct')}
          </button>
          {form.id ? (
            <button type="button" className="button button-secondary" onClick={() => setForm(emptyForm())}>
              {t('cancel')}
            </button>
          ) : null}
        </div>
      </form>

      <div className="table-card">
        {products.map((product) => (
          <div className="row" key={product.id}>
            <div>
              <strong>{product.name}</strong>
              <p className="muted">
                {categoryLabel(language, product.category)} · {formatMmk(product.price)}
                {product.active ? '' : ` · ${t('hidden')}`}
              </p>
            </div>
            <span>
              {productAvailable(product)} {t('available')}
            </span>
            <button type="button" className="button button-secondary" onClick={() => edit(product)}>
              {t('editProduct')}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
