import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowUpRight, Maximize2, Minimize2, Monitor, X } from 'lucide-react'
import { IllustratedBanner } from './components'
import { assetUrl } from './navigation'

export function ToolCards({ tools, onExplore, linkedToolId }) {
  const linkedButton = useRef(null)
  useEffect(() => { linkedButton.current?.focus() }, [linkedToolId])

  return <div className="catalogue-grid tools-grid">
    {tools.map(tool => <article key={tool.id} className="tool-card" data-tool={tool.id}>
      <div className="tool-art"><img src={assetUrl(tool.image)} alt="" width="720" height="405" loading="lazy"/></div>
      <div className="tool-copy">
        <h3>{tool.name}</h3>
        <p>{tool.description}</p>
        <button className="explore" type="button" aria-haspopup="dialog" aria-label={'Explorer – ' + tool.name}
          ref={linkedToolId === tool.id ? linkedButton : undefined} onClick={event => {
            event.currentTarget.focus({ preventScroll: true })
            onExplore(tool)
          }}>Explorer <ArrowUpRight size={15}/></button>
      </div>
    </article>)}
  </div>
}

export function Toolbox({ tools, onExplore, linkedToolId }) {
  return <>
    <IllustratedBanner className="welcome apps-banner" image="images/boite-a-outils.webp">
      <h1>Applications</h1>
      <p>Résous un problème informatique, entraîne-toi au clavier ou relève le défi du cube.</p>
      <span className="computer-note"><Monitor size={17}/> Utilise un ordinateur pour ces applications.</span>
    </IllustratedBanner>
    <section className="home-section" aria-label="Applications disponibles"><ToolCards tools={tools} onExplore={onExplore} linkedToolId={linkedToolId}/></section>
  </>
}

export function ToolDialog({ tool, theme, onDismiss }) {
  const dialog = useRef(null)
  const player = useRef(null)
  const frame = useRef(null)
  const [loading, setLoading] = useState(true)
  const [fullscreen, setFullscreen] = useState(false)
  const [expanded, setExpanded] = useState(false)
  // L’URL reste stable pendant une partie. Les changements de thème passent ensuite par message.
  const [source] = useState(() => {
    const url = new URL(assetUrl(tool.src))
    url.searchParams.set('theme', theme)
    return url.href
  })
  const large = fullscreen || expanded

  function syncTheme() {
    frame.current?.contentWindow?.postMessage({ type: 'cours-de-techno/theme', theme }, '*')
  }
  useEffect(syncTheme, [theme])

  useLayoutEffect(() => {
    const modal = dialog.current
    const launcher = document.activeElement
    const previousOverflow = document.body.style.overflow
    modal.showModal()
    document.body.style.overflow = 'hidden'
    function syncFullscreen() {
      setFullscreen(document.fullscreenElement === player.current)
    }
    document.addEventListener('fullscreenchange', syncFullscreen)
    return () => {
      document.removeEventListener('fullscreenchange', syncFullscreen)
      document.body.style.overflow = previousOverflow
      modal.close()
      if (launcher instanceof HTMLElement && launcher.isConnected) launcher.focus({ preventScroll: true })
    }
  }, [])

  function dismiss() {
    dialog.current.close()
    onDismiss()
  }

  async function toggleFullscreen() {
    if (expanded) setExpanded(false)
    else if (document.fullscreenElement === player.current) await document.exitFullscreen()
    else {
      try { await player.current.requestFullscreen() }
      catch { setExpanded(true) }
    }
  }

  return <dialog ref={dialog} className={'tool-dialog' + (expanded ? ' expanded' : '')} aria-labelledby="tool-dialog-title"
    onCancel={event => { event.preventDefault(); if (expanded) setExpanded(false); else dismiss() }}
    onClick={event => { if (event.target === event.currentTarget) dismiss() }}>
    <section ref={player} className="player">
      <header className="player-header">
        <h2 id="tool-dialog-title">{tool.name}</h2>
        <button type="button" className="button secondary fullscreen-button" onClick={toggleFullscreen}
          aria-label={large ? 'Réduire' : 'Plein écran'}>
          {large ? <Minimize2 size={16}/> : <Maximize2 size={16}/>} <span>{large ? 'Réduire' : 'Plein écran'}</span>
        </button>
        <button type="button" className="player-icon" aria-label="Fermer" onClick={dismiss}><X size={20}/></button>
      </header>
      <div className="player-content" aria-busy={loading}>
        {loading && <p className="player-loading" role="status">Ouverture de {tool.name}…</p>}
        <iframe ref={frame} src={source} onLoad={() => { syncTheme(); setLoading(false) }}
          title={tool.name} allowFullScreen sandbox={tool.sandbox ?? 'allow-scripts'}/>
      </div>
    </section>
  </dialog>
}
