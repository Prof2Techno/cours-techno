# Cours de Techno

Application de technologie pour les classes de cinquième, quatrième et troisième. Le projet utilise React, Vite, Tailwind CSS et Lucide React. Les polices, les illustrations, les fiches de connaissances et l’atelier HTML sont inclus dans le projet.

## Lancer le projet

Avec Node.js 22 ou 24 et npm, depuis le dossier qui contient `package.json` :

```sh
npm install
npm run dev
```

Ouvrez l’adresse affichée par Vite. Pour utiliser les versions exactes du verrou fourni avec pnpm 11.25.0 :

```sh
pnpm install --frozen-lockfile
pnpm dev
```

## Construire et héberger

```sh
npm run build
npm run preview
```

Le dossier `dist/` contient la version prête à héberger sur un serveur HTTP statique. L’archive livrée contient aussi une version déjà compilée. Pour la tester avec Python, exécutez `python -m http.server 8000 --directory dist`, puis ouvrez `http://localhost:8000`. La navigation par fragment permet de partager une séquence ou un onglet et de recharger une page sur un hébergement statique.

## Connecter les trois feuilles Google Sheets

1. Créez trois onglets dans un classeur Google Sheets. Les fichiers `exemples/Sequences.csv`, `exemples/Seances.csv` et `exemples/Fiches.csv` sont prêts à importer, chacun dans son onglet. Ils reprennent les six séquences du projet précédent.
2. Dans **Fichier → Partager → Publier sur le Web**, sélectionnez chaque onglet et le format CSV. Copiez son URL de publication. Les modifications d’une feuille publiée peuvent prendre quelques minutes à apparaître. [Aide Google Sheets](https://support.google.com/docs/answer/183965?hl=fr)
3. Les trois URL du classeur sont renseignées dans `public/config/sheets.js`, aux clés `Sequences`, `Seances` et `Fiches`. Pour changer de classeur, remplacez ces liens par ceux des nouveaux onglets publiés. Utilisez des liens de lecture pour les documents destinés aux élèves.
4. Lancez Vite ou publiez la nouvelle version. Sur un hébergement statique où vous gérez directement les fichiers, vous pouvez également mettre à jour `dist/config/sheets.js` sur le serveur sans recompiler. Conservez les mêmes URL dans le fichier source pour les futures compilations.

À chaque ouverture ou rechargement du portail, le hook `src/hooks/useSequences.js` récupère les trois CSV en parallèle. Il fournit les séquences avec leurs séances et leurs fiches triées, ainsi que l’état du chargement, l’erreur éventuelle et la fonction de nouvel essai. Les exemples du dossier `exemples/` servent à initialiser le classeur. Les cours affichés proviennent exclusivement des URL configurées. La boîte à outils reste disponible même si la connexion aux feuilles échoue.

### Colonnes

| Onglet | En-têtes |
| --- | --- |
| Sequences | `id, niveau, titre, description, couleur, statut, ordre, date_debut, date_fin, visible, notes` |
| Seances | `id, sequence_id, titre, fiche_eleve_url, ordre, duree_min, notes` |
| Fiches | `id, sequence_id, seance_id, nom, pdf_url, ordre, notes` |

- Donnez à chaque séquence un `id` unique pour tout le classeur. Recopiez-le à l’identique dans `sequence_id` pour chaque séance et fiche associée. Gardez les identifiants en texte brut pour conserver les zéros initiaux. Donnez aussi un identifiant à chaque séance et fiche.
- Dans Sequences, séparez les compétences par un saut de ligne ou par `|` dans la description. Une colonne facultative `competences` ou `compétences` permet de fournir une liste distincte de la description. Une cellule dédiée vide utilise la description.
- Dans Fiches, renseignez `seance_id` avec l’identifiant d’une séance de la même séquence. La carte affiche « Séance 1 », « Séance 2 », etc. au-dessus du nom de la fiche, selon la position dans l’onglet Séances. Si la colonne est absente, la cellule vide ou la séance introuvable, la carte commence par le nom de la fiche.
- Utilisez les niveaux `5e`, `4e` ou `3e`. La couleur accepte un code hexadécimal, par exemple `#10B981`. Une valeur vide utilise la couleur du niveau.
- `ordre` détermine le tri numérique dans chaque liste. Les valeurs vides viennent après les valeurs numériques. Les égalités conservent l’ordre de la feuille.
- `visible=non` masque la séquence, ses séances et ses fiches, y compris via son lien direct. Les valeurs sont nettoyées des espaces. La comparaison de visibilité ignore la casse. Les cellules `notes` restent absentes de l’interface élève. Leur contenu, comme celui des lignes masquées, reste lisible par les personnes ayant accès au CSV publié.
- Pour les fiches, utilisez une URL de consultation Drive ou un lien HTTPS direct. Les exemples utilisent aussi les fichiers du projet, par exemple `fiches/fonctions-techniques.pdf`.
- Les colonnes facultatives `objectif`, `ressource_nom` et `ressource_url` dans Seances permettent de conserver les objectifs de séance et l’onglet Ressources des exemples. Les trois feuilles fonctionnent aussi avec les seuls en-têtes du tableau.

### Statuts

Les valeurs explicites `passe`, `en_cours` et `a_venir` ont priorité. Si la cellule est vide ou contient une autre valeur, le portail compare les dates au jour local du navigateur.

| Condition | Badge |
| --- | --- |
| La date de fin précède aujourd’hui | Déjà traité |
| Aujourd’hui est compris entre le début et la fin, bornes incluses | En cours |
| Le début se situe après aujourd’hui | À venir |
| Les données ne permettent pas de conclure | À venir |

Les dates acceptent les formats `AAAA-MM-JJ` et `JJ/MM/AAAA`. Les statuts sont réévalués au changement de jour, même si la page reste ouverte. Les séquences passées restent consultables.

## Ajouter une mini-application

1. Placez le fichier HTML, ses éventuels fichiers associés et sa vignette dans `public/outils/mon-outil/`.
2. Ajoutez une entrée dans `src/config/tools.js`. L’ordre du tableau détermine celui des cartes.
3. Recompilez le projet pour publier la nouvelle carte.

```json
{
  "id": "mon-outil",
  "name": "Mon nouvel outil",
  "description": "Objectif de l’exercice pour les élèves.",
  "image": "outils/mon-outil/apercu.webp",
  "src": "outils/mon-outil/index.html"
}
```

Le bouton « Explorer » charge l’application dans une fenêtre modale. « Plein écran » agrandit le lecteur. « Fermer » ramène à la grille et décharge l’application. Les trois entrées HTML sont `public/outils/FAQ/index.html`, `public/outils/clavier-souris/index.html` et `public/outils/rubiks-cube/index.html`.

Par défaut, l’iframe autorise les scripts. Le champ facultatif `sandbox` permet d’adapter les permissions à une application de confiance. SOS Numérique peut ouvrir ses liens d’aide dans un nouvel onglet. L’atelier clavier-souris accède au stockage local pour mémoriser la progression.

## Contenu des exemples

Les exemples CSV comprennent six séquences, douze séances et six fiches de connaissances originales. Les deux séances d’une séquence utilisent un même support élève publié par l’enseignant. Les liens Drive et les autorisations dépendent de leurs auteurs. Remplacez-les par vos propres liens de consultation pour votre classe.

Les supports de cinquième et de quatrième proviennent du site de l’enseignant. [Leblanc Techno](https://sites.google.com/view/leblanc-techno/la-technologie)

Le défi robotique de troisième est référencé dans le projet de l’académie de Toulouse. [Document de synthèse du projet](https://pedagogie.ac-toulouse.fr/mathematiques/sites/default/files/enseigner/traam/traam_16-17/traam_maths_techno_toulouse_-_document_de_synthese_0.pdf)

Le projet de présentation du stage est publié par Patrick Richard au collège Emmanuel-de-Martonne. [Mon stage en 180 secondes](https://www.patrickrichard.eu/sections.php?artid=117&op=viewarticle)

Les illustrations de `public/images/` ont été créées avec ImageGen. Elles représentent un poste informatique, un robot mobile, une maquette d’énergie renouvelable et un bras robotisé.
