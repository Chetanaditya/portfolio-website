import { project, size, trace } from './geometry'

export function attachRibbon(canvas: HTMLCanvasElement) {
  const hero = canvas.closest('section')!
  const motion = matchMedia('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)')
  if (!window.IntersectionObserver || !window.ResizeObserver) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const style = getComputedStyle(canvas)
  const paper = style.getPropertyValue('--paper')
  const blue = style.getPropertyValue('--blue')
  const projected: ReturnType<typeof project> = []
  let visible = false, frame = 0, last = 0
  let yaw = 0, pitch = 0, targetYaw = 0, targetPitch = 0
  const move = (x: number, y: number, start: boolean) =>
    start ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
  const join = (x: number, y: number) => ctx.lineTo(x, y)

  function draw() {
    if (!ctx) return
    const scale = canvas.width / size
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    ctx.clearRect(0, 0, size, size)
    ctx.strokeStyle = blue
    ctx.fillStyle = paper
    ctx.lineWidth = 1.65
    for (const span of project(yaw, pitch, projected)) {
      ctx.beginPath()
      trace(span, -1, false, move)
      trace(span, 1, true, join)
      ctx.fill()
      ctx.beginPath()
      for (let i = -16; i <= 16; i++) trace(span, i / 16, false, move)
      ctx.stroke()
    }
  }

  function tick(now: number) {
    frame = 0
    if (!visible || document.hidden || !motion.matches) return
    const progress = 1 - Math.exp(-Math.min(now - last, 40) / 140)
    last = now
    yaw += (targetYaw - yaw) * progress
    pitch += (targetPitch - pitch) * progress
    draw()
    if (Math.abs(targetYaw - yaw) + Math.abs(targetPitch - pitch) > .0004)
      frame = requestAnimationFrame(tick)
  }

  function request() {
    if (visible && motion.matches && !document.hidden && !frame)
      frame = requestAnimationFrame(tick)
  }
  function pointer(event: PointerEvent) {
    if (document.hidden || !motion.matches || !visible || event.pointerType === 'touch') return
    const box = hero.getBoundingClientRect()
    targetYaw = ((event.clientX - box.left) / box.width - .5) * .21
    targetPitch = (.5 - (event.clientY - box.top) / box.height) * .14
    request()
  }
  function reset() {
    targetYaw = targetPitch = 0
    request()
  }
  function sync() {
    cancelAnimationFrame(frame)
    frame = 0
    canvas.hidden = true
    if (!visible || !motion.matches || document.hidden) {
      canvas.width = canvas.height = 0
      return
    }
    const limit = navigator.hardwareConcurrency <= 4 ? 1.5 : 2
    const pixels = Math.min(1440, Math.round(canvas.parentElement!.clientWidth * Math.min(devicePixelRatio, limit)))
    if (!pixels) return
    canvas.width = canvas.height = pixels
    yaw = pitch = targetYaw = targetPitch = 0
    draw()
    canvas.hidden = false
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting
    sync()
  })
  const resize = new ResizeObserver(sync)
  resize.observe(canvas.parentElement!)
  observer.observe(canvas.parentElement!)
  motion.addEventListener('change', sync)
  document.addEventListener('visibilitychange', sync)
  hero.addEventListener('pointermove', pointer)
  hero.addEventListener('pointerleave', reset)
  return () => {
    observer.disconnect()
    resize.disconnect()
    motion.removeEventListener('change', sync)
    document.removeEventListener('visibilitychange', sync)
    hero.removeEventListener('pointermove', pointer)
    hero.removeEventListener('pointerleave', reset)
    cancelAnimationFrame(frame)
    canvas.width = canvas.height = 0
  }
}
