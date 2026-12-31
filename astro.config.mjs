import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';

export default defineConfig({
  // Keep quotes and dashes exactly as typed in the content files.
  markdown: { processor: satteri({ features: { smartPunctuation: false } }) },
});
