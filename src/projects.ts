function discipline() {
  const value = new URLSearchParams(location.search).get('discipline')
  return value === 'ai' || value === 'frontend' ? value : 'all'
}

function query(value: string) {
  return value === 'all' ? '' : '?discipline=' + value
}

export function setupProjects() {
  const study = document.querySelector<HTMLElement>('[data-next]')
  if (study) {
    const choices: {filter: string; url: string; name: string}[] = JSON.parse(study.dataset.next!)
    const next = choices.find(item => item.filter === discipline()) ?? choices[0]!
    const suffix = query(next.filter)
    study.querySelector<HTMLAnchorElement>('[data-back]')!.href = '/' + suffix + '#work'
    const link = study.querySelector<HTMLAnchorElement>('[data-forward]')!
    link.href = next.url + suffix
    link.querySelector('span')!.textContent = next.name
    return
  }
  const list = document.querySelector('[data-projects]')
  if (!list) return
  const cards = [...list.querySelectorAll<HTMLElement>('[data-groups]')]
  // A history traversal can restore the focused card while its entrance
  // transform is active. Preserve the departure offset for that entry only.
  list.addEventListener('click', event => {
    if (event.target instanceof Element && event.target.closest('a[href^="/work/"]')) {
      history.replaceState({ ...history.state, projectScroll: scrollY }, '')
    }
  })
  const departure = history.state?.projectScroll
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  if (navigation?.type === 'back_forward' && typeof departure === 'number') {
    window.addEventListener('pageshow', () => {
      requestAnimationFrame(() => {
        if (Math.abs(scrollY - departure) <= 8) scrollTo(0, departure)
      })
    }, { once: true })
  }
  const buttons = document.querySelectorAll<HTMLButtonElement>('[data-filter]')
  const status = document.querySelector('#work [role=status]')!
  let active = 'all'
  function update() {
    const value = discipline()
    if (active === value) return
    active = value
    for (const button of buttons) {
      const selected = button.dataset.filter === value
      button.setAttribute('aria-pressed', String(selected))
      if (selected) status.textContent = 'Showing ' + button.textContent
    }
    const visible = cards.filter(card => card.dataset.groups!.split(' ').includes(value))
    for (const card of visible) {
      for (const link of card.querySelectorAll<HTMLAnchorElement>('a[href^="/work/"]')) {
        link.search = query(value)
      }
    }
    list!.replaceChildren(...visible)
    for (const animation of list!.getAnimations()) {
      animation.cancel()
      animation.play()
    }
  }
  for (const button of buttons) {
    button.addEventListener('click', () => {
      if (button.dataset.filter === active) return
      history.pushState(null, '', '/' + query(button.dataset.filter!) + '#work')
      update()
    })
  }
  window.addEventListener('popstate', update)
  update()
}
