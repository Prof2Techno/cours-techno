// Les chemins sont relatifs à public/. L’ordre des entrées est celui du catalogue.
export const tools = [
  {
    id: 'sos-numerique',
    name: 'SOS Numérique',
    description: 'Un assistant pour résoudre rapidement les problèmes informatiques courants.',
    image: 'outils/FAQ/apercu.webp',
    src: 'outils/FAQ/',
    standalone: true,
    sandbox: 'allow-scripts allow-popups allow-popups-to-escape-sandbox',
  },
  {
    id: 'clavier-souris',
    name: 'Clavier et souris',
    description: 'Apprends à utiliser efficacement le clavier et la souris (5e et 4e).',
    image: 'outils/clavier-souris/apercu.webp',
    src: 'outils/clavier-souris/index.html',
    // La progression et les étoiles de cet atelier sont enregistrées dans le navigateur.
    sandbox: 'allow-scripts allow-same-origin',
  },
  {
    id: 'rubiks-cube',
    name: 'Rubik’s Cube 3D',
    description: 'Entraîne-toi à observer et à appliquer des algorithmes pour résoudre le cube.',
    image: 'outils/rubiks-cube/apercu.webp',
    src: 'outils/rubiks-cube/',
    standalone: true,
  },
]
