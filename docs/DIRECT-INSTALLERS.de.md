# Standalone 1.6.0 direkt installieren

- Windows x64: `Carrera-Track-Planner-1.6.0-Windows-x64-Setup.exe` herunterladen und starten. Der Assistent installiert den vollständigen Planer samt Laufzeit für den aktuellen Benutzer, legt Startmenü- und Desktop-Verknüpfungen an und bietet eine Deinstallation über Windows an. Vor einem erneuten Installieren den laufenden Planer schließen. Die gespeicherten Bahnen werden nicht deinstalliert.
- Debian/Ubuntu amd64: `racehubos-track-planner_1.6.0_amd64.deb` herunterladen und mit der Software-/Paketverwaltung öffnen. Danach „RaceHubOS Streckenplaner“ im Anwendungsmenü starten. Alternativ: `sudo apt install ./racehubos-track-planner_1.6.0_amd64.deb`. Andere Linux-Paketformate oder ARM werden von diesem Paket nicht abgedeckt.

## Autorennbahnplaner: .trk importieren

Der Import ist in beiden vollständigen Standalone-Paketen enthalten. Unter **Dateien → Autorennbahnplaner → Importieren** die `.trk`-Datei wählen. Nach erfolgreichem Import erscheint die Bahn im Planer; mit einem Namen speichern. Zur weiteren Bearbeitung im nativen JSON-Format sichern.

Unterstützt ist die bekannte textbasierte Digital-132-TRK-Struktur mit `Bahnsystem=Digital 132`, `teile_Typ_1` und `ItemNumber_1`. Ohne eigene Planer-Erweiterung werden die unterstützten Hauptschienen des ersten Strangs übernommen. Separate Stränge, spezielle Boxengassen-/Zubehördaten und Höhen können je nach TRK-Variante fehlen. Unbekannte Teilbezeichnungen oder andere Formate können abgewiesen werden. Eine vollständige Kompatibilität aller Autorennbahnplaner-Versionen, insbesondere 2.0, ist nicht nachgewiesen. Der Pakettest prüft einen nativen Digital-132-Import ohne RaceHubOS-Erweiterung und das anschließende Speichern.

Anwendungsquellstand: Tag `v1.6.0`. Der zusätzliche Installer-Quellcode ist in `scripts/windows` und `scripts/build-windows-installer.py` verfügbar. Ein eventuell von Windows angezeigter Hinweis auf einen unbekannten Herausgeber bedeutet, dass kein kommerzielles Codesignatur-Zertifikat hinterlegt ist.
