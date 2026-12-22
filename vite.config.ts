import { defineConfig } from 'vite'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// Place only reviewed, role-specific documents at these public paths.
// Rebuild after adding or removing a PDF so server and client agree.
const roles = [
  ['ai-engineering', 'AI Engineering'],
  ['frontend-development', 'Frontend Development'],
]
const resumes = roles.flatMap(([role, label]) => {
  const url = '/resumes/chetanaditya-neelam-' + role + '.pdf'
  const file = resolve('public' + url)
  if (!existsSync(file)) return []
  const pdf = readFileSync(file)
  if (pdf.toString('ascii', 0, 5) !== '%PDF-' || !pdf.subarray(-1024).includes('%%EOF')) {
    throw new Error('Invalid résumé PDF at ' + url)
  }
  return [{ label, url }]
})

export default defineConfig(({ isSsrBuild, isPreview, command }) => ({
  appType: command === 'serve' && !isPreview ? 'spa' : 'mpa',
  build: isSsrBuild ? { ssrEmitAssets: true, cssCodeSplit: false, copyPublicDir: false }
    : { modulePreload: false },
  plugins: [{
    name: 'static-404',
    configurePreviewServer(server) {
      const root = resolve(server.config.build.outDir)
      const missing = readFileSync(resolve(root, '404.html'))
      return () => server.middlewares.use((req, res, next) => {
        const url = new URL('http://localhost' + (req.url || '/'))
        const path = url.pathname
        if (/^\/work\/[a-z0-9-]+$/.test(path) && existsSync(resolve(root, '.' + path, 'index.html'))) {
          res.writeHead(308, { Location: path + '/' + url.search }).end()
          return
        }
        if (path.endsWith('.html') && existsSync(resolve(root, '.' + path))) return next()
        res.statusCode = 404
        res.setHeader('Content-Type', 'text/html; charset=utf-8')
        res.end(missing)
      })
    },
  }],
  define: { __RESUMES__: JSON.stringify(resumes) },
}))
