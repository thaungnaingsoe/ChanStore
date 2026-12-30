import { statusLabel } from '../i18n/messages'
import { useLanguage } from '../i18n/LanguageContext'
import type { OrderStatus } from '../types'

export function StatusBadge({ status }: { status: OrderStatus }) {
  const { language } = useLanguage()
  return <span className={`status-pill ${status}`}>{statusLabel(language, status)}</span>
}
