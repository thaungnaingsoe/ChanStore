import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { useLanguage } from '../../i18n/LanguageContext'
import { useShop } from '../../store/ShopContext'

export function AdminLoginPage() {
  const { isAdmin, authReady, loginAdmin } = useShop()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  if (!authReady) return <p className="page">{t('checkingLogin')}</p>
  if (isAdmin) return <Navigate to="/admin" replace />

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (!(await loginAdmin(email, password))) {
      setError(t('wrongLogin'))
      return
    }
    navigate('/admin')
  }

  return (
    <form className="page panel stack-md narrow" onSubmit={onSubmit}>
      <h1>{t('adminLogin')}</h1>
      <p className="muted">{t('adminLoginHint')}</p>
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
    </form>
  )
}
