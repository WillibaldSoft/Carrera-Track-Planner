# Carrera-Streckenplaner

**Deutsch** · [English](README.md) · [Français](README.fr.md)

Plane deine Carrera-Bahn im eigenen Raum, prüfe die Sicht vom Fahrerplatz und drucke den Aufbau maßstabsgetreu aus.

[![Herunterladen · Windows  ·  EXE](docs/downloads/windows.svg)](https://github.com/WillibaldSoft/Carrera-Track-Planner/releases/download/v1.9.0/Carrera-Track-Planner-1.9.0-Windows-x64-Setup.exe) [![Herunterladen · Linux  ·  DEB](docs/downloads/linux.svg)](https://github.com/WillibaldSoft/Carrera-Track-Planner/releases/download/v1.9.0/racehubos-track-planner_1.9.0_amd64.deb) [![Herunterladen · RaceHubOS  ·  JSON](docs/downloads/addon.svg)](https://github.com/WillibaldSoft/Carrera-Track-Planner/releases/download/v1.9.0/track-planner.racehub-addon.json)

[![Fahrerblick auf den Fröhlichring](docs/screenshots/v1.9.0/de/perspective.jpg)](docs/screenshots/v1.9.0/de/perspective.jpg)

## Herunterladen · 1.9.0

| Eigenständig · Windows x64 | Eigenständig · Linux amd64 | Für RaceHubOS |
| :--- | :--- | :--- |
| [**↓ Windows-Setup (.exe)**](https://github.com/WillibaldSoft/Carrera-Track-Planner/releases/download/v1.9.0/Carrera-Track-Planner-1.9.0-Windows-x64-Setup.exe) | [**↓ Linux-Paket (.deb)**](https://github.com/WillibaldSoft/Carrera-Track-Planner/releases/download/v1.9.0/racehubos-track-planner_1.9.0_amd64.deb) | [**↓ Add-on laden (.json)**](https://github.com/WillibaldSoft/Carrera-Track-Planner/releases/download/v1.9.0/track-planner.racehub-addon.json) |

**Eigenständig.** Die eigenständige Version läuft offline und speichert Bahnen und Teilebestand lokal. Unter Windows die EXE starten, unter Debian, Ubuntu oder Linux Mint das DEB-Paket mit der Paketverwaltung öffnen.

**RaceHubOS-Add-on.** Verwende `track-planner.racehub-addon.json` mit einer kompatiblen RaceHubOS-Installation. Die Übernahme von Sektoren ist experimentell.

Portable Versionen · [Windows x64 ZIP](https://github.com/WillibaldSoft/Carrera-Track-Planner/releases/download/v1.9.0/RaceHubOS-Streckenplaner-Windows-x64.zip) · [Linux x64 TAR.GZ](https://github.com/WillibaldSoft/Carrera-Track-Planner/releases/download/v1.9.0/RaceHubOS-Streckenplaner-Linux-x64.tar.gz)

[Installation und Import](docs/DIRECT-INSTALLERS.de.md) · [Prüfsummen](https://github.com/WillibaldSoft/Carrera-Track-Planner/releases/download/v1.9.0/SHA256SUMS) · [Alle Downloads](https://github.com/WillibaldSoft/Carrera-Track-Planner/releases/tag/v1.9.0)

## Vom Raum zur ersten Runde

1. **Raum festlegen.** Wähle einen gespeicherten Raum oder zeichne einen neuen. Ergänze Nischen und sperre Flächen wie einen Kamin. Die Streckensuche berücksichtigt diese Konturen.
2. **Bahn bauen.** Lege die Control Unit als festen Bezugspunkt. Setze Start/Ziel, Weichen und zwei Tankplätze einzeln oder nutze den Boxenassistenten. Ziehe bei gedrückter Maustaste über die Seitenpfeile, um mehrere Randstreifen in einem Schritt zu legen oder zu entfernen.
3. **Lücke schließen.** Wähle zwei offene Enden auf derselben Ebene. Prüfe den Vorschlag und die fehlenden Teile, bevor du ihn übernimmst. Die Suche kombiniert bis zu vier Geraden, Teilgeraden oder flache Kurven.
4. **Varianten vergleichen.** Sichere einen Stand, ändere die Bahn und vergleiche beide Entwürfe nebeneinander. In der Einkaufsliste kannst du Preise für fehlende Teile hinterlegen.

**Schienen bearbeiten.** Ein Katalogteil folgt der Maus. Am Ende rastet es ein, in der Mitte ersetzt es die Schiene. Mit „Mehrfachlegen“ bleibt das Teil für den nächsten Klick ausgewählt. Strg + Mausrad zoomt, Esc beendet die Platzierung.

### Bestehende Bahn importieren

Öffne **Dateien → Autorennbahnplaner → Importieren**, wähle deine `.trk`-Datei und prüfe die Strecke. Speichere sie unter einem Namen und exportiere eine JSON-Kopie zur Sicherung.

Der Import unterstützt das bekannte textbasierte Digital-132-Format. Weitere Stränge, Höhen und Boxendetails können fehlen. Die Kompatibilität mit allen Varianten von Autorennbahnplaner 2.0 ist offen. Unterstützte Softyroyal-Pläne lassen sich ebenfalls importieren.

## Bildergalerie

Klicke auf ein Bild für die volle Auflösung.

| Schienen im Katalog auswählen | Eine Lücke in der Vorschau schließen |
| :--- | :--- |
| [![Schienen im Katalog auswählen](docs/screenshots/v1.9.0/de/editor.jpg)](docs/screenshots/v1.9.0/de/editor.jpg) | [![Eine Lücke in der Vorschau schließen](docs/screenshots/v1.9.0/de/gap.jpg)](docs/screenshots/v1.9.0/de/gap.jpg) |

| Zwei Planstände vergleichen | Verdeckte Schienen vom Fahrerplatz erkennen |
| :--- | :--- |
| [![Zwei Planstände vergleichen](docs/screenshots/v1.9.0/de/history.jpg)](docs/screenshots/v1.9.0/de/history.jpg) | [![Verdeckte Schienen vom Fahrerplatz erkennen](docs/screenshots/v1.9.0/de/visibility.jpg)](docs/screenshots/v1.9.0/de/visibility.jpg) |

| Einspeisungen und Sektoren markieren | Steigungen und Durchfahrtshöhen prüfen |
| :--- | :--- |
| [![Einspeisungen und Sektoren markieren](docs/screenshots/v1.9.0/de/wiring.jpg)](docs/screenshots/v1.9.0/de/wiring.jpg) | [![Steigungen und Durchfahrtshöhen prüfen](docs/screenshots/v1.9.0/de/profile.jpg)](docs/screenshots/v1.9.0/de/profile.jpg) |

| Aufbauabschnitte im Planungsbuch ansehen | Druckbögen mit Schnittmarken ausrichten |
| :--- | :--- |
| [![Aufbauabschnitte im Planungsbuch ansehen](docs/screenshots/v1.9.0/de/book.jpg)](docs/screenshots/v1.9.0/de/book.jpg) | [![Druckbögen mit Schnittmarken ausrichten](docs/screenshots/v1.9.0/de/scale.jpg)](docs/screenshots/v1.9.0/de/scale.jpg) |

## Vom Fahrerplatz zum Aufbau

**3D und Sicht.** Stelle Augenhöhe und Fahrerplatz ein. Die Sichtprüfung markiert verdeckte Schienenmitten rot. Wähle Spur und Geschwindigkeit für die Streckenfahrt oder speichere einen Blickwinkel für den Druck.

**Technik.** Prüfe Rampen und lichte Höhen im Höhenprofil. Markiere Sensoren, Sektoren und Einspeisungen. Der Kabelplan ist schematisch und ersetzt keine elektrische Prüfung.

**Druck.** Das Planungsbuch enthält Ebenen, Stückliste und nummerierte Bauschritte. Für Schablonen im Maßstab 1:1 auf A4 oder A3 mit 100 % ohne Seitenanpassung drucken. Miss die 100-mm-Kontrolllinie vor dem Zusammenfügen nach.

**Speichern und exportieren.** Verschiebe Höhenangaben in der Zeichnung. Ihre Positionen bleiben beim Drucken und im Vektor-PDF, PNG und SVG erhalten.

## Anleitungen

[Planung und Druck](docs/PLANNING-1.7-1.9.de.md) · [Raumkonturen](docs/ROOM-FOOTPRINT.de.md) · [Boxengasse und paralleles Andocken](docs/CU-PIT-PARALLEL.de.md) · [Zubehör](docs/AUTOMATIC-ACCESSORIES.de.md) · [Updates und Wiederherstellung](docs/UPDATES.de.md) · [Bilder in voller Größe](docs/RELEASE-1.9.0.de.md)

<details>
<summary>Aus dem Quellcode starten</summary>

Mit Node.js ab 22.13 und npm im Projektordner ausführen. Die lokale Anwendung öffnet sich unter http://127.0.0.1:3180. Das Terminal geöffnet lassen.

```sh
npm ci
npm test
npm run build
npm start
```

Browserprüfungen und Screenshots

```sh
npx playwright install chromium
npm run test:browser
npm run screenshots -- release-1.9.0
```

</details>

## Integration und Lizenz

Die vorgeschlagene Schnittstelle für Layouts und Sektoren ist noch nicht offiziell bestätigt. Die eigenständige Version benötigt kein RaceHubOS-Backend.

[Technische Prüfung](docs/REVIEW.de.md) · [Schnittstellenvorschlag](addons/track-planner/integration/proposal.json) · [Beispiel für die Übergabe](addons/track-planner/integration/layout-handoff.example.json) · [Quellen und Lizenzen](PROVENANCE.json)

[AGPL-3.0-only](LICENSE) · [NOTICE](NOTICE) · [GitHub Releases](https://github.com/WillibaldSoft/Carrera-Track-Planner/releases)
