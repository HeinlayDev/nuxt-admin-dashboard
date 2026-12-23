// Small translation helper: English and Japanese, no extra library.
// The chosen language lives in one shared ref and is saved in localStorage.
// On the server the language is always English; the saved choice is applied in the browser
// after the page has loaded (see plugins/locale.client.ts), so server and browser HTML match.
import { ref } from 'vue'
import { type MessageKey, categoryNamesJa, en, ja } from '~/i18n/messages'
import { formatDate } from '~/utils/orders'
import { formatCategory } from '~/utils/products'

export type Locale = 'en' | 'ja'
export const LOCALES: { value: Locale, label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'ja', label: '日本語' },
]

const STORAGE_KEY = 'admin-locale'
const dictionaries: Record<Locale, Record<MessageKey, string>> = { en, ja }

const locale = ref<Locale>('en')

// translate('ja', 'top.onlyLeft', { title: 'Desk', count: 3 }) -> 'Desk: 残り 3 個'
export function translate(lang: Locale, key: MessageKey, params: Record<string, string | number> = {}): string {
  const text = dictionaries[lang][key] ?? en[key] ?? key
  return text.replace(/\{(\w+)\}/g, (match, name: string) => (name in params ? String(params[name]) : match))
}

export function intlLocale(lang: Locale): string {
  return lang === 'ja' ? 'ja-JP' : 'en-US'
}

export function useI18n() {
  function setLocale(value: Locale) {
    locale.value = value
    if (typeof document !== 'undefined') document.documentElement.lang = value
    try {
      localStorage.setItem(STORAGE_KEY, value)
    } catch {
      // Storage blocked: the choice lasts until the page reloads.
    }
  }

  function loadSavedLocale() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved === 'en' || saved === 'ja') setLocale(saved)
    } catch {
      // Keep English.
    }
  }

  return {
    locale,
    setLocale,
    loadSavedLocale,
    toggleLocale: () => setLocale(locale.value === 'en' ? 'ja' : 'en'),
    t: (key: MessageKey, params?: Record<string, string | number>) => translate(locale.value, key, params),
    date: (isoDate: string) => formatDate(isoDate, intlLocale(locale.value)),
    categoryName: (slug: string) => (locale.value === 'ja' ? categoryNamesJa[slug] ?? formatCategory(slug) : formatCategory(slug)),
  }
}
