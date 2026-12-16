import type { Locale } from './config';
import en from './locales/en.json';
import de from './locales/de.json';
import es from './locales/es.json';
import pt from './locales/pt.json';
import hi from './locales/hi.json';
import ar from './locales/ar.json';

export type Translations = typeof en;

const DICTIONARIES: Record<Locale, Translations> = {
  en,
  de,
  es,
  pt,
  hi,
  ar
};

export function getTranslations(locale: Locale = 'en'): Translations {
  return DICTIONARIES[locale] || en;
}
