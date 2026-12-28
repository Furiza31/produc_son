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
      gsap.from(node.children, {
        y: 12,
        duration: 0.45,
        stagger: 0.07,
        ease: 'power2.out',
        clearProps: 'transform',
      })
    })
  })
  return () => {
    disposed = true
    media?.revert()
  }
}
