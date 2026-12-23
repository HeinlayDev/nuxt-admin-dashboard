import { afterEach, describe, expect, it } from 'vitest'
import { intlLocale, translate, useI18n } from '~/composables/useI18n'
import { categoryNamesJa, en, ja } from '~/i18n/messages'
import { formatDate, revenueByMonth } from '~/utils/orders'
import { orders } from '../store-fixtures'

afterEach(() => {
  useI18n().setLocale('en')
  localStorage.clear()
})

describe('messages', () => {
  it('has a Japanese text for every English key, and no extra keys', () => {
    expect(Object.keys(ja).sort()).toEqual(Object.keys(en).sort())
  })

  it('has no empty texts', () => {
    for (const text of [...Object.values(en), ...Object.values(ja)]) expect(text.trim()).not.toBe('')
  })

  it('uses the same {placeholders} in both languages', () => {
    const names = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort()
    for (const key of Object.keys(en) as (keyof typeof en)[]) {
      expect(names(ja[key]), key).toEqual(names(en[key]))
    }
  })
})

describe('translate', () => {
  it('fills in {placeholders}', () => {
    expect(translate('en', 'top.onlyLeft', { title: 'Desk', count: 3 })).toBe('Desk: only 3 left')
    expect(translate('ja', 'top.onlyLeft', { title: 'Desk', count: 3 })).toBe('Desk: 残り 3 個')
  })

  it('leaves a placeholder as it is when no value is given', () => {
    expect(translate('en', 'common.pageOf', { page: 2 })).toBe('Page 2 of {total}')
  })
})

describe('useI18n', () => {
  it('switches language and saves the choice', () => {
    const { t, locale, setLocale, toggleLocale } = useI18n()
    expect(t('nav.orders')).toBe('Orders')
    setLocale('ja')
    expect(t('nav.orders')).toBe('注文')
    expect(localStorage.getItem('admin-locale')).toBe('ja')
    expect(document.documentElement.lang).toBe('ja')
    toggleLocale()
    expect(locale.value).toBe('en')
  })

  it('loads a saved language and ignores unknown values', () => {
    const i18n = useI18n()
    localStorage.setItem('admin-locale', 'ja')
    i18n.loadSavedLocale()
    expect(i18n.locale.value).toBe('ja')
    localStorage.setItem('admin-locale', 'fr')
    i18n.loadSavedLocale()
    expect(i18n.locale.value).toBe('ja')
  })

  it('translates category names and falls back to English for unknown ones', () => {
    const { categoryName, setLocale } = useI18n()
    expect(categoryName('home-decoration')).toBe('Home Decoration')
    setLocale('ja')
    expect(categoryName('home-decoration')).toBe(categoryNamesJa['home-decoration'])
    expect(categoryName('pet-supplies')).toBe('Pet Supplies')
  })

  it('formats dates for the chosen language', () => {
    const { date, setLocale } = useI18n()
    expect(date('2026-12-05')).toBe('Dec 5, 2026')
    setLocale('ja')
    expect(date('2026-12-05')).toBe('2026年12月5日')
  })
})

describe('locale-aware formatting', () => {
  it('maps languages to Intl locales', () => {
    expect(intlLocale('en')).toBe('en-US')
    expect(intlLocale('ja')).toBe('ja-JP')
  })

  it('formats dates and month labels in Japanese', () => {
    expect(formatDate('2026-07-01', 'ja-JP')).toBe('2026年7月1日')
    expect(revenueByMonth(orders, 'ja-JP').map(m => m.label)).toEqual(['7月', '8月'])
  })
})
