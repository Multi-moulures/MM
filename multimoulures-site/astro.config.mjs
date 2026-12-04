import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://multimoulures.com',
  trailingSlash: 'always',
  i18n: { defaultLocale: 'fr', locales: ['fr', 'en'], routing: { prefixDefaultLocale: false } },
  integrations: [sitemap({
    filter: (page) => !/\/(merci|en\/thank-you|404)\//.test(page),
    i18n: { defaultLocale: 'fr', locales: { fr: 'fr-CA', en: 'en-CA' } },
  })],
});
