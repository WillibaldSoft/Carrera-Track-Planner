# Planificateur de circuit Carrera

[Deutsch](README.de.md) · [English](README.md) · **Français**

Dessinez votre circuit Carrera dans la pièce, vérifiez la visibilité depuis le poste de pilotage et imprimez le plan de montage à taille réelle.

[![Télécharger · Windows  ·  EXE](docs/downloads/windows.svg)](https://github.com/WillibaldSoft/Carrera-Track-Planner/releases/download/v1.9.0/Carrera-Track-Planner-1.9.0-Windows-x64-Setup.exe) [![Télécharger · Linux  ·  DEB](docs/downloads/linux.svg)](https://github.com/WillibaldSoft/Carrera-Track-Planner/releases/download/v1.9.0/racehubos-track-planner_1.9.0_amd64.deb) [![Télécharger · RaceHubOS  ·  JSON](docs/downloads/addon.svg)](https://github.com/WillibaldSoft/Carrera-Track-Planner/releases/download/v1.9.0/track-planner.racehub-addon.json)

[![Le Fröhlichring en vue pilote 3D](docs/screenshots/v1.9.0/fr/perspective.jpg)](docs/screenshots/v1.9.0/fr/perspective.jpg)

## Télécharger · 1.9.0

| Version autonome · Windows x64 | Version autonome · Linux amd64 | Pour RaceHubOS |
| :--- | :--- | :--- |
| [**↓ Installer sous Windows (.exe)**](https://github.com/WillibaldSoft/Carrera-Track-Planner/releases/download/v1.9.0/Carrera-Track-Planner-1.9.0-Windows-x64-Setup.exe) | [**↓ Paquet Linux (.deb)**](https://github.com/WillibaldSoft/Carrera-Track-Planner/releases/download/v1.9.0/racehubos-track-planner_1.9.0_amd64.deb) | [**↓ Télécharger le module (.json)**](https://github.com/WillibaldSoft/Carrera-Track-Planner/releases/download/v1.9.0/track-planner.racehub-addon.json) |

**Version autonome.** La version autonome fonctionne hors ligne et conserve les circuits et le stock sur votre ordinateur. Lancez le fichier EXE sous Windows ou ouvrez le paquet DEB avec le gestionnaire de logiciels de Debian, Ubuntu ou Linux Mint.

**Pour RaceHubOS.** Pour une installation compatible de RaceHubOS, utilisez le fichier `track-planner.racehub-addon.json`. Le transfert des secteurs reste expérimental.

Versions portables · [Windows x64 ZIP](https://github.com/WillibaldSoft/Carrera-Track-Planner/releases/download/v1.9.0/RaceHubOS-Streckenplaner-Windows-x64.zip) · [Linux x64 TAR.GZ](https://github.com/WillibaldSoft/Carrera-Track-Planner/releases/download/v1.9.0/RaceHubOS-Streckenplaner-Linux-x64.tar.gz)

[Installation et import](docs/DIRECT-INSTALLERS.fr.md) · [Sommes de contrôle](https://github.com/WillibaldSoft/Carrera-Track-Planner/releases/download/v1.9.0/SHA256SUMS) · [Tous les téléchargements](https://github.com/WillibaldSoft/Carrera-Track-Planner/releases/tag/v1.9.0)

## De la pièce au premier tour

1. **Définissez la pièce.** Choisissez une pièce enregistrée ou dessinez-en une nouvelle. Ajoutez les renfoncements et excluez les zones occupées par une cheminée ou un autre obstacle. La recherche de circuits tient compte de ces contours.
2. **Construisez le circuit.** Gardez la Control Unit en place. Posez la ligne de départ, les aiguillages et les deux postes de ravitaillement séparément ou utilisez l’assistant des stands. Faites glisser la souris sur les flèches latérales pour ajouter ou retirer plusieurs bordures en un geste.
3. **Fermez le circuit.** Sélectionnez deux extrémités libres au même niveau. Vérifiez l’aperçu et les pièces manquantes avant de valider. La recherche combine jusqu’à quatre droites, fractions de droite ou courbes plates.
4. **Comparez les variantes.** Enregistrez une version, modifiez le tracé et comparez les deux plans côte à côte. Indiquez le prix des pièces manquantes dans la liste de courses.

**Modifiez les rails.** Le rail choisi suit le pointeur. Accrochez-le à une extrémité ou placez-le au centre pour remplacer un rail. La pose répétée garde la pièce sélectionnée. Utilisez Ctrl + molette pour zoomer et Échap pour quitter la pose.

### Importer un circuit existant

Ouvrez **Fichiers → Autorennbahnplaner → Importer**, choisissez un fichier `.trk` et vérifiez le tracé. Nommez le circuit, enregistrez-le et exportez une sauvegarde JSON.

L’import prend en charge le format texte Digital 132 connu. Des tronçons supplémentaires, des hauteurs ou des détails des stands peuvent manquer. La compatibilité avec toutes les variantes d’Autorennbahnplaner 2.0 reste à confirmer. Les plans Softyroyal compatibles sont également acceptés.

## Galerie de captures

Cliquez sur une image pour l’afficher en pleine résolution.

| Choisir les rails dans le catalogue | Prévisualiser la fermeture du circuit |
| :--- | :--- |
| [![Choisir les rails dans le catalogue](docs/screenshots/v1.9.0/fr/editor.jpg)](docs/screenshots/v1.9.0/fr/editor.jpg) | [![Prévisualiser la fermeture du circuit](docs/screenshots/v1.9.0/fr/gap.jpg)](docs/screenshots/v1.9.0/fr/gap.jpg) |

| Comparer deux versions du tracé | Repérer les rails masqués depuis le poste de pilotage |
| :--- | :--- |
| [![Comparer deux versions du tracé](docs/screenshots/v1.9.0/fr/history.jpg)](docs/screenshots/v1.9.0/fr/history.jpg) | [![Repérer les rails masqués depuis le poste de pilotage](docs/screenshots/v1.9.0/fr/visibility.jpg)](docs/screenshots/v1.9.0/fr/visibility.jpg) |

| Placer les alimentations et les secteurs | Vérifier les pentes et les hauteurs libres |
| :--- | :--- |
| [![Placer les alimentations et les secteurs](docs/screenshots/v1.9.0/fr/wiring.jpg)](docs/screenshots/v1.9.0/fr/wiring.jpg) | [![Vérifier les pentes et les hauteurs libres](docs/screenshots/v1.9.0/fr/profile.jpg)](docs/screenshots/v1.9.0/fr/profile.jpg) |

| Consulter les étapes de montage | Aligner les feuilles avec les repères de coupe |
| :--- | :--- |
| [![Consulter les étapes de montage](docs/screenshots/v1.9.0/fr/book.jpg)](docs/screenshots/v1.9.0/fr/book.jpg) | [![Aligner les feuilles avec les repères de coupe](docs/screenshots/v1.9.0/fr/scale.jpg)](docs/screenshots/v1.9.0/fr/scale.jpg) |

## Du poste de pilotage au montage

**3D et visibilité.** Réglez la position et la hauteur des yeux. Le contrôle de visibilité indique en rouge les centres de rails masqués. Choisissez une voie et une vitesse pour parcourir le circuit ou mémorisez un angle de vue pour l’impression.

**Technique.** Contrôlez les rampes et les hauteurs libres sur le profil altimétrique. Placez les capteurs, les secteurs et les alimentations. Le schéma de câblage ne permet pas de valider le fonctionnement électrique.

**Impression.** Le guide de montage réunit les niveaux, la liste des pièces et les étapes numérotées. Pour des gabarits à taille réelle, imprimez en A4 ou A3 à 100 % sans ajustement automatique. Mesurez la ligne témoin de 100 mm avant d’assembler les feuilles.

**Enregistrez et exportez.** Déplacez les étiquettes de hauteur sur le plan. Leur position est conservée à l’impression et dans les exports PDF vectoriel, PNG et SVG.

## Guides

[Conception et impression](docs/PLANNING-1.7-1.9.fr.md) · [Contours de la pièce](docs/ROOM-FOOTPRINT.fr.md) · [Stands et alignement parallèle](docs/CU-PIT-PARALLEL.fr.md) · [Accessoires](docs/AUTOMATIC-ACCESSORIES.fr.md) · [Mises à jour et restauration](docs/UPDATES.fr.md) · [Galerie en pleine résolution](docs/RELEASE-1.9.0.fr.md)

<details>
<summary>Lancer depuis les sources</summary>

Utilisez Node.js 22.13 ou une version ultérieure et npm dans le dossier du projet. L’application locale s’ouvre sur http://127.0.0.1:3180. Laissez le terminal ouvert.

```sh
npm ci
npm test
npm run build
npm start
```

Tests du navigateur et captures d’écran

```sh
npx playwright install chromium
npm run test:browser
npm run screenshots -- release-1.9.0
```

</details>

## Intégration et licence

L’interface proposée pour le tracé et les secteurs reste à confirmer officiellement. La version autonome fonctionne sans serveur RaceHubOS.

[Revue technique](docs/REVIEW.fr.md) · [Interface proposée](addons/track-planner/integration/proposal.json) · [Exemple de transfert](addons/track-planner/integration/layout-handoff.example.json) · [Sources et licences](PROVENANCE.json)

[AGPL-3.0-only](LICENSE) · [NOTICE](NOTICE) · [GitHub Releases](https://github.com/WillibaldSoft/Carrera-Track-Planner/releases)
