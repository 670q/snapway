import { ar } from './ar';
import { en } from './en';

export const translations = {
  ar,
  en
};

export type Language = keyof typeof translations;
export type TranslationKeys = typeof ar;

export const defaultLanguage: Language = 'ar';

// Helper function to get nested translation
export const getNestedTranslation = (obj: any, path: string): string => {
  return path.split('.').reduce((current, key) => current?.[key], obj) || path;
};

// Get browser language preference
export const getBrowserLanguage = (): Language => {
  const browserLang = navigator.language.toLowerCase();
  if (browserLang.startsWith('ar')) return 'ar';
  return 'en';
};

// Get saved language from localStorage
export const getSavedLanguage = (): Language => {
  const saved = localStorage.getItem('language') as Language;
  return saved && Object.keys(translations).includes(saved) ? saved : getBrowserLanguage();
};

// Save language to localStorage
export const saveLanguage = (language: Language): void => {
  localStorage.setItem('language', language);
};

export { ar, en };