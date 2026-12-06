export const cardColors = {
  green: { color: '#10B981', ink: '#09684f' },
  blue: { color: '#0EA5E9', ink: '#075f90' },
  orange: { color: '#c2622d', ink: '#a1491f' },
}

export const levels = [
  {
    "id": "5e",
    "grade": "5",
    "name": "Cinquième",
    ...cardColors.green,
    "description": "Découvre les objets techniques et comprends leur fonctionnement.",
    "image": "images/cinquieme.webp",
    "alt": "Petit robot à roues avec deux capteurs à ultrasons"
  },
  {
    "id": "4e",
    "grade": "4",
    "name": "Quatrième",
    ...cardColors.blue,
    "description": "Explore les systèmes techniques, leurs évolutions et leurs automatismes.",
    "image": "images/quatrieme.webp",
    "alt": "Maquette d’éolienne et de panneau photovoltaïque"
  },
  {
    "id": "3e",
    "grade": "3",
    "name": "Troisième",
    ...cardColors.orange,
    "description": "Conçois, programme et donne vie à tes projets technologiques.",
    "image": "images/troisieme.webp",
    "alt": "Bras robotisé articulé avec une pince"
  }
]
