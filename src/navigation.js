import { useEffect, useState } from 'react'

export const assetUrl = path => new URL(path, new URL(import.meta.env.BASE_URL, document.baseURI)).href

export function levelPath(level) {
  return '#/niveaux/' + encodeURIComponent(level.id)
}
export function sequencePath(level, sequence, tab = 'seances') {
  return levelPath(level) + '/' + encodeURIComponent(sequence.id) + '/' + tab
}

function readPath() {
  try {
    return window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent)
  } catch {
    return ['introuvable']
  }
}

export function useRoute() {
  const [path, setPath] = useState(readPath)
  useEffect(() => {
    const change = () => setPath(readPath())
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
  return path
}
