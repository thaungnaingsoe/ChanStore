import { Link } from 'react-router'
import { categoryLabel } from '../i18n/messages'
import { useLanguage } from '../i18n/LanguageContext'
import { formatMmk } from '../lib/format'
import { productAvailable } from '../lib/stock'
import type { Product } from '../types'

export function ProductCard({ product }: { product: Product }) {
  const { language, t } = useLanguage()
  const stock = productAvailable(product)
  const mediaStyle = product.imageUrl
    ? { backgroundImage: `linear-gradient(180deg, transparent, rgba(0,0,0,0.45)), url(${product.imageUrl})` }
    : { background: product.color }

  return (
    <article className="product-card">
      <div className="product-media" style={mediaStyle}>
        <span className="badge">{categoryLabel(language, product.category)}</span>
        <span>{stock > 0 ? `${stock} ${t('left')}` : t('soldOut')}</span>
      </div>
      <div className="product-card-body">
        <h3>{product.name}</h3>
        <p className="muted">{product.description}</p>
        <div className="product-meta">
          <strong>{formatMmk(product.price)}</strong>
          <span className={stock > 0 ? 'stock-ok' : 'stock-out'}>
            {stock > 0 ? `${stock} ${t('left')}` : t('soldOut')}
          </span>
        </div>
        <Link className="button" to={`/product/${product.id}`}>
          {t('viewItem')}
        </Link>
      </div>
    </article>
  )
}
