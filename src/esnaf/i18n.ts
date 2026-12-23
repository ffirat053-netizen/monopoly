export type AppLocale = 'tr' | 'en' | 'de' | 'ar' | 'ru';

export interface LocaleMeta {
  code: AppLocale;
  label: string;
  dir: 'ltr' | 'rtl';
}

export const SUPPORTED_LOCALES: LocaleMeta[] = [
  { code: 'tr', label: 'Türkçe', dir: 'ltr' },
  { code: 'en', label: 'English (Hazırlık)', dir: 'ltr' },
  { code: 'de', label: 'Deutsch (Hazırlık)', dir: 'ltr' },
  { code: 'ar', label: 'العربية (Hazırlık)', dir: 'rtl' },
  { code: 'ru', label: 'Русский (Hazırlık)', dir: 'ltr' },
];

const LOCALE_KEY = 'esnaf_locale_v1';

export function getSavedLocale(): AppLocale {
  try {
    const raw = localStorage.getItem(LOCALE_KEY) as AppLocale | null;
    if (raw && SUPPORTED_LOCALES.some((l) => l.code === raw)) return raw;
    return 'tr';
  } catch {
    return 'tr';
  }
}

export function saveLocale(code: AppLocale): void {
  try {
    localStorage.setItem(LOCALE_KEY, code);
  } catch {
    // ignore quota errors
  }
}

export const UI_LABELS: Record<AppLocale, Record<'home' | 'bank' | 'market' | 'map' | 'settings', string>> = {
  tr: { home: 'Ana Sayfa', bank: 'Banka & Finans', market: 'Küresel Pazar', map: 'Dünya Haritası', settings: 'Ayarlar' },
  en: { home: 'Home', bank: 'Bank & Finance', market: 'Global Market', map: 'World Map', settings: 'Settings' },
  de: { home: 'Start', bank: 'Bank & Finanzen', market: 'Weltmarkt', map: 'Weltkarte', settings: 'Einstellungen' },
  ar: { home: 'الرئيسية', bank: 'البنك والمالية', market: 'السوق العالمي', map: 'خريطة العالم', settings: 'الإعدادات' },
  ru: { home: 'Главная', bank: 'Банк и финансы', market: 'Мировой рынок', map: 'Карта мира', settings: 'Настройки' },
};
