import { readFile, writeFile, copyFile, mkdir, readdir, cp } from 'node:fs/promises'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { App, projects, profile } from '../.ssr/App.js'

// The CSS modules belong to the static components, not the browser entry.
const css = (await readdir('.ssr/assets')).filter(name => name.endsWith('.css'))
if (css.length !== 1) throw new Error('Expected one component stylesheet')
await cp('.ssr/assets', 'dist/assets', { recursive: true })
const html = (await readFile('dist/index.html', 'utf8'))
  .replace('</head>', '<link rel="stylesheet" href="/assets/' + css[0] + '"></head>')
const slot = '<div id="root"></div>'
if (!html.includes(slot)) throw new Error('Missing homepage mount point')

const origin = 'https://portfolio-websiite.vercel.app'
const person = {
  '@type': 'Person', name: profile.name, url: origin + '/', sameAs: [profile.github],
  homeLocation: { '@type': 'Place', name: profile.location },
  knowsAbout: ['AI Engineering', 'Frontend Development'],
}
const escape = text => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
function metadata(path, project) {
  const url = origin + path
  const title = project ? project.name + ' | ' + profile.name : html.match(/<title>(.*?)<\/title>/)[1].replaceAll('&amp;', '&')
  const description = project?.summary ?? html.match(/name="description" content="([^"]+)"/)[1]
  const schema = project
    ? { '@type': 'CreativeWork', name: project.name, url, description, author: person }
    : { '@type': 'ProfilePage', url, name: title, mainEntity: person,
        isPartOf: { '@type': 'WebSite', name: profile.name, url } }
  const image = origin + '/social.png'
  const alt = profile.name + ' — AI Engineer & Frontend Developer, with a cobalt contour ribbon'
  const tags = {
    'og:title': title, 'og:description': description, 'og:url': url,
    'og:type': project ? 'article' : 'profile', 'og:site_name': profile.name,
    'og:image': image, 'og:image:width': '1200', 'og:image:height': '630', 'og:image:alt': alt,
    'twitter:card': 'summary_large_image', 'twitter:title': title,
    'twitter:description': description, 'twitter:image': image, 'twitter:image:alt': alt,
  }
  const meta = Object.entries(tags).map(([key, value]) =>
    '<meta ' + (key.startsWith('og:') ? 'property' : 'name') + '="' + key + '" content="' + escape(value) + '">')
  return [
    '<title>' + escape(title) + '</title>',
    '<meta name="description" content="' + escape(description) + '">',
    '<link rel="canonical" href="' + url + '">', ...meta,
    '<script type="application/ld+json">' + JSON.stringify({'@context':'https://schema.org', ...schema}).replaceAll('<', '\\u003c') + '</script>',
  ].join('\n    ')
}
function render(path, head) {
  return html.replace(/<title>.*?<\/title>\s*<meta name="description"[^>]*>/, () => head)
    .replace(slot, () => '<div id="root">' + renderToStaticMarkup(createElement(App, { path })) + '</div>')
}
const paths = new Set(['/'])
await writeFile('dist/index.html', render('/', metadata('/')))
for (const project of projects) {
  const path = '/work/' + project.slug + '/'
  if (!/^[a-z0-9-]+$/.test(project.slug) || paths.has(path)) throw new Error('Invalid project slug')
  paths.add(path)
  await mkdir('dist' + path, { recursive: true })
  await writeFile('dist' + path + 'index.html', render(path, metadata(path, project)))
}
await writeFile('dist/404.html', render('/404', '<title>Page not found | ' + profile.name + '</title><meta name="robots" content="noindex">'))
await writeFile('dist/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n')
const entries = [...paths].map(path => '  <url><loc>' + origin + path + '</loc></url>')
await writeFile('dist/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + entries.join('\n') + '\n</urlset>\n')
for (const family of ['-variable/manrope', '-variable/geist-mono', '/instrument-serif']) {
  await copyFile('node_modules/@fontsource' + family + '/LICENSE',
    'dist/' + family.split('/').pop() + '-LICENSE.txt')
}
