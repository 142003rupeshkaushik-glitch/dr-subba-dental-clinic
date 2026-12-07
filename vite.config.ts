import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { clinicImages } from './clinicImagesPlugin'

const TREATMENT_SLUGS = [
  'root-canal-treatment',
  'dental-implants',
  'crowns-and-bridges',
  'dental-fillings',
  'dental-laminates',
  'inlays-and-onlays',
  'general-dental-consultation',
]

/** Injects SITE_URL into index.html and emits sitemap.xml + robots.txt at build. */
function seoFiles(siteUrl: string): Plugin {
  const routes = ['/', '/about', '/contact', '/privacy-policy', ...TREATMENT_SLUGS.map((s) => `/treatments/${s}`)]
  const today = new Date().toISOString().slice(0, 10)
  return {
    name: 'seo-files',
    transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', siteUrl),
    generateBundle() {
      const urls = routes
        .map((r) => {
          const pr = r === '/' ? '1.0' : r.startsWith('/treatments') ? '0.8' : r === '/privacy-policy' ? '0.3' : '0.7'
          return `  <url><loc>${siteUrl}${r}</loc><lastmod>${today}</lastmod><priority>${pr}</priority></url>`
        })
        .join('\n')
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      })
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n` })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const siteUrl = (env.VITE_SITE_URL || 'https://www.drsubbasdentalclinic.com').replace(/\/$/, '')
  return {
    plugins: [react(), tailwindcss(), clinicImages(), seoFiles(siteUrl)],
    build: {
      rollupOptions: {
        output: {
          manualChunks(id: string) {
            if (/node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\//.test(id)) return 'react'
            if (/node_modules\/(framer-motion|motion-dom|motion-utils)\//.test(id)) return 'motion'
          },
        },
      },
    },
  }
})
