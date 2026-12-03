import React, { useEffect, useRef, useState } from 'react'
import { Maximize2, Minimize2, X } from 'lucide-react'
import { accentStyle, Breadcrumb, HeroBanner } from './components'
import { cardColors } from './config/portal'
import { assetUrl } from './navigation'

export function Toolbox({ tools, linkedToolId }) {
  const [selected, setSelected] = useState(null)
  const linkedButton = useRef(null)

  useEffect(() => {
    linkedButton.current?.focus()
  }, [linkedToolId])

  function explore(event, tool) {
    event.currentTarget.focus({ preventScroll: true })
    setSelected(tool)
  }

  return <div className="tools-page">
    <Breadcrumb items={[{ name: 'Boîte à outils' }]}/>
    <HeroBanner
      title={<>Boîte <span>à outils</span></>}
      description="Utilise un ordinateur pour utiliser ces applications."
      image="images/boite-a-outils.webp" width={960} height={640}
      alt="Mallette turquoise ouverte avec un curseur, des touches de clavier et un tournevis"
    />
    <div className="catalogue-section catalogue-grid" style={accentStyle(cardColors.green)}>{tools.map(tool =>
      <article key={tool.id} className="catalogue-card tool-card" data-tool={tool.id}>
        <div className="tool-art graph-paper"><img src={assetUrl(tool.image)} alt={tool.imageAlt ?? ''} width="960" height="540"/></div>
        <div className="card-body">
          <h2>{tool.name}</h2>
          <p>
            <span className={tool.compactDescription ? 'tool-description-full' : undefined}>{tool.description}</span>
            {tool.compactDescription && <span className="tool-description-compact">{tool.compactDescription}</span>}
          </p>
          <div className="tool-actions">
            <button type="button" className="card-action" aria-haspopup="dialog"
              aria-label={'Explorer – ' + tool.name} ref={linkedToolId === tool.id ? linkedButton : null}
              onClick={event => explore(event, tool)}>Explorer</button>
          </div>
        </div>
      </article>
    )}</div>
    {selected && <ToolDialog tool={selected} onDismiss={() => setSelected(null)}/>}
  </div>
}

function ToolDialog({ tool, onDismiss }) {
  const dialog = useRef(null)
  const player = useRef(null)
  const [fullscreen, setFullscreen] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const large = fullscreen || expanded

  useEffect(() => {
    const modal = dialog.current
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
    }
  }, [])

  async function toggleFullscreen() {
    if (expanded) {
      setExpanded(false)
    } else if (document.fullscreenElement === player.current) {
      await document.exitFullscreen()
    } else {
      try {
        await player.current.requestFullscreen()
      } catch {
        setExpanded(true)
      }
    }
  }

  function dismiss() {
    dialog.current.close()
    onDismiss()
  }

  function cancel(event) {
    event.preventDefault()
    if (expanded) setExpanded(false)
    else dismiss()
  }

  return <dialog ref={dialog} className={'tool-dialog' + (expanded ? ' expanded' : '')}
    aria-labelledby="tool-dialog-title" onCancel={cancel}
    onClick={event => { if (event.target === event.currentTarget) dismiss() }}>
    <section ref={player} className="player">
      <header className="player-header">
        <h2 id="tool-dialog-title">{tool.name}</h2>
        <button type="button" className="button secondary" onClick={toggleFullscreen}>
          {large ? <Minimize2 size={16}/> : <Maximize2 size={16}/>}
          {large ? 'Réduire' : 'Plein écran'}
        </button>
        <button type="button" className="player-close" aria-label="Fermer" onClick={dismiss}><X size={20}/></button>
      </header>
      <iframe src={assetUrl(tool.src)} title={tool.name} allowFullScreen sandbox={tool.sandbox ?? 'allow-scripts'}/>
    </section>
  </dialog>
}
