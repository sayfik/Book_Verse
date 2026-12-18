import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { translations } from '../data/translations';
import type { Locale } from '../types/book';

const LOCALE_STORAGE_KEY = 'bookverse_locale_v1';

export function getInitialLocale(): Locale {
  try {
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (saved === 'en' || saved === 'ru' || saved === 'uz') {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'en';
}

if (!i18n.isInitialized) {
  void i18n.use(initReactI18next).init({
    resources: {
      en: { translation: translations.en },
      ru: { translation: translations.ru },
      uz: { translation: translations.uz },
    },
    lng: getInitialLocale(),
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
  });
}

export { i18n, LOCALE_STORAGE_KEY };
