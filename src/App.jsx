import React, { useEffect, useRef, useState } from 'react'
import { Header, Footer, PageBar } from './components'
import { useSequences } from './hooks/useSequences'
import { levels as levelDefinitions } from './config/portal'
import { tools } from './config/tools'
import { levelPath, useRoute } from './navigation'
import Home, { CourseIndex } from './Home'
import { Level, Sequence } from './Courses'
import { Toolbox, ToolDialog } from './Tools'

const courseIndex = { name: 'Cours par niveau', href: '#/cours' }

export default function App() {
  const catalogue = useSequences()
  const levels = levelDefinitions.map(level => ({
    ...level, sequences: catalogue.sequences.filter(sequence => sequence.level === level.id),
  }))
  const path = useRoute()
  const main = useRef(null)
  const prevPage = useRef(null)
  const [selected, setSelected] = useState(null)
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')
  const toggleTheme = () => setTheme(current => current === 'dark' ? 'light' : 'dark')
  const pageKey = path.slice(0, 3).join('/')
  const [section, levelId, seqId, tab = 'seances'] = path
  const level = levels.find(item => item.id === levelId)
  const sequence = level?.sequences.find(item => item.id === seqId)
  const tool = tools.find(item => item.id === levelId)
  let content, page, title
  let breadcrumbs = []
  if (!section) {
    content = <Home levels={levels} catalogue={catalogue} tools={tools} onExplore={setSelected}/>
    page = 'home'; title = 'Accueil'
  } else if (section === 'cours' && path.length === 1) {
    content = <CourseIndex levels={levels} catalogue={catalogue}/>
    page = 'courses'; title = 'Cours par niveau'
    breadcrumbs = [{ name: title }]
  } else if (section === 'niveaux' && level && (!seqId || catalogue.state !== 'ready')) {
    content = <Level level={level} catalogue={catalogue}/>
    page = 'courses'; title = level.name
    breadcrumbs = [courseIndex, { name: level.name }]
  } else if (section === 'niveaux' && sequence && path.length <= 4) {
    content = <Sequence level={level} sequence={sequence} tab={tab}/>
    page = 'courses'; title = sequence.title
    breadcrumbs = [courseIndex, { name: level.name, href: levelPath(level) },
      { name: 'Séquence ' + (level.sequences.indexOf(sequence) + 1) }]
  } else if ((section === 'applications' || section === 'outils') && (!levelId || (tool && path.length === 2))) {
    content = <Toolbox tools={tools} linkedToolId={tool?.id} onExplore={setSelected}/>
    page = 'apps'; title = 'Applications'
    breadcrumbs = [{ name: title }]
  } else {
    content = <section className="page-intro"><h1>Page introuvable</h1><a className="button secondary" href="#/">Retour à l’accueil</a></section>
    title = 'Page introuvable'
    breadcrumbs = [{ name: title }]
  }

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#101015' : '#f5f4f8'
    try { localStorage.setItem('atelier-theme', theme) } catch {}
  }, [theme])
  useEffect(() => { document.title = title + ' · Cours de Techno' }, [title])
  useEffect(() => {
    if (prevPage.current !== null && prevPage.current !== pageKey) {
      setSelected(null)
      window.scrollTo(0, 0)
      main.current?.focus({ preventScroll: true })
    }
    prevPage.current = pageKey
  }, [pageKey])
  return <div className="app-shell">
    <a className="skip-link" href="#main-content" onClick={event => { event.preventDefault(); main.current.focus() }}>Aller au contenu</a>
    <Header page={page} levelId={section === 'niveaux' ? levelId : undefined}
      levels={levels} theme={theme} onTheme={toggleTheme}/>
    <div className="main-column">
      <main ref={main} id="main-content" tabIndex="-1" className="site-wrap">
        <PageBar items={breadcrumbs}/>
        {content}
      </main>
      <Footer/>
    </div>
    {selected && <ToolDialog key={selected.id} tool={selected} theme={theme} onDismiss={() => setSelected(null)}/>}
  </div>
}
