import { createContext, useContext, useMemo, useState, ReactNode } from 'react'

type Lang = 'nl' | 'en'

type Dict = Record<string, Record<Lang, string>>

const DICT: Dict = {
  startDate: { nl: 'Startdatum', en: 'Start date' },
  selectWorkdays: { nl: 'Selecteer werkdagen', en: 'Select workdays' },
  clearSelection: { nl: 'Leeg selectie', en: 'Clear selection' },
  clearEvents: { nl: 'Wis events (selectie)', en: 'Clear events (selection)' },
  exportPdf: { nl: 'Exporteer PDF', en: 'Export PDF' },
  quickFill: { nl: 'Snel invullen', en: 'Quick fill' },
  title: { nl: 'Titel', en: 'Title' },
  description: { nl: 'Beschrijving', en: 'Description' },
  applyToSelection: { nl: 'Toepassen op selectie', en: 'Apply to selection' },
  add: { nl: 'Toevoegen', en: 'Add' },
  close: { nl: 'Sluiten', en: 'Close' },
  save: { nl: 'Opslaan', en: 'Save' },
  plannerHeading: { nl: 'Trainingsprogramma (2 maanden)', en: 'Training program (2 months)' },
  weekdayShort_Ma: { nl: 'Ma', en: 'Mo' },
  weekdayShort_Di: { nl: 'Di', en: 'Tu' },
  weekdayShort_Wo: { nl: 'Wo', en: 'We' },
  weekdayShort_Do: { nl: 'Do', en: 'Th' },
  weekdayShort_Vr: { nl: 'Vr', en: 'Fr' },
  weekdayShort_Za: { nl: 'Za', en: 'Sa' },
  weekdayShort_Zo: { nl: 'Zo', en: 'Su' },
  createdBy: { nl: 'Gemaakt door Koen Markgraaff (en een klein beetje AI)', en: 'Created by Koen Markgraaff (and a tiny bit of AI)' },
  login: { nl: 'Inloggen', en: 'Login' },
  logout: { nl: 'Uitloggen', en: 'Logout' },
  user: { nl: 'Gebruiker', en: 'User' },
  selectUser: { nl: 'Selecteer gebruiker', en: 'Select user' },
  password: { nl: 'Wachtwoord', en: 'Password' },
  loginButton: { nl: 'Inloggen', en: 'Login' },
  loggingIn: { nl: 'Inloggen...', en: 'Logging in...' },
}

const I18nContext = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: (k: keyof typeof DICT) => string } | null>(null)

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>('nl')
  const value = useMemo(() => ({
    lang,
    setLang,
    t: (k: keyof typeof DICT) => DICT[k][lang],
  }), [lang])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used within I18nProvider')
  return ctx
}



