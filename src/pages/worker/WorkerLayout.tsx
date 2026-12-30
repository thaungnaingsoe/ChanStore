import { NavLink, Navigate, Outlet } from 'react-router'
import { useLanguage } from '../../i18n/LanguageContext'
import { useShop } from '../../store/ShopContext'

export function WorkerLayout() {
  const { isAdmin, isWorker, authReady, logoutAdmin } = useShop()
  const { t } = useLanguage()
  if (!authReady) return <p className="page">{t('checkingLogin')}</p>
  if (isAdmin) return <Navigate to="/admin" replace />
  if (!isWorker) return <Navigate to="/worker/login" replace />

  return (
    <div className="page admin-shell">
      <aside className="admin-side">
        <h2>{t('workerDesk')}</h2>
        <NavLink to="/worker" end>
          {t('workerResults')}
        </NavLink>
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
