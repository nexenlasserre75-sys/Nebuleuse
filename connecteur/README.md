# Connecteur Mind

Relie le coffre de notes (dépôt GitHub privé) à Claude : chercher, lire, afficher les PDF et artefacts dans la conversation, enregistrer.

**Installation pas à pas : [ouvrir le guide](https://nexenlasserre75-sys.github.io/Nebuleuse/connecteur/guide.html)**

## Sécurité

- Sans la clé `CLE_MIND`, le connecteur refuse tout. S'il manque un réglage, il reste fermé.
- Les secrets `GITHUB_TOKEN` et `CLE_MIND` vivent dans Cloudflare, jamais dans ce dépôt.
- Le jeton GitHub ne donne accès qu'au dépôt du coffre.
- Aucun outil ne supprime de fichier, et chaque modification est un commit : on peut toujours revenir en arrière.
- Un artefact affiché est isolé et ne peut pas lire le reste du coffre.

## Rangement dans le coffre

- Artefact : `Fichiers/artefacts/<nom>/index.html`, avec sa fiche `Artefacts/<Titre>.md`
- PDF : `Fichiers/documents/<nom>.pdf`, avec une note dont la propriété `fichier` donne ce chemin
- Catalogue : `Fichiers/catalogue.json`

## Pour développer

`npm install`, puis `npm test` (le coffre est simulé). Code dans `src/`, bibliothèques d'affichage (pdf.js et marked) dans `public/`.
