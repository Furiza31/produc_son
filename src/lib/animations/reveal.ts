export function reveal(node: HTMLElement) {
  const query = '(prefers-reduced-motion: no-preference)'
  if (!window.matchMedia(query).matches)
    return

  let disposed = false
  let media: gsap.MatchMedia | undefined
  import('gsap').then(({ gsap }) => {
    if (disposed)
      return

    media = gsap.matchMedia()
    media.add(query, () => {
      const pending = new Map<Element, gsap.core.Tween>()
      const inset = Math.min(110, Math.round(window.innerHeight * 0.13))
      const observer = new IntersectionObserver((entries) => {
        let delay = 0
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting)
            continue
          pending.get(target)?.delay(delay).play()
          pending.delete(target)
          observer.unobserve(target)
          delay = Math.min(delay + 0.08, 0.24)
        }
      }, { rootMargin: `0px 0px -${inset}px 0px` })

      // Read positions before applying transforms so the trigger stays predictable.
      const blocks = Array.from(node.children, target => ({
        target,
        top: target.getBoundingClientRect().top,
      }))
      for (const { target, top } of blocks) {
        if (top < 0 || target.matches(':focus-within'))
          continue
        const belowFold = top >= window.innerHeight
        const controls = 'button, input, select, textarea, summary, a[href]'
        const interactive = target.matches(controls) || target.querySelector(controls)
        const tween = gsap.from(target, {
          opacity: belowFold ? 0 : 0.8,
          y: interactive
            ? 0
            : belowFold ? 36 : 6,
          duration: belowFold ? 0.6 : 0.35,
          paused: belowFold,
          ease: 'power2.out',
          clearProps: 'opacity,transform',
        })
        if (belowFold) {
          pending.set(target, tween)
          observer.observe(target)
        }
      }

      function showFocused(event: FocusEvent) {
        for (const [target, tween] of pending) {
          if (event.target instanceof Node && target.contains(event.target)) {
            observer.unobserve(target)
            pending.delete(target)
            tween.progress(1)
          }
        }
      }
      node.addEventListener('focusin', showFocused)
      return () => {
        observer.disconnect()
        node.removeEventListener('focusin', showFocused)
      }
    })
  })
  return () => {
    disposed = true
    media?.revert()
  }
}
