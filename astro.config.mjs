import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://itznan.tech',
  output: 'static',
  integrations: [
    sitemap({
      customPages: ['https://itznan.tech/llms.txt'],
    }),
  ],
});
