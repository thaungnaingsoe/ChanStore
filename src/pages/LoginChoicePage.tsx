import { Link } from 'react-router'
import { useLanguage } from '../i18n/LanguageContext'

export function LoginChoicePage() {
  const { t } = useLanguage()

  return (
    <div className="page panel stack-md narrow">
      <h1>{t('chooseLogin')}</h1>
      <p className="muted">{t('chooseLoginHint')}</p>
      <Link className="button" to="/admin/login">
        {t('adminLogin')}
      </Link>
      <Link className="button button-secondary" to="/worker/login">
        {t('workerLogin')}
      </Link>
    </div>
  )
}
