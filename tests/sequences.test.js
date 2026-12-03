import test from 'node:test'
import assert from 'node:assert/strict'
import { joinSheets, loadSequences, normaliseDate, readCsv, sequenceStatus } from '../src/data/sequences.js'

test('les trois statuts explicites priment sur les dates', () => {
  for (const manualStatus of ['en_cours', 'a_venir', 'passe']) {
    assert.equal(sequenceStatus({ manualStatus, end: '2020-01-01' }, '2026-12-02'), manualStatus)
  }
})

test('la date de début et la date de fin sont incluses', () => {
  const sequence = { start: '2026-12-02', end: '2026-12-18' }
  for (const [today, expected] of [
    ['2026-12-01', 'a_venir'], ['2026-12-02', 'en_cours'],
    ['2026-12-18', 'en_cours'], ['2026-12-19', 'passe'],
  ]) assert.equal(sequenceStatus(sequence, today), expected)
  assert.equal(sequenceStatus({}, '2026-12-02'), 'a_venir')
  assert.equal(sequenceStatus({ start: '2026-12-02', end: '2026-12-02' }, '2026-12-02'), 'en_cours')
})

test('les dates françaises et ISO désignent des jours calendaires valides', () => {
  assert.equal(normaliseDate('2/12/2026'), '2026-12-02')
  assert.equal(normaliseDate('2028-02-29'), '2028-02-29')
  for (const value of ['31/02/2026', '2026-13-01', 'hier', '']) assert.equal(normaliseDate(value), null)
})

test('lecture du CSV, identifiants en texte, jointures, visibilité et ordre numérique', () => {
  const sequences = readCsv('Sequences', '\uFEFFid,niveau,titre,ordre,visible\r\n001,5e,"Ouvrir, fermer",10,oui\r\n002,5ème,"Un ""objet""\ntechnique",2,\r\nsecret,3e,Masquée,1, NON \r\n')
  const seances = readCsv('Seances', 'id,sequence_id,titre,fiche_eleve_url,ordre\na,001,A,,10\nb,001,B,https://drive.google.com/test,2\nc,secret,C,,1\nd,inconnue,D,,1')
  const fiches = readCsv('Fiches', 'id,sequence_id,nom,pdf_url,ordre\nfiche,002,Nom,fiches/exemple.pdf,1\nprive,secret,Cachée,https://drive.google.com/test,2')
  const joined = joinSheets(sequences, seances, fiches)
  assert.deepEqual(joined.map(s => s.id), ['002','001'])
  assert.equal(joined[0].title, 'Un "objet"\ntechnique')
  assert.deepEqual(joined[0].knowledge.map(f => f.id), ['fiche'])
  assert.equal(joined[0].knowledge[0].pdf, 'fiches/exemple.pdf')
  assert.equal(joined[0].knowledge[0].sessionNumber, null)
  assert.deepEqual(joined[1].sessions.map(s => s.id), ['b','a'])
  assert.equal(joined[1].sessions[1].worksheet, null)
  assert.deepEqual(joined[1].knowledge, [])
})

test('les compétences sont séparées par ligne ou par barre verticale dans la colonne dédiée ou la description', () => {
  const rows = readCsv('Sequences', [
    'id,niveau,titre,description,Compétences',
    'a,5e,A,"Observer\r\nTester |  | Mesurer",',
    'b,4e,B,Description générale,"Comparer|\n Justifier "',
    'c,3e,C,,',
  ].join('\r\n'))
  const joined = joinSheets(rows, [], [])
  assert.deepEqual(joined.map(sequence => sequence.skills), [
    ['Observer', 'Tester', 'Mesurer'], ['Comparer', 'Justifier'], [],
  ])
  assert.equal(joined[1].description, 'Description générale')
  assert.deepEqual(joinSheets([{ ...rows[2], competences: 'Décider' }], [], [])[0].skills, ['Décider'])
})

test('chaque fiche reprend le numéro de sa séance dans la liste triée de sa séquence', () => {
  const sequences = readCsv('Sequences', 'id,niveau,titre\nA,5e,A\nB,4e,B')
  const sessions = readCsv('Seances', [
    'id,sequence_id,titre,fiche_eleve_url,ordre',
    's1,A,Observer,,20',
    's2,B,Comparer,,1',
    's3,A,Préparer,,10',
  ].join('\n'))
  const files = readCsv('Fiches', [
    'id,sequence_id,seance_id,nom,pdf_url',
    'f1,A,s1,Fiche liée,fiches/a.pdf',
    'f2,A,,Fiche indépendante,fiches/b.pdf',
    'f3,A,s2,Autre séquence,fiches/c.pdf',
    'f4,A,inconnue,Séance introuvable,fiches/d.pdf',
    'f5,A,s3,Préparation,fiches/e.pdf',
    'f6,A,s1,Autre fiche de la même séance,fiches/f.pdf',
  ].join('\n'))
  const [sequence] = joinSheets(sequences, sessions, files)
  assert.deepEqual(sequence.sessions.map(session => session.id), ['s3', 's1'])
  assert.deepEqual(sequence.knowledge.map(file => file.sessionNumber), [2, null, null, null, 1, 2])
  assert.deepEqual(sequence.knowledge.map(file => file.pdf), files.map(row => row.pdf_url))
})

test('un CSV vide avec en-têtes est valide et une page HTML est rejetée', () => {
  assert.deepEqual(readCsv('Fiches', 'id,sequence_id,nom,pdf_url\r\n'), [])
  assert.throws(() => readCsv('Fiches', '<html>Connexion</html>'), /Fiches.*colonnes/)
  assert.throws(() => readCsv('Sequences', 'id,niveau,titre\n1,5e,"inachevé'), /mal formée/)
})

test('les titres de feuille et lignes vides avant les en-têtes sont ignorés', () => {
  const before = 'PORTAIL TECHNOLOGIE - Séquences,,,\r\n,,,\r\n'
  const csv = ' ID ,Niveau,titre,description\r\nseq_01,5e,Réseau,"Deux lignes\r\navec virgule, ici"'
  assert.deepEqual(readCsv('Sequences', before + csv), readCsv('Sequences', csv))
  assert.equal(readCsv('Sequences', before + csv).length, 1)
})

test('les trois requêtes commencent avant la première réponse', async t => {
  const replies = new Map()
  t.mock.method(globalThis, 'fetch', url => new Promise(resolve => replies.set(url, resolve)))
  const pending = loadSequences({ Sequences: 'a', Seances: 'b', Fiches: 'c' }, new AbortController().signal)
  assert.deepEqual([...replies.keys()], ['a','b','c'])
  replies.get('c')(new Response('id,sequence_id,nom,pdf_url\nf,1,Fiche,https://drive.google.com/example'))
  replies.get('b')(new Response('id,sequence_id,titre,fiche_eleve_url'))
  replies.get('a')(new Response('id,niveau,titre\n1,5e,Séquence'))
  const result = await pending
  assert.equal(result[0].knowledge[0].id, 'f')
  assert.equal(result[0].knowledge[0].pdf, 'https://drive.google.com/example')
})

test('une feuille inaccessible produit une erreur identifiable', async t => {
  t.mock.method(globalThis, 'fetch', async url => new Response('', { status: 403 }))
  await assert.rejects(loadSequences({ Sequences: 'a', Seances: 'b', Fiches: 'c' }, new AbortController().signal), /Sequences.*403/)
})
