# Planificateur de circuit Carrera

[Deutsch](README.de.md) · [English](README.md) · **Français**

[1.9.0 · Tracé, vue pilote et guide de montage](docs/RELEASE-1.9.0.fr.md)

[1.6.0 · Pose à la souris et bordures](docs/RELEASE-1.6.0.fr.md)
[1.5.1 · Position des capteurs et marquages](docs/RELEASE-1.5.1.fr.md)
[1.5.0 · Navigation et stands](docs/RELEASE-1.5.0.fr.md)
[1.4.0 · Gradients & direct updates](docs/RELEASE-1.4.0.fr.md)
[1.3.0 · 3D ramps](docs/RELEASE-1.3.0.fr.md)
[1.2.0 · Updates](docs/RELEASE-1.2.0.fr.md) · [Guide](docs/UPDATES.fr.md)
[1.1.6 · Ebenen-Checkboxen / Layer checkboxes / Cases par calque](docs/RELEASE-1.1.6.fr.md)
[1.1.5 · Ebenen ausblenden / Layer visibility / Visibilité des calques](docs/RELEASE-1.1.5.fr.md)
[1.1.4 · Randstreifen / Shoulders / Bordures](docs/RELEASE-1.1.4.fr.md)
Planificateur Carrera indépendant, prêt à être examiné pour la future intégration à RaceHubOS. Il possède son propre historique Git, fichier de verrouillage et stockage local. Aucun backend ni base de données RaceHubOS n’est nécessaire.

## Installateurs autonomes directs 1.9.0

[Windows x64 Setup.exe](https://github.com/WillibaldSoft/Carrera-Track-Planner/releases/download/v1.9.0/Carrera-Track-Planner-1.9.0-Windows-x64-Setup.exe) · [Debian/Ubuntu amd64 .deb](https://github.com/WillibaldSoft/Carrera-Track-Planner/releases/download/v1.9.0/racehubos-track-planner_1.9.0_amd64.deb)

Les deux versions complètes incluent l’import `.trk` : Fichiers → Autorennbahnplaner → Importer. [Installation, procédure d’import et limites](docs/DIRECT-INSTALLERS.fr.md). Le setup Windows est publié après les vérifications natives d’installation/désinstallation et les tests `.trk` des paquets.

## Démarrer

Prérequis : **Node 22.13+** et npm.

```sh
npm ci
npm test
npx playwright install chromium
npm run test:browser
npm run screenshots
npm run build
npm start
```

Le lanceur ouvre `http://127.0.0.1:3180` et écoute uniquement en local. Garder le terminal ouvert pendant l’utilisation. Circuits et inventaire sont enregistrés dans le stockage propre au planificateur, pas dans la base RaceHubOS.

## Fonctions

- Maintenir une flèche latérale et glisser sur les suivantes : la première fixe le mode ajouter/retirer ; les passages répétés ne basculent pas les pièces. Relâcher valide un seul pas d’annulation ; Échap ou la perte de focus annule le geste.

- Survoler un rail affiche quatre flèches de taille visible inchangée, avec une zone de clic invisible élargie. Survoler une flèche affiche l’aperçu ; cliquer ajoute la pièce : ajouter la même pièce dans les deux sens ou une bordure à gauche/droite. Les raccords occupés sont désactivés ; annuler/rétablir reste disponible. Les flèches latérales ajoutent/retirent les bordures avec aperçu, embouts compris (moins rouge pour retirer). Les flèches des rails voisins raccordés sont accessibles directement, sans repasser au centre du rail. Les pièces du catalogue suivent la souris pour raccorder ou remplacer au centre ; Échap annule. Ctrl + molette / Page haut/bas zoome.
- Départ/arrivée et Control Unit avec deux postes de ravitaillement parallèles ; assistant des stands et modèles d’ensembles.
- Métadonnées d’installation AKS et repères facultatifs.
- Pose multiple, remplacement direct depuis le catalogue avec adaptation de la section suivante et séparation réglable.
- Raccordement de deux sections sélectionnées par leurs extrémités libres choisies ; annuler/rétablir.
- Zone de dessin fixe et panneaux défilant séparément ; allemand, anglais, français et thèmes Système/Clair/Sombre.
- Échange JSON natif, variantes Softyroyal/TRK prises en charge, export d’images, inventaire et vérification géométrique du montage.
- Recherche adaptée à la pièce, accessoires automatiques et barre centrale.
- Hauteurs 3D enregistrées, rampes douces réglables et étiquettes 2D déplaçables.
- PDF vectoriel avec polices intégrées ; impression, PNG et SVG conservent les positions manuelles.

En placement libre, les stands bloquent les bordures uniquement en cas de chevauchement réel au même niveau ; les anciens indices d’entrée/sortie ne réservent pas les rails détachés.

## Intégration à examiner par Anselme

L’**interface officielle des plugins reste à définir**. Anselme prend en charge le téléchargement, le lancement, les autorisations et les modules côté RaceHubOS. Aucun nouveau correctif du cœur hôte n’est nécessaire pour compiler ou utiliser le planificateur autonome.

L’ancien protocole iframe expérimental est isolé dans un adaptateur remplaçable. Le transfert du circuit et des secteurs est une proposition du planificateur, avec géométrie, longueurs des voies et ancrages de secteurs facultatifs. Ce n’est ni un contrat officiel de l’hôte ni une association automatique au matériel.

[Guide de revue](docs/REVIEW.fr.md) · [Proposition de capacités](addons/track-planner/integration/proposal.json) · [Exemple circuit/secteurs](addons/track-planner/integration/layout-handoff.example.json) · [Notes d’intégration](docs/TRACK-PLANNER-INTEGRATION-20261106.md)

## Captures et vérifications

[Galerie française : les 24 vues](docs/TRACK-PLANNER-GALLERY.fr.md) · [Les trois galeries](docs/TRACK-PLANNER-GALLERY.md)

![Planificateur avec sections raccordées](docs/screenshots/track-planner/fr/18-joined-sections.png)

156 captures PNG localisées avec manifestes SHA-256, issues de 18 scénarios. Inclus : 115 cas unitaires dans seize fichiers et 89 cas navigateur. La validation contrôle aussi les PDF vectoriels et l’ancien parseur hôte réellement installé. Les suggestions automatiques de fermeture et l’API officielle restent à réaliser.

## Sources et licence

AGPL-3.0-only. Les sources UI et géométriques RaceHubOS nécessaires sont fournies avec leur licence sous `vendor/racehubos`. [PROVENANCE.json](PROVENANCE.json) conserve les origines et empreintes. Les boutons shadcn/ui et variables de thème RaceHubOS sont réutilisés ; le dessin des rails est conservé.


[CU fixe, éléments des stands et alignement parallèle](docs/CU-PIT-PARALLEL.fr.md)


[Contour de la pièce et choix du local en premier](docs/ROOM-FOOTPRINT.fr.md)


[CU, départ/arrivée et ravitaillement](docs/UNIT-APPEARANCE.md)


[Accessoires automatiques et barre d’outils centrale](docs/AUTOMATIC-ACCESSORIES.fr.md)

[Vue 3D dans la pièce](docs/ROOM-3D.fr.md) — 150 mm de passage libre, aperçu local.

[Version 1.1.0](docs/RELEASE-1.1.0.fr.md)

[Version 1.1.1](docs/RELEASE-1.1.1.fr.md)

[Version 1.1.2](docs/RELEASE-1.1.2.fr.md)

[Version 1.1.3](docs/RELEASE-1.1.3.fr.md)
