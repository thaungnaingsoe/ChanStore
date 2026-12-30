import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Language } from '../types'
import { messages, type MessageKey } from './messages'

const LANG_KEY = 'das-lang'

type LanguageContextValue = {
  language: Language
  setLanguage: (language: Language) => void
  t: (key: MessageKey) => string
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

function readLanguage(): Language {
  const saved = localStorage.getItem(LANG_KEY)
  return saved === 'my' ? 'my' : 'en'
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(readLanguage)

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      setLanguage(next) {
        setLanguageState(next)
        localStorage.setItem(LANG_KEY, next)
        document.documentElement.lang = next === 'my' ? 'my' : 'en'
      },
      t(key) {
        return messages[language][key]
      },
    }),
    [language],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) throw new Error('useLanguage must be used inside LanguageProvider')
  return context
}
