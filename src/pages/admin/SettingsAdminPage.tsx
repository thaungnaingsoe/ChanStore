import { useState, type FormEvent } from 'react'
import { useLanguage } from '../../i18n/LanguageContext'
import { useShop } from '../../store/ShopContext'
import type { ShopSettings } from '../../types'

export function SettingsAdminPage() {
  const { settings, saveSettings } = useShop()
  const { t } = useLanguage()
  const [form, setForm] = useState<ShopSettings | null>(null)
  const [message, setMessage] = useState('')
  const current = form ?? settings

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    const error = await saveSettings(current)
    setMessage(error ?? t('settingsSaved'))
  }

  return (
    <form className="panel stack-md" onSubmit={onSubmit}>
      <h1>{t('settings')}</h1>
      <label>
        {t('shopName')}
        <input
          value={current.name}
          onChange={(event) => setForm({ ...current, name: event.target.value })}
        />
      </label>
      <label>
        {t('tagline')}
        <input
          value={current.tagline}
          onChange={(event) => setForm({ ...current, tagline: event.target.value })}
        />
      </label>
      <label>
        {t('viberNumber')}
        <input
          value={current.viberNumber}
          onChange={(event) => setForm({ ...current, viberNumber: event.target.value })}
        />
      </label>
      <label>
        {t('pickupAddress')}
        <input
          value={current.pickupAddress}
          onChange={(event) => setForm({ ...current, pickupAddress: event.target.value })}
        />
      </label>
      <label>
        {t('paymentInstructions')}
        <textarea
          value={current.paymentInstructions}
          onChange={(event) =>
            setForm({ ...current, paymentInstructions: event.target.value })
          }
        />
      </label>
      {message ? <p>{message}</p> : null}
      <button className="button" type="submit">
        {t('saveSettings')}
      </button>
    </form>
  )
}
