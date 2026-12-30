import { Link } from 'react-router'
import { ProductCard } from '../components/ProductCard'
import { categoryLabel } from '../i18n/messages'
import { useLanguage } from '../i18n/LanguageContext'
import { useShop } from '../store/ShopContext'
import type { Category } from '../types'

const categories: Array<{ id: Category; color: string }> = [
  { id: 'Clothes', color: '#9a3412' },
  { id: 'Umbrella', color: '#1f4e79' },
  { id: 'Bags', color: '#7c2d12' },
  { id: 'Daily', color: '#1d4ed8' },
]

export function HomePage() {
  const { visibleProducts, settings, ready } = useShop()
  const { language, t } = useLanguage()
  const featured = visibleProducts[0]

  if (!ready) return <p className="page">{t('loading')}</p>

  return (
    <div className="page stack-lg">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">{t('heroEyebrow')}</p>
          <h1>{settings.tagline}</h1>
          <p>{settings.paymentInstructions}</p>
          <div className="hero-actions">
            <Link className="button" to="/shop">
              {t('shopNow')}
            </Link>
            <Link className="button button-secondary" to="/track">
              {t('trackOrder')}
            </Link>
          </div>
          <div className="trust-row">
            <div className="trust-card">{t('trustShared')}</div>
            <div className="trust-card">{t('trustViber')}</div>
            <div className="trust-card">{t('trustPickup')}</div>
          </div>
        </div>
        <div
          className="hero-visual"
          style={featured ? { background: featured.color } : undefined}
        >
          <span className="badge">{featured ? categoryLabel(language, featured.category) : t('shop')}</span>
          <strong>{featured?.name ?? settings.name}</strong>
        </div>
      </section>

      <section className="stack-md">
        <div className="section-heading">
          <h2>{t('shopByCategory')}</h2>
        </div>
        <div className="category-grid">
          {categories.map((category) => (
            <Link
              key={category.id}
              className="category-tile"
              style={{ background: category.color }}
              to={`/shop?category=${category.id}`}
            >
              <strong>{categoryLabel(language, category.id)}</strong>
              <span>
                {visibleProducts.filter((product) => product.category === category.id).length}{' '}
                {t('items')}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="stack-md">
        <div className="section-heading">
          <h2>{t('howItWorks')}</h2>
        </div>
        <div className="how-grid">
          <article className="how-card">1. {t('how1')}</article>
          <article className="how-card">2. {t('how2')}</article>
          <article className="how-card">3. {t('how3')}</article>
          <article className="how-card">4. {t('how4')}</article>
        </div>
      </section>

      <section className="stack-md">
        <div className="section-heading">
          <h2>{t('popularItems')}</h2>
          <Link to="/shop">{t('seeAll')}</Link>
        </div>
        <div className="product-grid">
          {visibleProducts.slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  )
}
