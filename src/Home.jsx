import React from 'react'
import { ArrowRight } from 'lucide-react'
import { IllustratedBanner, LevelCard } from './components'
import { ToolCards } from './Tools'
import CatalogueNotice from './CatalogueNotice'

function LevelGrid({ levels, catalogue }) {
  return <>
    <div className="catalogue-grid level-grid">
      {levels.map(level => <LevelCard key={level.id} level={level}
        count={catalogue.state === 'ready' ? level.sequences.length : null}/>)}
    </div>
    <CatalogueNotice {...catalogue}/>
  </>
}

export function CourseIndex({ levels, catalogue }) {
  return <>
    <header className="page-intro"><h1>Cours par niveau</h1>
      <p>Choisis ta classe pour retrouver tes séquences, tes séances et tes fiches de connaissances.</p>
    </header>
    <LevelGrid levels={levels} catalogue={catalogue}/>
  </>
}

export default function Home({ levels, catalogue, tools, onExplore }) {
  return <>
    <IllustratedBanner className="welcome home-banner" image="images/hero.webp">
      <h1>Bienvenue en <span>technologie</span></h1>
      <p>Choisis ta classe pour retrouver tes fiches d’activités et tes fiches de connaissances.</p>
      <p>Si tu as terminé une activité en avance, ouvre une application pour t’entraîner.</p>
    </IllustratedBanner>
    <section className="home-section" aria-labelledby="cours-heading">
      <div className="section-heading"><h2 id="cours-heading">Cours par niveau</h2></div>
      <LevelGrid levels={levels} catalogue={catalogue}/>
    </section>
    <section className="home-section home-apps" aria-labelledby="apps-heading">
      <div className="section-heading"><h2 id="apps-heading">Applications</h2>
        <a className="text-link" href="#/applications">Tout voir <ArrowRight size={15}/></a>
      </div>
      <ToolCards tools={tools} onExplore={onExplore}/>
    </section>
  </>
}
