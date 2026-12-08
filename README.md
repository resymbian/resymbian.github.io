# resymbian.github.io

Lightweight Astro website for **Resymbian**, designed to work on classic Nokia / Symbian S60 browsers and provide direct download links to the latest release of every project.

## Refreshing releases

The GitHub Actions workflow (`.github/workflows/deploy.yml`) fetches the latest release assets from all Resymbian repositories, builds the static site with Astro, and deploys to GitHub Pages. You can trigger it manually anytime from **Actions → Deploy to GitHub Pages → Run workflow**.

## Local build

```sh
npm install
npm run fetch
npm run build
```
