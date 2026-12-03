import React from 'react'
import { Layers3 } from 'lucide-react'
import { HeroBanner, LevelCard } from './components'
import CatalogueNotice from './CatalogueNotice'

export default function Home({ levels, catalogue }) {
  return <>
    <HeroBanner
      label="Espace élève"
      title={<>Technologie <br/><span>au collège <span className="whitespace-nowrap">- Cycle 4</span></span></>}
      description="Retrouve tes séquences, tes fiches et tes outils pour explorer la technologie à ton rythme."
      image="images/hero.webp" width={780} height={495}
      alt="Ordinateur portable, carte électronique et engrenage dessinés en perspective"
    />
    <section className="catalogue-section" aria-labelledby="choose-level">
      <div className="section-heading flex items-center"><span className="section-icon"><Layers3 size={21}/></span><h2 id="choose-level">Choisis ton niveau</h2></div>
      <div className="catalogue-grid">{levels.map(level => <LevelCard key={level.id} level={level} countsReady={catalogue.state === 'ready'}/>)}</div>
      <CatalogueNotice {...catalogue}/>
    </section>
  </>
}
