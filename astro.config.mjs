import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';

export default defineConfig({
  // The minifier drops the shrink on character cards (scale + transform), so leave CSS as written.
  vite: { build: { cssMinify: false } },
  // Keep quotes and dashes exactly as typed in the content files.
  markdown: { processor: satteri({ features: { smartPunctuation: false } }) },
});
