import { useState, type FormEvent } from 'react'
import { useLanguage } from '../../i18n/LanguageContext'
import { useShop } from '../../store/ShopContext'
import type { StaffRole } from '../../types'

export function StaffAdminPage() {
  const { staff, saveStaffMember } = useShop()
  const { t } = useLanguage()
  const [uid, setUid] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<StaffRole>('worker')
  const [message, setMessage] = useState('')

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    const error = await saveStaffMember(uid, email, role)
    setMessage(error ?? t('staffSaved'))
    if (!error) {
      setUid('')
      setEmail('')
      setRole('worker')
    }
  }

  return (
    <div className="stack-lg">
      <h1>{t('staff')}</h1>
      <p className="muted">{t('staffHint')}</p>
      <form className="panel stack-md" onSubmit={onSubmit}>
        <label>
          {t('staffUid')}
          <input value={uid} onChange={(event) => setUid(event.target.value)} />
        </label>
        <label>
          {t('email')}
          <input value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        <label>
          {t('staffRole')}
          <select
            value={role}
            onChange={(event) => setRole(event.target.value as StaffRole)}
          >
            <option value="worker">{t('workerRole')}</option>
            <option value="admin">{t('adminRole')}</option>
          </select>
        </label>
        {message ? <p>{message}</p> : null}
        <button className="button" type="submit">
          {t('saveStaff')}
        </button>
      </form>
      <div className="panel">
        {staff.length === 0 ? <p>{t('noStaff')}</p> : null}
        {staff.map((member) => (
          <div className="row" key={member.id}>
            <div>
              <strong>{member.email || member.id}</strong>
              <p className="muted">{member.id}</p>
            </div>
            <span>{member.role === 'admin' ? t('adminRole') : t('workerRole')}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
