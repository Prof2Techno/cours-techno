import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { tools } from './config/tools.js'

const documents = tools.filter(tool => tool.standalone).map(tool => ({
  route: tool.src,
  file: tool.src + 'index.html',
}))
const readText = path => readFileSync(path, 'utf8')

// Les iframes isolées ne transmettent pas les cookies du portail à leurs sous-ressources.
// Livrer thème, police et images dans la page garde le lecteur utilisable sur un site privé.
export function renderToolDocument(publicDir, entry) {
  const directory = dirname(join(publicDir, entry))
  const themePath = join(publicDir, 'outils', 'atelier-theme.css')
  const theme = readText(themePath).replace(/@import\s+url\(["']([^"']+)["']\);/g,
    (_, file) => readText(resolve(dirname(themePath), file)))
  const themeScript = readText(join(publicDir, 'outils', 'atelier-theme.js'))
  return readText(join(publicDir, entry))
    .replace(/<script src="\.\.\/atelier-theme\.js"><\/script>/, () => '<script>\n' + themeScript + '\n</script>')
    .replace(/<link rel="stylesheet" href="\.\.\/atelier-theme\.css"\s*\/?>/, () => '<style>\n' + theme + '\n</style>')
    .replace(/(<img\b[^>]*?\bsrc=")(\.\/[^"]+\.webp)"/gi, (_, prefix, file) =>
      prefix + 'data:image/webp;base64,' + readFileSync(resolve(directory, file)).toString('base64') + '"')
}

export function standaloneTools() {
  let publicDir
  let base
  return {
    name: 'standalone-tools',
    configResolved(config) {
      publicDir = config.publicDir
      base = new URL(config.base, 'http://localhost').pathname
    },
    configureServer(server) {
      // Vite renverrait l’accueil React pour une URL de dossier sous public/.
      server.middlewares.use((request, response, next) => {
        if (request.method !== 'GET' && request.method !== 'HEAD') return next()
        const pathname = new URL(request.url, 'http://localhost').pathname
        const entry = documents.find(({ route, file }) => pathname === base + route || pathname === base + file)
        if (!entry) return next()
        try {
          const html = renderToolDocument(publicDir, entry.file)
          response.setHeader('Content-Type', 'text/html; charset=utf-8')
          response.setHeader('Cache-Control', 'no-cache')
          response.end(request.method === 'HEAD' ? undefined : html)
        } catch (error) {
          next(error)
        }
      })
    },
    generateBundle() {
      for (const { file } of documents) {
        this.emitFile({ type: 'asset', fileName: file, source: renderToolDocument(publicDir, file) })
      }
    },
  }
}
