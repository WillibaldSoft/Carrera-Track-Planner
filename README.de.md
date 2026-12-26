# Carrera-Streckenplaner

**Deutsch** · [English](README.md) · [Français](README.fr.md)

[1.9.0 · Streckenbau, Fahrerblick und Planungsbuch](docs/RELEASE-1.9.0.de.md)

[1.6.0 · Mausplatzierung & Randstreifen](docs/RELEASE-1.6.0.de.md)
[1.5.1 · Diodenpositionen und Aufdrucke](docs/RELEASE-1.5.1.de.md)
[1.5.0 · Navigation & Boxengassen](docs/RELEASE-1.5.0.de.md)
[1.4.0 · Gradients & direct updates](docs/RELEASE-1.4.0.de.md)
[1.3.0 · 3D ramps](docs/RELEASE-1.3.0.de.md)
[1.2.0 · Updates](docs/RELEASE-1.2.0.de.md) · [Guide](docs/UPDATES.de.md)
[1.1.6 · Ebenen-Checkboxen / Layer checkboxes / Cases par calque](docs/RELEASE-1.1.6.de.md)
[1.1.5 · Ebenen ausblenden / Layer visibility / Visibilité des calques](docs/RELEASE-1.1.5.de.md)
[1.1.4 · Randstreifen / Shoulders / Bordures](docs/RELEASE-1.1.4.de.md)
Eigenständiger Carrera-Streckenplaner zur Prüfung und Vorbereitung der künftigen RaceHubOS-Integration. Mit eigener Git-Historie, Lockdatei und lokalem Datenspeicher; ohne RaceHubOS-Backend oder Datenbank nutzbar.

## Direkte Standalone-Installer 1.9.0

[Windows x64 Setup.exe](https://github.com/WillibaldSoft/Carrera-Track-Planner/releases/download/v1.9.0/Carrera-Track-Planner-1.9.0-Windows-x64-Setup.exe) · [Debian/Ubuntu amd64 .deb](https://github.com/WillibaldSoft/Carrera-Track-Planner/releases/download/v1.9.0/racehubos-track-planner_1.9.0_amd64.deb)

Beide vollständigen Versionen enthalten den `.trk`-Import unter Dateien → Autorennbahnplaner → Importieren. [Installation, Importablauf und Formatgrenzen](docs/DIRECT-INSTALLERS.de.md). Das Windows-Setup wird erst nach nativer Installations-/Deinstallationsprüfung und `.trk`-Pakettests bereitgestellt.

## Start

Voraussetzung: **Node 22.13+** und npm.

```sh
npm ci
npm test
npx playwright install chromium
npm run test:browser
npm run screenshots
npm run build
npm start
```

Der Starter öffnet `http://127.0.0.1:3180` und lauscht nur lokal. Das Startterminal geöffnet lassen. Pläne und Bestand liegen im eigenen lokalen Planer-Speicher, nicht in der RaceHubOS-Datenbank.

## Funktionen

- Seitenpfeil gedrückt halten und über weitere Seitenpfeile ziehen: Der erste Pfeil legt Anfügen/Entfernen fest, Wiederbesuche schalten nichts zurück. Loslassen übernimmt den ganzen Zug mit einem Rückgängig-Schritt; Escape oder Fokusverlust verwirft ihn.

- Start/Ziel und Control Unit mit zwei parallelen Tankplätzen, Boxenassistent und Baugruppenvorlagen.
- Optionale AKS-Einbauangabe und sichtbare Markierungen.
- Katalogteile folgen direkt der Maus: am freien Ende einrasten oder mittig austauschen, mit Nachführen und wählbarem Auftrennpunkt. Mehrfachlegen hält die Auswahl; Escape beendet sie. Strg + Mausrad / Bild auf/ab zoomt.
- Vier unverändert große Pfeile mit größeren unsichtbaren Trefferflächen beim Überfahren einer Schiene: Vorschau beim Überfahren des Pfeils, Anfügen erst per Klick; gleiche Teile in und gegen Fahrtrichtung anfügen, Randstreifen links/rechts ergänzen. Belegte Anschlüsse sind gesperrt; Rückgängig/Wiederholen wird unterstützt. Seitenpfeile schalten Randstreifen mit Vorschau ein/aus (rotes Minus zum Entfernen, einschließlich Endstücken). Die nächsten Seitenpfeile angeschlossener Schienen bleiben direkt erreichbar.
- Zwei markierte Streckenabschnitte an gewählten freien Anschlüssen zusammenfügen; Rückgängig/Wiederholen.
- Feste Bahnfläche mit unabhängig scrollenden Seitenbereichen; Deutsch, Englisch und Französisch sowie System/Hell/Dunkel.
- Nativer JSON-Austausch, unterstützte Softyroyal-/TRK-Varianten, Bildexport, Bestand und geometrische Aufbauprüfung.
- Raumabhängige Streckensuche, automatisches Zubehör und zentrale Werkzeugleiste.
- Gespeicherte 3D-Höhen, einstellbare sanfte Rampen und verschiebbare 2D-Höhenbeschriftungen.
- Vektor-PDF mit eingebetteten Schriften; Druck, PNG und SVG übernehmen sichtbare manuelle Positionen.

Bei frei platzierten Bahnen sperrt die Boxengasse Randstreifen nur bei tatsächlicher räumlicher Überlappung auf derselben Ebene; alte Einfahrts-/Ausfahrtsnummern sperren keine frei eingesetzten Schienen.

## Integration zur Prüfung durch Anselme

Die **offizielle Plugin-Schnittstelle steht noch aus**. Anselme übernimmt Download, Start, Berechtigungen und Add-on-Unterstützung auf RaceHubOS-Seite. Zum Bauen und eigenständigen Betrieb sind keine neuen Host-/Core-Patches nötig.

Das bisherige experimentelle iframe-Protokoll ist als austauschbarer Adapter gekapselt. Das planereigene Layout-/Sektorenformat ist ein Abstimmungsvorschlag mit Geometrie, Spurlängen und optionalen Sektorankern. Es ist weder ein offizieller Host-Vertrag noch eine automatische Hardware-Zuordnung.

[Review-Einstieg](docs/REVIEW.de.md) · [Fähigkeitenvorschlag](addons/track-planner/integration/proposal.json) · [Layout-/Sektorenbeispiel](addons/track-planner/integration/layout-handoff.example.json) · [Integrationshinweise](docs/TRACK-PLANNER-INTEGRATION-20261106.md)

## Bilder und Prüfstand

[Deutsche Galerie: alle 24 Ansichten](docs/TRACK-PLANNER-GALLERY.de.md) · [Alle drei Galerien](docs/TRACK-PLANNER-GALLERY.md)

![Planer mit zusammengefügten Abschnitten](docs/screenshots/track-planner/de/18-joined-sections.png)

156 echte lokalisierte PNGs mit SHA-256-Manifesten aus 18 Aufnahme-Szenarien. Enthalten: 115 Unit-Fälle in sechzehn Dateien und 89 Browserfälle. Die Release-Prüfung umfasst außerdem Vektor-PDFs und den tatsächlich installierten älteren Host-Parser. Automatische Schließvorschläge und die offizielle Plugin-API stehen weiterhin aus.

## Quellen und Lizenz

AGPL-3.0-only. Benötigte RaceHubOS-UI- und Geometriequellen liegen mit Lizenz unter `vendor/racehubos`; die Herkunft mit Originalprüfsummen steht in [PROVENANCE.json](PROVENANCE.json). shadcn/ui-Buttons und RaceHubOS-Designvariablen werden wiederverwendet. Die Schienenoptik bleibt erhalten.


[CU, einzelne Boxenteile und paralleles Andocken](docs/CU-PIT-PARALLEL.de.md)


[Raumkontur und Einstieg über den Raumplaner](docs/ROOM-FOOTPRINT.de.md)


[CU, Start/Ziel und Tankschienen](docs/UNIT-APPEARANCE.md)


[Automatische Anbauteile und zentrale Werkzeugleiste](docs/AUTOMATIC-ACCESSORIES.de.md)

[3D-Ansicht im Raum](docs/ROOM-3D.de.md) — 150 mm lichte Überfahrthöhe, lokale Vorschau.

[Version 1.1.0](docs/RELEASE-1.1.0.de.md)

[Version 1.1.1](docs/RELEASE-1.1.1.de.md)

[Version 1.1.2](docs/RELEASE-1.1.2.de.md)

[Version 1.1.3](docs/RELEASE-1.1.3.de.md)
