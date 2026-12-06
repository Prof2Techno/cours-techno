import React from 'react'
import { BookOpen, ChevronRight, House, LayoutGrid, Moon, Sun } from 'lucide-react'
import { assetUrl, levelPath } from './navigation'

const destinations = [
  { page: 'home', href: '#/', label: 'Accueil', icon: House },
  { page: 'courses', href: '#/cours', label: 'Cours par niveau', mobileLabel: 'Cours', icon: BookOpen },
  { page: 'apps', href: '#/applications', label: 'Applications', icon: LayoutGrid },
]

function Brand() {
  return <a className="brand" href="#/" aria-label="Cours de Techno, accueil">
    <img className="brand-mark" src={assetUrl('icones/puce-violette.svg')} width="35" height="35" alt=""/><span>Cours de <b>Techno</b></span>
  </a>
}

function ThemeToggle({ theme, onTheme }) {
  const dark = theme === 'dark'
  const Icon = dark ? Sun : Moon
  return <button type="button" className="theme-toggle" onClick={onTheme}
    aria-label={dark ? 'Activer le mode clair' : 'Activer le mode sombre'}>
    <Icon size={18}/><span>Mode {dark ? 'clair' : 'sombre'}</span>
  </button>
}

export function Header({ page, levelId, levels, theme, onTheme }) {
  return <header className="rail">
    <div className="brand-row"><Brand/></div>
    <nav className="main-nav" aria-label="Navigation principale">
      {destinations.map(({ page: key, href, label, mobileLabel, icon: Icon }) =>
        <a key={key} href={href} aria-current={page === key ? (levelId ? 'location' : 'page') : undefined}>
          <Icon size={19}/><span className={mobileLabel ? 'wide-label' : undefined}>{label}</span>
          {mobileLabel && <span className="short-label">{mobileLabel}</span>}
        </a>)}
    </nav>
    <nav className="class-nav" aria-label="Accès par classe">
      <p>Accès par classe</p>
      {levels.map(level => <a key={level.id} href={levelPath(level)} aria-label={level.name}
        aria-current={levelId === level.id ? 'location' : undefined} style={accentStyle(level)}>
        <span className="class-dot" aria-hidden="true"/>
        <span className="wide-label">{level.name}</span>
        <span className="short-label">{level.grade}<sup>e</sup></span>
      </a>)}
    </nav>
    <ThemeToggle theme={theme} onTheme={onTheme}/>
  </header>
}

export function PageBar({ items }) {
  return <div className="page-bar">
    <nav aria-label="Fil d’Ariane" className="breadcrumb">
      {!items.length ? <span aria-current="page"><House size={15}/> Accueil</span> : <>
        <a href="#/" aria-label="Accueil"><House size={16}/></a>
        {items.map(({ name, href }, i) => <React.Fragment key={i}>
          <ChevronRight className="crumb-chevron" size={14}/>
          {href ? <a href={href}>{name}</a> : <span aria-current="page">{name}</span>}
        </React.Fragment>)}
      </>}
    </nav>
  </div>
}

export function Grade({ level }) {
  return <span className="grade-badge" style={accentStyle(level)} aria-label={level.name}>{level.grade}<sup>e</sup></span>
}

export function IllustratedBanner({ className, image, children }) {
  return <header className={'illustrated-banner ' + className}>
    <div className="banner-copy">{children}</div>
    <div className="banner-media" aria-hidden="true">
      <img className="banner-art" src={assetUrl(image)} alt="" fetchPriority="high"/>
    </div>
  </header>
}

export function LevelCard({ level, count }) {
  const unit = count > 1 ? 'séquences' : 'séquence'
  const countLabel = count === null ? '' : count + ' ' + unit
  return <a href={levelPath(level)} className="level-card" style={accentStyle(level)}
    aria-label={['Cours de ' + level.grade + 'e', countLabel].filter(Boolean).join(', ')}>
    <div className="level-art">
      <img src={assetUrl(level.image)} alt="" width="640" height="360"/>
    </div>
    <div className="level-band">
      <Grade level={level}/>
      <span className="level-count">{count === null ? '—' : <>
        <span>{count}</span> <span className="count-unit">{unit}</span><abbr title={unit}>séq.</abbr>
      </>}</span>
    </div>
  </a>
}

export function accentStyle({ color, ink }) {
  return { '--accent': color, '--accent-ink': ink }
}

export function Footer() {
  return <footer className="site-footer">Technologie au collège - cycle 4</footer>
}
