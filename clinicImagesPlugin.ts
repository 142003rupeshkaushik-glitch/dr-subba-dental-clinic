import fs from 'node:fs'
import path from 'node:path'
import type { Plugin } from 'vite'

const VIRTUAL_ID = 'virtual:clinic-images'
const RESOLVED_ID = '\0' + VIRTUAL_ID
const EXT = /\.(jpe?g|png|webp|avif)$/i

/**
 * Exposes the list of real clinic photos present in public/images/clinic/
 * as `virtual:clinic-images`. Dropping a correctly named photo into that folder
 * makes the site use it instead of the temporary image — no code change needed.
 * Also preloads the hero image for a fast LCP.
 */
export function clinicImages(): Plugin {
  let root = process.cwd()
  const dir = () => path.join(root, 'public/images/clinic')
  const scan = () =>
    fs.existsSync(dir())
      ? fs.readdirSync(dir()).filter((f) => EXT.test(f) && fs.statSync(path.join(dir(), f)).size > 0)
      : []

  return {
    name: 'clinic-images',
    configResolved(c) {
      root = c.root
    },
    resolveId: (id) => (id === VIRTUAL_ID ? RESOLVED_ID : undefined),
    load(id) {
      if (id !== RESOLVED_ID) return
      return `export const availableClinicImages = ${JSON.stringify(scan())}`
    },
    transformIndexHtml(html) {
      const files = scan()
      const real = files.find((f) => f.replace(EXT, '') === 'hero-clinic')
      const tag = real
        ? `<link rel="preload" as="image" href="/images/clinic/${real}" fetchpriority="high" />`
        : `<link rel="preload" as="image" href="/images/stock/hero-temporary.webp" imagesrcset="/images/stock/hero-temporary-sm.webp 640w, /images/stock/hero-temporary.webp 1024w" imagesizes="(min-width: 1024px) 46vw, 92vw" fetchpriority="high" />`
      return html.replace('</head>', `    ${tag}\n  </head>`)
    },
    configureServer(server) {
      const onChange = (file: string) => {
        if (!file.startsWith(dir())) return
        const mod = server.moduleGraph.getModuleById(RESOLVED_ID)
        if (mod) server.moduleGraph.invalidateModule(mod)
        server.ws.send({ type: 'full-reload' })
      }
      server.watcher.add(dir())
      server.watcher.on('add', onChange)
      server.watcher.on('unlink', onChange)
    },
  }
}
