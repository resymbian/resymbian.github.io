import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://resymbian.github.io',
  output: 'static',
  build: {
    format: 'directory'
  }
});
