// Chemins relatifs à public/. L'ordre de cette liste est celui des cartes.
export const tools = [
  {
    id: 'sos-numerique',
    name: 'SOS Numérique',
    description: 'Un assistant pour résoudre rapidement les problèmes informatiques courants.',
    compactDescription: 'Résous les problèmes informatiques courants.',
    image: 'outils/FAQ/apercu.webp',
    imageAlt: 'Un robot à micro-casque devant une bulle avec un point d’interrogation.',
    src: 'outils/FAQ/index.html',
    sandbox: 'allow-scripts allow-popups allow-popups-to-escape-sandbox',
  },
  {
    id: 'clavier-souris',
    name: 'Clavier et souris',
    description: 'Apprends à utiliser efficacement le clavier et la souris (5e et 4e).',
    image: 'outils/clavier-souris/apercu.webp',
    imageAlt: 'Des mains sur un clavier, une souris à droite et les touches AZERTY à l’écran.',
    src: 'outils/clavier-souris/index.html',
    // L’atelier enregistre les étoiles de l’élève dans le stockage local.
    sandbox: 'allow-scripts allow-same-origin',
  },
  {
    id: 'rubiks-cube',
    name: 'Rubik’s Cube 3D',
    description: 'Entraîne-toi à observer et à appliquer des algorithmes pour résoudre le cube.',
    compactDescription: 'Applique des algorithmes pour résoudre le cube.',
    image: 'outils/rubiks-cube/apercu.webp',
    imageAlt: 'Un cube 3 × 3 aux faces jaune, bleue et rouge, accompagné d’une flèche de rotation.',
    src: 'outils/rubiks-cube/index.html',
  },
]
