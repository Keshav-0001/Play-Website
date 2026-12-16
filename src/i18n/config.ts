import { getRelativeLocaleUrl } from 'astro:i18n';
import { absoluteUrl } from '../config/site';

export const SUPPORTED_LOCALES = ['en', 'de', 'es', 'pt', 'hi', 'ar'] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

export const LOCALIZED_CORE_ROUTES = [
  { path: '/', changefreq: 'daily', priority: '1.0' },
  { path: '/games', changefreq: 'weekly', priority: '0.9' },
  { path: '/lounges', changefreq: 'weekly', priority: '0.9' },
  { path: '/voice-chat', changefreq: 'weekly', priority: '0.9' },
  { path: '/blog', changefreq: 'weekly', priority: '0.85' },
  { path: '/about', changefreq: 'monthly', priority: '0.8' },
  { path: '/faq', changefreq: 'weekly', priority: '0.8' },
  { path: '/safety', changefreq: 'monthly', priority: '0.8' },
  { path: '/guidelines', changefreq: 'monthly', priority: '0.7' },
  { path: '/privacy', changefreq: 'monthly', priority: '0.6' },
  { path: '/terms', changefreq: 'monthly', priority: '0.6' },
  { path: '/disclaimer', changefreq: 'monthly', priority: '0.6' },
  { path: '/cookies', changefreq: 'monthly', priority: '0.6' },
  { path: '/contact', changefreq: 'monthly', priority: '0.6' }
] as const;

export interface LocaleMeta {
  code: Locale;
  nativeName: string;
  englishName: string;
  ogLocale: string;
  dir: 'ltr' | 'rtl';
  suggestionText: string;
  suggestionAction: string;
}

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  en: {
    code: 'en',
    nativeName: 'English',
    englishName: 'English',
    ogLocale: 'en_US',
    dir: 'ltr',
    suggestionText: 'This page is available in English.',
    suggestionAction: 'View in English'
  },
  de: {
    code: 'de',
    nativeName: 'Deutsch',
    englishName: 'German',
    ogLocale: 'de_DE',
    dir: 'ltr',
    suggestionText: 'Diese Seite ist auch auf Deutsch verfügbar.',
    suggestionAction: 'Auf Deutsch ansehen'
  },
  es: {
    code: 'es',
    nativeName: 'Español',
    englishName: 'Spanish',
    ogLocale: 'es_ES',
    dir: 'ltr',
    suggestionText: 'Esta página también está disponible en español.',
    suggestionAction: 'Ver en español'
  },
  pt: {
    code: 'pt',
    nativeName: 'Português',
    englishName: 'Portuguese',
    ogLocale: 'pt_BR',
    dir: 'ltr',
    suggestionText: 'Esta página também está disponível em português.',
    suggestionAction: 'Ver em português'
  },
  hi: {
    code: 'hi',
    nativeName: 'हिन्दी',
    englishName: 'Hindi',
    ogLocale: 'hi_IN',
    dir: 'ltr',
    suggestionText: 'यह पेज हिन्दी में भी उपलब्ध है।',
    suggestionAction: 'हिन्दी में देखें'
  },
  ar: {
    code: 'ar',
    nativeName: 'العربية',
    englishName: 'Arabic',
    ogLocale: 'ar_AE',
    dir: 'rtl',
    suggestionText: 'هذه الصفحة متوفرة أيضاً باللغة العربية.',
    suggestionAction: 'عرض بالعربية'
  }
};

export function isSupportedLocale(val: string | undefined | null): val is Locale {
  return SUPPORTED_LOCALES.includes(val as Locale);
}

export function normalizeRoutePath(path = '/'): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return clean.replace(/\/+$/, '') || '/';
}

/**
 * Generates a localized internal path without trailing slash (matching trailingSlash: 'never').
 */
export function localizedPath(locale: Locale, routePath = '/'): string {
  const clean = normalizeRoutePath(routePath);
  const subPath = clean === '/' ? '' : clean.slice(1);
  const raw = getRelativeLocaleUrl(locale, subPath);
  return raw.replace(/\/+$/, '') || '/';
}

export function localizedAbsoluteUrl(locale: Locale, routePath = '/'): string {
  return absoluteUrl(localizedPath(locale, routePath));
}

export function getHreflangAlternates(routePath: string): Array<{ hreflang: string; href: string }> {
  const alternates = SUPPORTED_LOCALES.map((loc) => ({
    hreflang: loc,
    href: localizedAbsoluteUrl(loc, routePath)
  }));
  alternates.push({
    hreflang: 'x-default',
    href: localizedAbsoluteUrl(DEFAULT_LOCALE, routePath)
  });
  return alternates;
}
