import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { useLanguage } from '../../i18n/LanguageContext'
import { useShop } from '../../store/ShopContext'
import type { StaffRole } from '../../types'

export function AdminLoginPage() {
  return <RoleLoginPage expectedRole="admin" />
}

export function WorkerLoginPage() {
  return <RoleLoginPage expectedRole="worker" />
}

function RoleLoginPage({ expectedRole }: { expectedRole: StaffRole }) {
  const {
    isAdmin,
    isWorker,
    authReady,
    loginAdmin,
    logoutAdmin,
    claimAdminRole,
    canClaimAdmin,
    staffUid,
    staffEmail,
    role,
  } = useShop()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [claiming, setClaiming] = useState(false)
  const isAdminLogin = expectedRole === 'admin'

  if (!authReady) return <p className="page">{t('checkingLogin')}</p>
  if (isAdmin) return <Navigate to="/admin" replace />
  if (isWorker && !isAdminLogin) return <Navigate to="/worker" replace />

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (!(await loginAdmin(email, password))) {
      setError(t('wrongLogin'))
      return
    }
    setError('')
  }

  async function onClaimAdmin() {
    setClaiming(true)
    const claimError = await claimAdminRole()
    setClaiming(false)
    if (claimError) {
      setError(claimError)
      return
    }
    navigate('/admin')
  }

  if (staffUid && role === 'worker' && isAdminLogin) {
    return (
      <div className="page panel stack-md narrow">
        <h1>{t('adminLogin')}</h1>
        <p className="form-error">{t('workerCannotOpenAdmin')}</p>
        <Link className="button" to="/worker">
          {t('goToWorkerResults')}
        </Link>
        <button className="button button-secondary" type="button" onClick={() => void logoutAdmin()}>
          {t('logOut')}
        </button>
      </div>
    )
  }

  if (staffUid && !role) {
    return (
      <div className="page panel stack-md narrow">
        <h1>{isAdminLogin ? t('adminLogin') : t('workerLogin')}</h1>
        <p>{t('noRoleYet')}</p>
        <p className="muted">
          {t('signedInAs')}: {staffEmail || staffUid}
        </p>
        <p className="muted">
          {t('yourUid')}: <strong>{staffUid}</strong>
        </p>
        {isAdminLogin && canClaimAdmin ? (
          <>
            <p>{t('claimAdminHint')}</p>
            <button
              className="button"
              type="button"
              disabled={claiming}
              onClick={() => void onClaimAdmin()}
            >
              {t('claimAdmin')}
            </button>
          </>
        ) : (
          <p>{isAdminLogin ? t('publishRulesThenClaim') : t('askOwnerForRole')}</p>
        )}
        {error ? <p className="form-error">{error}</p> : null}
        <button className="button button-secondary" type="button" onClick={() => void logoutAdmin()}>
          {t('logOut')}
        </button>
      </div>
    )
  }

  return (
    <form className="page panel stack-md narrow" onSubmit={onSubmit}>
      <h1>{isAdminLogin ? t('adminLogin') : t('workerLogin')}</h1>
      <p className="muted">
        {isAdminLogin ? t('adminLoginHint') : t('workerLoginHint')}
      </p>
      <label>
        {t('email')}
        <input value={email} onChange={(event) => setEmail(event.target.value)} />
      </label>
      <label>
        {t('password')}
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </label>
      {error ? <p className="form-error">{error}</p> : null}
      <button className="button" type="submit">
        {t('signIn')}
      </button>
      <p className="muted">
        {isAdminLogin ? (
          <Link to="/worker/login">{t('workerLogin')}</Link>
        ) : (
          <Link to="/admin/login">{t('adminLogin')}</Link>
        )}
      </p>
    </form>
  )
}
