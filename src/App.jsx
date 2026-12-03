import React, { useEffect, useRef } from 'react'
import { Header, Footer } from './components'
import { useSequences } from './hooks/useSequences'
import { levels as levelDefinitions } from './config/portal'
import { tools } from './config/tools'
import { useRoute } from './navigation'
import Home from './Home'
import { Level, Sequence } from './Courses'
import { Toolbox } from './Tools'

export default function App() {
  const catalogue = useSequences()
  const levels = levelDefinitions.map(level => ({
    ...level, sequences: catalogue.sequences.filter(sequence => sequence.level === level.id),
  }))
  const path = useRoute()
  const main = useRef(null)
  const prevPage = useRef(null)
  const pageKey = path.slice(0, 3).join('/')
  const [section, levelId, seqId, tab = 'seances'] = path
  const level = levels.find(l => l.id === levelId)
  const sequence = level?.sequences.find(s => s.id === seqId)
  const tool = tools.find(t => t.id === levelId)
  let content, page = '', title = ''
  if (!section) {
    content = <Home levels={levels} catalogue={catalogue}/>; page = 'home'; title = 'Technologie au collège - Cycle 4'
  } else if (section === 'niveaux' && level && (!seqId || catalogue.state !== 'ready')) {
    content = <Level level={level} catalogue={catalogue}/>; title = level.name
  } else if (section === 'niveaux' && sequence && path.length <= 4) {
    content = <Sequence level={level} sequence={sequence} tab={tab}/>; title = sequence.title
  } else if (section === 'outils' && (!levelId || (tool && path.length === 2))) {
    content = <Toolbox key={levelId || 'outils'} tools={tools} linkedToolId={tool?.id}/>; page = 'tools'; title = 'Boîte à outils'
  } else {
    content = <div className="status-box"><h1>Page introuvable</h1><a className="button secondary" href="#/">Retour à l’accueil</a></div>; title = 'Page introuvable'
  }
  useEffect(() => {
    document.title = title ? title + ' · Cours de Techno' : 'Cours de Techno'
    if (prevPage.current !== null && prevPage.current !== pageKey) {
      window.scrollTo(0, 0)
      main.current?.focus({ preventScroll: true })
    }
    prevPage.current = pageKey
  }, [pageKey, title])
  return <div className="app-shell"><a className="skip-link" href="#main-content" onClick={event => { event.preventDefault(); main.current.focus() }}>Aller au contenu</a><Header page={page}/><main ref={main} id="main-content" tabIndex="-1" className="site-wrap">{content}</main><Footer/></div>
}
