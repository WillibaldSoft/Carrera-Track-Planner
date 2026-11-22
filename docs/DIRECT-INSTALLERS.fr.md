# Installation directe de la version autonome 1.6.0

- Windows x64 : télécharger puis lancer `Carrera-Track-Planner-1.6.0-Windows-x64-Setup.exe`. L’assistant installe le planificateur complet et son runtime pour l’utilisateur courant, crée les raccourcis du bureau/menu Démarrer et enregistre un désinstalleur. Fermer le planificateur avant de réinstaller. Les circuits enregistrés sont conservés lors de la désinstallation.
- Debian/Ubuntu amd64 : télécharger `racehubos-track-planner_1.6.0_amd64.deb`, l’ouvrir avec le gestionnaire de logiciels/paquets puis lancer le planificateur depuis le menu. Autre méthode : `sudo apt install ./racehubos-track-planner_1.6.0_amd64.deb`. Ce paquet ne couvre pas les autres formats Linux ni ARM.

## Import Autorennbahnplaner .trk

Les deux paquets autonomes complets incluent l’import. Dans **Fichiers → Autorennbahnplaner → Importer**, choisir le fichier `.trk`, puis enregistrer le circuit importé sous un nom. Utiliser le format JSON natif pour poursuivre l’édition.

La structure textuelle Digital 132 connue avec `Bahnsystem=Digital 132`, `teile_Typ_1` et `ItemNumber_1` est prise en charge. Sans extension du planificateur, les rails principaux reconnus du premier tronçon sont importés. Les autres tronçons, données particulières des stands/accessoires et hauteurs peuvent manquer selon la variante TRK. Les pièces inconnues ou autres formats peuvent être refusés. La compatibilité complète avec toutes les versions d’Autorennbahnplaner, notamment 2.0, n’est pas établie. Les tests des paquets importent des données Digital 132 natives sans extension RaceHubOS et vérifient l’enregistrement.

Sources de l’application : tag `v1.6.0`. Sources supplémentaires de l’installateur : `scripts/windows` et `scripts/build-windows-installer.py`. L’installateur ne possède pas de certificat commercial de signature de code.
