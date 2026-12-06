import React from 'react'
import { CalendarDays, CheckCheck, CirclePlay, Clock3, ExternalLink, FileText } from 'lucide-react'
import { assetUrl } from './navigation'
import { statusLabels } from './data/sequences'

const statusIcons = { passe: CheckCheck, en_cours: CirclePlay, a_venir: CalendarDays }
export function StatusBadge({ status }) {
  const Icon = statusIcons[status]
  return <span className={'status-badge status-' + status}><Icon size={15}/>{statusLabels[status]}</span>
}

export function Sessions({ sessions }) {
  if (!sessions.length) return <p className="catalogue-notice">Aucune séance publiée pour le moment.</p>
  return <div className="lesson-list">{sessions.map((lesson, i) =>
    <article key={lesson.id} className="lesson">
      <div className="lesson-content">
        <span className="eyebrow">Séance {i + 1}</span>
        {lesson.duration && <span className="duration"><Clock3 size={14}/>{lesson.duration} min</span>}
        <h2>{lesson.title}</h2>
        {lesson.objective && <p>{lesson.objective}</p>}
      </div>
      {lesson.worksheet && <a className="button course-button" href={lesson.worksheet} target="_blank" rel="noopener noreferrer">
        <FileText size={16}/> Fiche élève <ExternalLink size={14}/>
      </a>}
    </article>
  )}</div>
}

export function Knowledge({ files }) {
  if (!files.length) return <p className="catalogue-notice">Aucune fiche de connaissances publiée pour le moment.</p>
  return <div className="lesson-list">{files.map((file, index) =>
    <article key={file.id + ':' + index} className="lesson">
      <div className="lesson-content">
        {file.sessionNumber != null && <span className="eyebrow">Séance {file.sessionNumber}</span>}
        <h2>{file.name}</h2>
        {!file.pdf && <p>PDF à venir</p>}
      </div>
      {file.pdf && <a className="button course-button" href={assetUrl(file.pdf)} target="_blank" rel="noopener noreferrer" aria-label={`Ouvrir le PDF – ${file.name}`}>
        <FileText size={16}/> Ouvrir le PDF <ExternalLink size={14}/>
      </a>}
    </article>
  )}</div>
}
