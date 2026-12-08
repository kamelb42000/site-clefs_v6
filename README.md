# Site CLEFS — v6 « chaleureux et humain »

Dépôt séparé : github.com/kamelb42000/site-clefs_v6 — projet Vercel séparé : site-clefs-v6.

## Lancer
```bash
node serve.mjs 4190   # → http://localhost:4190
```

## Direction
- Couleurs vives du logo (vert `#46A04A`, bleu `#2C82C9`, soleil `#F7B23B`, corail `#EE7A5C`) sur fond blanc, avec des zones pastel (menthe, pêche, ciel).
- Formes rondes et organiques : photos découpées en « blob », vagues entre les sections, pastilles façon stickers, boutons arrondis.
- Typographie : Fredoka (titres, ronde et sympathique) + DM Sans (texte).
- Ton proche et convivial, sans faux témoignages ni chiffres inventés.
- Photos : recadrages de la scène du prospectus (`images/Prospetus.jpg`). À remplacer dès que possible par de vraies photos de l'équipe et des interventions.

## Fichiers
`index.html` (accueil), une page par onglet du menu (`services.html`, `association.html`, `rejoindre.html`, `contact.html`), une page par service (`debarras.html`, `demenagement.html`, `menage.html`, `petits-travaux.html`), `mentions-legales.html`, `confidentialite.html`, `assets/style.css`, `assets/script.js`.
Formulaire : même envoi Web3Forms que la v4.

## Pages générées
Les pages du menu et les pages service sont générées par `node build-pages.mjs` à partir de `index.html` (en-tête, pied de page, sections, illustrations). Les pages du menu reprennent les sections de l’accueil (tableau `MENU` du script) : relancer la commande après toute modification de l'en-tête ou du pied de page de l'accueil. Le contenu de chaque page est dans le tableau `SERVICES` du script. Le bouton « Demander un devis » ouvre `contact.html?service=…` (ou `?objet=benevole`, `don`, `partenariat`, `aide`), qui pré-remplit le formulaire.

Secteur d'intervention : la vallée du Gier (Saint-Chamond, Rive-de-Gier et communes voisines).

## À compléter
Mentions légales (siège, RNA, SIRET, responsable de publication, hébergeur).
