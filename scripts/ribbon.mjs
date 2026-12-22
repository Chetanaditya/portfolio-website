import { readFile, writeFile } from 'node:fs/promises'
import { project, trace } from '../src/components/ribbon/geometry.ts'

// Generate the static artwork from the same surface as the interactive one.
const css = await readFile('src/styles/tokens.css', 'utf8')
const color = name => css.match(new RegExp('--' + name + ': (#[a-f0-9]+)'))[1]
const paths = project(0, 0).map(span => {
  function line(t, reverse = false) {
    let path = ''
    // Integer tenths preserve the original precision. Relative segments repeat
    // across adjacent contours, so the compressed fallback is much smaller.
    let previousX = 0, previousY = 0
    trace(span, t, reverse, (x, y, first) => {
      const px = Math.round(Number(x.toFixed(1)) * 10)
      const py = Math.round(Number(y.toFixed(1)) * 10)
      if (first) path += (reverse ? 'L' : 'M') + px + ',' + py + 'l'
      else path += (px - previousX) + ',' + (py - previousY) + ' '
      previousX = px
      previousY = py
    })
    return path
  }
  const stripes = Array.from({ length: 33 }, (_, i) => line(i / 16 - 1)).join('')
  return `<path fill="${color('paper')}" d="${line(-1)}${line(1,true)}Z"/><path fill="none" stroke="${color('blue')}" stroke-width="16.5" d="${stripes}"/>`
})
await writeFile('public/ribbon.svg', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 6000 6000">' + paths.join('') + '</svg>')
