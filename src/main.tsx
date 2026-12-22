import { setupProjects } from './projects'

async function start() {
  if (import.meta.env.DEV) {
    const { App, projects } = await import('./App')
    const { createRoot } = await import('react-dom/client')
    const { flushSync } = await import('react-dom')
    const project = projects.find(p => location.pathname.replace(/\/$/, '') === '/work/' + p.slug)
    if (project) document.title = project.name + ' | Chetanaditya Neelam'
    const root = createRoot(document.getElementById('root')!)
    flushSync(() => root.render(<App path={location.pathname} />))
    import.meta.hot?.accept(() => location.reload())
  }

  const menu = document.querySelector('dialog')!
  document.querySelector('[aria-haspopup="dialog"]')!.addEventListener('click', () => menu.showModal())
  menu.addEventListener('click', event => {
    if (event.target instanceof Element && event.target.closest('a')) menu.close()
  })
  setupProjects()
  if (!document.getElementById('work')) return
  trackSection()
  setupCopy()
  const canvas = document.querySelector('canvas')!
  const motion = matchMedia('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)')
  async function enable() {
    if (!motion.matches) return
    motion.removeEventListener('change', enable)
    const { attachRibbon } = await import('./components/ribbon/Ribbon')
    const release = attachRibbon(canvas)
    window.addEventListener('pagehide', event => {
      if (!event.persisted) release?.()
    })
  }
  motion.addEventListener('change', enable)
  void enable()
}

function trackSection() {
  const targets = [...document.querySelectorAll('main section[id]')]
  const links = document.querySelectorAll<HTMLAnchorElement>('header a[href^="#"]')
  let previous = ''
  function update() {
    const end = innerHeight + scrollY >= document.documentElement.scrollHeight - 2
    let id = ''
    for (const target of targets) {
      if (target.getBoundingClientRect().top > 110) break
      id = target.id
    }
    if (end) id = 'contact'
    if (previous === id) return
    previous = id
    links.forEach(link => {
      if (id && link.hash === '#' + id) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    })
  }
  // Native fragment/history scrolling fires scroll. For the initial state and
  // later font or content changes, read only once layout has completed.
  const layout = new ResizeObserver(update)
  layout.observe(document.body)
  window.addEventListener('scroll', update, { passive: true })
  window.addEventListener('pagehide', event => {
    if (!event.persisted) {
      layout.disconnect()
      window.removeEventListener('scroll', update)
    }
  })
}

function setupCopy() {
  const button = document.querySelector<HTMLButtonElement>('[data-copy-email]')!
  const status = document.getElementById('copy-feedback')!
  const email = document.querySelector<HTMLAnchorElement>('a[href^="mailto:"]')!.textContent!
  let timer: number | undefined
  function success(value: boolean) {
    button.querySelector<SVGPathElement>('svg > path')!.style.display = value ? 'inline' : 'none'
    button.querySelector('g')!.style.display = value ? 'none' : 'inline'
  }
  button.addEventListener('click', async () => {
    if (button.ariaDisabled === 'true') return
    clearTimeout(timer)
    success(false)
    button.ariaDisabled = 'true'
    status.textContent = 'Copying…'
    try {
      await navigator.clipboard.writeText(email)
      status.textContent = 'Email copied'
      success(true)
      timer = window.setTimeout(() => {
        success(false)
        status.textContent = ''
      }, 3000)
    } catch {
      status.textContent = 'Couldn’t copy. Select the email address to copy it manually.'
    } finally {
      button.ariaDisabled = 'false'
    }
  })
}

void start()
