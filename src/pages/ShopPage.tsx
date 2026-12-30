import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { ProductCard } from '../components/ProductCard'
import { categoryLabel } from '../i18n/messages'
import { useLanguage } from '../i18n/LanguageContext'
import { useShop } from '../store/ShopContext'
import type { Category } from '../types'

const categories: Array<Category | 'All'> = ['All', 'Clothes', 'Umbrella', 'Bags', 'Daily']

export function ShopPage() {
  const { visibleProducts, ready } = useShop()
  const { language, t } = useLanguage()
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const selected = (searchParams.get('category') as Category | null) ?? 'All'

  const visible = useMemo(() => {
    return visibleProducts.filter((product) => {
      const matchesCategory = selected === 'All' || product.category === selected
      const matchesQuery = product.name.toLowerCase().includes(query.toLowerCase())
      return matchesCategory && matchesQuery
    })
  }, [visibleProducts, query, selected])

  if (!ready) return <p className="page">{t('loading')}</p>

  return (
    <div className="page stack-lg">
      <div className="section-heading">
        <div>
          <p className="eyebrow">{t('shop')}</p>
          <h1>{t('shop')}</h1>
        </div>
        <p className="muted">{t('how1')}</p>
      </div>
      <div className="toolbar">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t('searchProducts')}
        />
        <div className="chip-row">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={selected === category ? 'chip active' : 'chip'}
              onClick={() =>
                category === 'All' ? setSearchParams({}) : setSearchParams({ category })
              }
            >
              {category === 'All' ? t('all') : categoryLabel(language, category)}
            </button>
          ))}
        </div>
      </div>
      {visible.length === 0 ? (
        <div className="empty-state">
          <h2>{t('productNotFound')}</h2>
        </div>
      ) : (
        <div className="product-grid">
          {visible.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  )
}
