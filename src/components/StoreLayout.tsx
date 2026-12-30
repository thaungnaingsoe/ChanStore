import { useState } from 'react'
import { NavLink, Outlet } from 'react-router'
import { useLanguage } from '../i18n/LanguageContext'
import { useShop } from '../store/ShopContext'

export function StoreLayout() {
  const { cartCount, ready, shopError, settings, isAdmin, isWorker } = useShop()
  const { language, setLanguage, t } = useLanguage()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="app-shell">
      <div className={shopError ? 'status-banner error' : 'status-banner'}>
        {shopError
          ? `${t('firebaseError')}: ${shopError}`
          : ready
            ? t('shopLive')
            : t('loading')}
      </div>
      <header className="site-header">
        <div className="site-header-inner">
          <NavLink to="/" className="brand-lockup">
            <span className="brand">{settings.name}</span>
            <span className="brand-sub">{settings.tagline}</span>
          </NavLink>
          <button
            type="button"
            className="menu-btn"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? t('close') : t('menu')}
          </button>
          <nav className={menuOpen ? 'site-nav open' : 'site-nav'}>
            <NavLink to="/" end onClick={() => setMenuOpen(false)}>
              {t('home')}
            </NavLink>
            <NavLink to="/shop" onClick={() => setMenuOpen(false)}>
              {t('shop')}
            </NavLink>
            <NavLink to="/track" onClick={() => setMenuOpen(false)}>
              {t('track')}
            </NavLink>
            <NavLink to="/cart" className="cart-pill" onClick={() => setMenuOpen(false)}>
              {t('cart')} ({cartCount})
            </NavLink>
            {isAdmin ? (
              <NavLink to="/admin" onClick={() => setMenuOpen(false)}>
                {t('admin')}
              </NavLink>
            ) : isWorker ? (
              <NavLink to="/worker" onClick={() => setMenuOpen(false)}>
                {t('workerDesk')}
              </NavLink>
            ) : (
              <>
                <NavLink to="/admin/login" onClick={() => setMenuOpen(false)}>
                  {t('adminLogin')}
                </NavLink>
                <NavLink to="/worker/login" onClick={() => setMenuOpen(false)}>
                  {t('workerLogin')}
                </NavLink>
              </>
            )}
            <div className="lang-toggle" aria-label={t('language')}>
              <button
                type="button"
                className={language === 'en' ? 'active' : ''}
                onClick={() => setLanguage('en')}
              >
                {t('english')}
              </button>
              <button
                type="button"
                className={language === 'my' ? 'active' : ''}
                onClick={() => setLanguage('my')}
              >
                {t('myanmar')}
              </button>
            </div>
          </nav>
        </div>
      </header>
      <main className="site-main">
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="site-footer-inner">
          <span>{settings.name}</span>
          <span>
            {t('footerPay')} {settings.viberNumber}
          </span>
        </div>
      </footer>
    </div>
  )
}
