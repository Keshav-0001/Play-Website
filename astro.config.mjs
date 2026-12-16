// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: process.env.PUBLIC_SITE_URL || 'https://chatnplay.chat',
  trailingSlash: 'never',
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'de', 'es', 'pt', 'hi', 'ar'],
    routing: {
      prefixDefaultLocale: false
    }
  },
  integrations: [react()],

  vite: {
    plugins: [tailwindcss()]
  }
});