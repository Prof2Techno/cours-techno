import React, { useEffect, useState } from 'react'
import { BookOpen, BriefcaseBusiness, ChevronRight, Cpu, GraduationCap, House, Moon, Sun } from 'lucide-react'
import { assetUrl, levelPath } from './navigation'

export function Brand() {
  return <a className="brand inline-flex items-center" href="#/" aria-label="Cours de Techno, accueil">
    <span className="brand-mark"><Cpu size={24} strokeWidth={1.65} /></span><span>Cours de <b>Techno</b></span>
  </a>
}

export function Header({ page }) {
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark')
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    try { localStorage.setItem('atelier-theme', dark ? 'dark' : 'light') } catch {}
  }, [dark])
  return <header className="site-header"><div className="site-wrap header-inner">
    <Brand />
    <nav aria-label="Navigation principale" className="flex items-center">
      <a href="#/" className={'nav-home ' + (page === 'home' ? 'selected' : '')} aria-current={page === 'home' ? 'page' : undefined}><House size={17} /> Accueil</a>
      <a href="#/outils" className={'tool-link ' + (page === 'tools' ? 'selected' : '')} aria-current={page === 'tools' ? 'page' : undefined}><BriefcaseBusiness size={17} /> Boîte à outils</a>
      <span className="nav-rule" />
      <button className="theme-toggle" aria-label={dark ? 'Activer le mode clair' : 'Activer le mode sombre'} title={dark ? 'Mode clair' : 'Mode sombre'} onClick={() => setDark(!dark)}>{dark ? <Sun size={19}/> : <Moon size={19}/>}</button>
    </nav>
  </div></header>
}

export function Breadcrumb({ items }) {
  return <nav aria-label="Fil d’Ariane" className="breadcrumb flex items-center flex-wrap"><a href="#/">Accueil</a>
    {items.map(({ name, href }, index) => <React.Fragment key={index}><ChevronRight size={14}/>{href ? <a href={href}>{name}</a> : <span aria-current="page">{name}</span>}</React.Fragment>)}
  </nav>
}

export function HeroBanner({ label, title, description, image, alt, width, height }) {
  return <section className="hero graph-paper">
    <div className="hero-copy">
      {label && <span className="eyebrow hero-label"><GraduationCap size={16}/> {label}</span>}
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
    <div className="hero-visual">
      <img src={assetUrl(image)} alt={alt} width={width} height={height} fetchPriority="high"/>
    </div>
  </section>
}

export function Grade({ level }) {
  return <span className="grade-badge" aria-label={level.name}>{level.grade}<sup>e</sup></span>
}

export function LevelCard({ level, countsReady }) {
  const count = level.sequences.length
  return <a href={levelPath(level)} className="catalogue-card level-card group" style={accentStyle(level)}>
    <div className="card-art graph-paper"><Grade level={level}/><img src={level.image} alt={level.alt} width="450" height="255" /></div>
    <div className="card-body"><h3>{level.name}</h3><p>{level.description}</p>
      <div className="card-foot flex items-center justify-between"><span><BookOpen size={15}/>{countsReady ? count + (count > 1 ? ' séquences' : ' séquence') : 'Séquences'}</span><span className="card-action">Explorer</span></div>
    </div>
  </a>
}

export function accentStyle({ color, ink }) {
  return { '--accent': color, '--accent-ink': ink }
}

export function Footer() {
  return <footer className="site-footer"><div className="site-wrap flex items-center justify-between"><span className="inline-flex items-center gap-2"><Cpu size={17}/> Cours de Techno</span><span>Technologie au collège - Cycle 4</span></div></footer>
}
