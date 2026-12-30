import { NavLink, Navigate, Outlet } from 'react-router'
import { useLanguage } from '../../i18n/LanguageContext'
import { useShop } from '../../store/ShopContext'

export function AdminLayout() {
  const { isAdmin, isWorker, authReady, logoutAdmin } = useShop()
  const { t } = useLanguage()
  if (!authReady) return <p className="page">{t('checkingLogin')}</p>
  if (isWorker) return <Navigate to="/worker" replace />
  if (!isAdmin) return <Navigate to="/admin/login" replace />

  return (
    <div className="page admin-shell">
      <aside className="admin-side">
        <h2>{t('ownerAdmin')}</h2>
        <NavLink to="/admin" end>
          {t('dashboard')}
        </NavLink>
        <NavLink to="/admin/products">{t('products')}</NavLink>
        <NavLink to="/admin/inventory">{t('inventory')}</NavLink>
        <NavLink to="/admin/orders">{t('orders')}</NavLink>
        <NavLink to="/admin/shop-sale">{t('shopSale')}</NavLink>
        <NavLink to="/admin/staff">{t('staff')}</NavLink>
        <NavLink to="/admin/settings">{t('settings')}</NavLink>
        <NavLink to="/">{t('backToShopAdmin')}</NavLink>
        <button type="button" className="text-button" onClick={() => void logoutAdmin()}>
          {t('logOut')}
        </button>
      </aside>
      <section className="admin-body">
        <Outlet />
      </section>
    </div>
  )
}
