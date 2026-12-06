import Papa from 'papaparse'

const requiredColumns = {
  Sequences: ['id', 'niveau', 'titre'],
  Seances: ['id', 'sequence_id', 'titre', 'fiche_eleve_url'],
  Fiches: ['id', 'sequence_id', 'nom', 'pdf_url'],
}
export const sheetNames = Object.keys(requiredColumns)
export const statusLabels = { passe: 'Déjà traité', en_cours: 'En cours', a_venir: 'À venir' }

export function readCsv(name, text) {
  const csv = text.replace(/^\uFEFF/, '')
  const { data, errors } = Papa.parse(csv, {
    delimiter: ',',
    skipEmptyLines: 'greedy',
    transform: value => value.trim(),
  })
  const required = requiredColumns[name]
  const headerIndex = data.findIndex(row => {
    const names = row.map(value => value.toLowerCase())
    return required.every(column => names.includes(column))
  })
  if (headerIndex < 0) {
    throw new Error(`${name} : ligne d’en-tête introuvable. Vérifie les colonnes attendues (${required.join(', ')}).`)
  }
  if (errors.length) throw new Error(`${name} : le CSV contient une ligne mal formée. Vérifie le nombre de colonnes et les guillemets.`)
  const headers = data[headerIndex].map(value => value.toLowerCase())
  return data.slice(headerIndex + 1).map(row => {
    if (row.length !== headers.length) throw new Error(`${name} : le nombre de colonnes d’une ligne diffère de l’en-tête.`)
    return Object.fromEntries(headers.map((field, index) => [field, row[index]]))
  })
}

async function fetchSheet(name, url, signal) {
  let response
  try {
    response = await fetch(url, { signal, cache: 'no-store', credentials: 'omit' })
  } catch (error) {
    if (signal.aborted) throw error
    throw new Error(`${name} : téléchargement impossible. Vérifie ta connexion et la publication du CSV.`)
  }
  if (!response.ok) throw new Error(`${name} : le serveur a répondu avec le code ${response.status}. Vérifie que cette feuille est publiée en CSV.`)
  return readCsv(name, await response.text())
}

// Les identifiants restent des chaînes, y compris « 001 ».
export async function loadSequences(urls, signal) {
  const [sequences, seances, fiches] = await Promise.all(
    sheetNames.map(name => fetchSheet(name, urls[name], signal))
  )
  return joinSheets(sequences, seances, fiches)
}

function numericOrder(value) {
  const number = Number(value)
  return value && Number.isFinite(number) ? number : Infinity
}
function byOrder(a, b) {
  if (a.order === b.order) return 0
  return a.order < b.order ? -1 : 1
}

function levelId(value) {
  const key = value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
  const match = /^([345])(?:e|eme)?$/.exec(key)
  return match ? match[1] + 'e' : null
}

function webLink(value) {
  if (!value) return null
  try {
    const url = new URL(value)
    return ['https:', 'http:'].includes(url.protocol) ? url.href : null
  } catch { return null }
}

function pdfLink(value) {
  // Les six fiches déjà distribuées restent utilisables depuis les feuilles importées.
  if (/^fiches\/[a-z0-9_-]+\.pdf$/i.test(value)) return value
  return webLink(value)
}

function isoDay(year, month, day) {
  return [String(year).padStart(4, '0'), String(month).padStart(2, '0'), String(day).padStart(2, '0')].join('-')
}

export function localDay(now = new Date()) {
  return isoDay(now.getFullYear(), now.getMonth() + 1, now.getDate())
}

export function normaliseDate(value) {
  if (!value) return null
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  const fr = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(value)
  if (!iso && !fr) return null
  const [year, month, day] = (iso ? iso.slice(1) : [fr[3], fr[2], fr[1]]).map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null
  return isoDay(year, month, day)
}

export function sequenceStatus(sequence, today = localDay()) {
  if (Object.hasOwn(statusLabels, sequence.manualStatus)) return sequence.manualStatus
  const { start, end } = sequence
  if (end && end < today) return 'passe'
  if (start && end && start <= today && today <= end) return 'en_cours'
  return 'a_venir'
}

export function joinSheets(sequences, seances, fiches) {
  const byId = new Map()
  for (const row of sequences) {
    if (row.visible?.toLowerCase() === 'non' || !row.id || !row.titre) continue
    const level = levelId(row.niveau)
    if (!level) continue
    if (byId.has(row.id)) throw new Error(`Sequences : l’identifiant « ${row.id} » est utilisé plusieurs fois.`)
    const skillText = row.competences || row['compétences'] || row.description || ''
    byId.set(row.id, {
      id: row.id, level, title: row.titre, description: row.description || '',
      skills: skillText.split(/[|\r\n]+/).map(skill => skill.trim()).filter(Boolean),
      color: /^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(row.couleur) ? row.couleur : null,
      order: numericOrder(row.ordre), manualStatus: row.statut?.toLowerCase(),
      start: normaliseDate(row.date_debut), end: normaliseDate(row.date_fin),
      sessions: [], knowledge: [], resources: [],
    })
  }
  for (const row of seances) {
    const sequence = byId.get(row.sequence_id)
    if (!sequence || !row.id || !row.titre) continue
    const duration = Number(row.duree_min)
    sequence.sessions.push({
      id: row.id, title: row.titre, worksheet: webLink(row.fiche_eleve_url), objective: row.objectif || '',
      duration: Number.isFinite(duration) && duration > 0 ? duration : null,
      order: numericOrder(row.ordre),
    })
    // Deux colonnes facultatives préservent les ressources du portail d’origine.
    const url = webLink(row.ressource_url)
    if (url && !sequence.resources.some(item => item.url === url)) {
      sequence.resources.push({ name: row.ressource_nom || 'Ressource de la séance', url })
    }
  }
  for (const sequence of byId.values()) sequence.sessions.sort(byOrder)
  for (const row of fiches) {
    const sequence = byId.get(row.sequence_id)
    if (!sequence || !row.id || !row.nom) continue
    const sessionIndex = sequence.sessions.findIndex(lesson => lesson.id === row.seance_id)
    sequence.knowledge.push({
      id: row.id, name: row.nom, pdf: pdfLink(row.pdf_url), order: numericOrder(row.ordre),
      sessionNumber: sessionIndex === -1 ? null : sessionIndex + 1,
    })
  }
  for (const sequence of byId.values()) sequence.knowledge.sort(byOrder)
  return [...byId.values()].sort(byOrder)
}
