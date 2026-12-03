import React, { useRef } from 'react'
import { BookOpen, ExternalLink, FileText, FolderOpen, Layers3, Link as LinkIcon } from 'lucide-react'
import { accentStyle, Breadcrumb, Grade } from './components'
import { assetUrl, levelPath, sequencePath } from './navigation'

import CatalogueNotice from './CatalogueNotice'
import { StatusBadge, Sessions, Knowledge } from './SequenceContent'

export function Level({ level, catalogue }) {
  return <div style={accentStyle(level)}>
    <Breadcrumb items={[{ name: level.name }]}/>
    <section className="level-hero graph-paper">
      <div><span className="eyebrow"><BookOpen size={16}/> Parcours de technologie</span><h1>{level.name}</h1><p>{level.description}</p></div>
      <img src={assetUrl(level.image)} alt={level.alt}/>
    </section>
    <section className="interior-section"><div className="section-heading"><span className="section-icon"><Layers3 size={21}/></span><h2>Les séquences</h2></div>
      <CatalogueNotice {...catalogue}/>
      {catalogue.state === 'ready' && !level.sequences.length && <p className="catalogue-notice">Aucune séquence publiée pour ce niveau.</p>}
      <div className="sequence-grid grid md:grid-cols-2">{level.sequences.map(seq =>
        <a className={'sequence-card sequence-' + seq.status} style={{ '--sequence-color': seq.color || level.color }} key={seq.id} href={sequencePath(level, seq)}>
          <div className="sequence-card-heading">
            <h3>{seq.title}</h3>
            <StatusBadge status={seq.status}/>
          </div>
          <div className="sequence-foot"><BookOpen size={16}/>{seq.sessions.length} séance{seq.sessions.length > 1 ? 's' : ''}<span>Ouvrir la séquence</span></div>
        </a>
      )}</div>
    </section>
  </div>
}

export function Sequence({ level, sequence, tab }) {
  const tabs = [
    { id: 'seances', label: 'Séances', icon: BookOpen },
    { id: 'fiches', label: 'Fiches de connaissances', icon: FileText },
    ...(sequence.resources?.length ? [{ id: 'ressources', label: 'Ressources', icon: FolderOpen }] : []),
  ]
  const selected = tabs.some(item => item.id === tab) ? tab : 'seances'
  const tabRefs = useRef([])
  function moveFocus(event, index) {
    const last = tabs.length - 1
    const next = { ArrowRight: (index + 1) % tabs.length, ArrowLeft: (index + last) % tabs.length, Home: 0, End: last }[event.key]
    if (next === undefined) return
    event.preventDefault()
    tabRefs.current[next].focus()
    tabRefs.current[next].click()
  }
  return <div style={{ ...accentStyle(level), '--accent': sequence.color || level.color }}>
    <Breadcrumb items={[{ name: level.name, href: levelPath(level) }, { name: 'Séquence ' + (level.sequences.indexOf(sequence) + 1) }]}/>
    <section className="sequence-intro">
      <div className="flex flex-wrap items-center gap-3"><span className="eyebrow"><Grade level={level}/> Séquence {level.sequences.indexOf(sequence) + 1}</span><StatusBadge status={sequence.status}/></div>
      <h1>{sequence.title}</h1>
      {sequence.skills.length > 0 && <ul className="sequence-skills" aria-label="Compétences">
        {sequence.skills.map((skill, index) => <li key={index}>{skill}</li>)}
      </ul>}
    </section>
    <div className="tabs" role="tablist" aria-label="Contenu de la séquence">{tabs.map(({ id, label, icon: Icon }, i) => <a key={id} id={'tab-' + id} role="tab" ref={el => { tabRefs.current[i] = el }} aria-selected={selected === id} aria-controls="content-panel" tabIndex={selected === id ? 0 : -1} onKeyDown={e => moveFocus(e, i)} href={sequencePath(level, sequence, id)}><Icon size={17}/>{label}</a>)}</div>
    <div role="tabpanel" id="content-panel" aria-labelledby={'tab-' + selected} tabIndex="0" className="tab-panel">
      {selected === 'seances' && <Sessions sessions={sequence.sessions}/>}
      {selected === 'fiches' && <Knowledge files={sequence.knowledge}/>}
      {selected === 'ressources' && <div className="file-grid">{sequence.resources.map(resource => <a className="file-card" href={resource.url} target="_blank" rel="noopener noreferrer" key={resource.url}><span className="sequence-icon"><LinkIcon size={22}/></span><span className="file-info"><strong>{resource.name}</strong></span><ExternalLink size={16}/></a>)}</div>}
    </div>
  </div>
}
