(() => {
  const root = document.documentElement
  const framed = window.parent !== window
  const valid = value => value === 'light' || value === 'dark'
  function apply(theme) {
    if (!valid(theme)) return
    root.dataset.theme = theme
    root.style.colorScheme = theme
  }
  let saved
  try { saved = localStorage.getItem('atelier-theme') } catch {}
  const requested = new URLSearchParams(location.search).get('theme')
  apply(framed && valid(requested) ? requested : valid(saved) ? saved : 'dark')
  root.dataset.embedded = String(framed)
  window.addEventListener('message', event => {
    if (framed && event.source === window.parent && event.data?.type === 'cours-de-techno/theme') apply(event.data.theme)
  })
})()
