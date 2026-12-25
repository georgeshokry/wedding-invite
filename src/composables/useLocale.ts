import { ref } from 'vue'
import type { Locale } from '../config/wedding'
import { t, type CopyKey } from '../i18n'

function readStoredLocale(): Locale {
  try {
    return localStorage.getItem('wedding-locale') === 'ar' ? 'ar' : 'en'
  } catch {
    return 'en'
  }
}

function applyLocale(next: Locale) {
  document.documentElement.lang = next
  document.documentElement.dir = next === 'ar' ? 'rtl' : 'ltr'
}

const locale = ref<Locale>(typeof localStorage === 'undefined' ? 'en' : readStoredLocale())

export function useLocale() {
  function setLocale(next: Locale) {
    locale.value = next
    try {
      localStorage.setItem('wedding-locale', next)
    } catch {
      // Private browsing can block storage; the in-memory locale still updates.
    }
    applyLocale(next)
  }

  function tx(key: CopyKey) {
    return t(locale.value, key)
  }

  if (typeof document !== 'undefined') applyLocale(locale.value)

  return { locale, setLocale, tx }
}
