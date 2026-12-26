# Vom Entwurf zum Aufbau

Version 1.9.0 vereint die drei Ausbaustufen.

## 1.7 · Bauen und vergleichen

- Unter **Ansicht & Werkzeuge** die Magnetempfindlichkeit ändern. Beim Platzieren aus dem Katalog warnt eine rote Meldung vor einer Überlappung der Fahrbahnen auf derselben Ebene. Eine Warnung verhindert bewusst keine Platzierung.
- **Lücke schließen** steht bei zwei passenden offenen Enden rechts im Inspektor. Anfang und Ziel wählen, Kombinationen prüfen und erst danach übernehmen. Der Assistent sucht bis zu vier normale Geraden, Teilgeraden und flache Kurven. Die Toleranz beträgt 1 mm und 1°. Er prüft die Anschlussrichtung, die Ausgangsebene, belegte Hauptschienen und den hinterlegten Raum. Fehlteile beziehen sich auf die gesamte Bahn und den gespeicherten Bestand. Ein Treffer verbindet die gewählten Enden. Andere Lücken können offen bleiben.
- Im Kontextmenü eine Auswahl kopieren oder spiegeln und an ein offenes Ende anfügen. Spiegeln funktioniert für Standardgeraden, Teilgeraden und flache Kurven ohne Sondermodule. Über Streckenwerkzeuge lassen sich Baugruppen als wiederverwendbare Vorlagen verwalten.
- Das Sternsymbol merkt das aktive Katalogteil. Zuletzt gewählte Teile erscheinen unter **Zuletzt**. Am Griff lassen sich die Seitenbereiche auf breiten Bildschirmen verschieben. Doppelklick dockt wieder an. Ausgeblendete Bereiche lassen sich über **Ansicht & Werkzeuge** zurückholen. ⛶ zeigt nur die Bahn, Esc beendet diese Ansicht.
- **Stände** zeigt die aktuelle Planung neben einer ausgewählten Version. Die automatische Sicherung hält die letzten fünf Bearbeitungssitzungen mit Schienen in diesem Browser vor. Benannte Stände bleiben bis zum Löschen erhalten. Die Wiederherstellung ersetzt den Entwurf und lässt sich rückgängig machen. Eine exportierte JSON-Datei sichert den Plan unabhängig vom Browser.
- Unter **Teileverwaltung → Einkaufsliste** eigene Preise in Euro je Bestandseinheit eintragen. Artikel ohne Preis fehlen in der Summe.

## 1.8 · Fahrerblick

- Im **Fahrerblick** mit der linken Maustaste drehen, rechts verschieben und per Rad zoomen. Einen Fahrerplatz aus dem Raum wählen oder X, Y und Augenhöhe in Millimetern angeben. **Hier stehen** richtet die Kamera zur Bahnmitte aus.
- **Sicht prüfen** prüft je Schiene die Verbindung zwischen Kameraposition und Schienenmitte und markiert verdeckte Mittelpunkte rot. Nach einem Blickwechsel erneut prüfen. Das Verfahren prüft weder die komplette Spurbreite noch die Sicht einer bestimmten Person.
- Spur und Geschwindigkeit wählen. Die Fahrt folgt dem zusammenhängenden Abschnitt mit den meisten Schienen, einschließlich der Höhen. Kameras und Dekorationen mit der Bahn speichern. Die geladene Perspektive mit **Blick drucken** ausgeben.
- Stützen und Kulissen sind schematisch. Der Fahrerblick verwendet WebGL 2 mit einer vereinfachten SVG-Alternative ohne Schatten. Die bisherige orthografische Ansicht bleibt für Rampenbearbeitung und Vektorexport erhalten.

## 1.9 · Technik & Aufbau

- In **Technik** Schienen anklicken und Z, M oder S für Einspeisung, Messpunkt oder Sektor setzen. Vorschläge verwenden die eingegebene Entfernung entlang der Bahn. Sie werden erst mit **Ergänzen** gesetzt. Kabel sind schematische Direktverbindungen. Das ist keine elektrische Prüfung. Der RaceHubOS-Export verwendet das vorgeschlagene Übergabeformat. Die Verarbeitung durch RaceHubOS ist nicht bestätigt.
- **Höhenprofil** zeigt den Verlauf je verbundenem Abschnitt. Δ kennzeichnet einen Sprung der mittleren Steigung in Prozentpunkten, ↗ eine hohe lokale Steigung. Angezeigt werden die lichten Höhen an erkannten Mittellinienschnittpunkten. Fahrzeugüberhänge und die Belastbarkeit von Stützen sind nicht modelliert.
- Die vier Seitenmaße beziehen sich auf die rechteckige Grundfläche des Raums und die Außenmaße der Strecke. Bei Hindernissen wird der kleinste Abstand zu den modellierten Schienenflächen einschließlich der Randstreifen ermittelt.
- **Planungsbuch** kombiniert Grundriss, zwei Ansichten, Ebenen, Verkabelung, Höhen, Teileliste und nummerierte Aufbauabschnitte. Druckvorlagen enthalten Überschrift, Logo, Papierformat und Ausrichtung. Zum PDF-Export im Druckdialog „Als PDF speichern“ wählen.
- **Maßstab** bietet 1:1, 1:10, 1:20, 1:25 und 1:50 auf A4 oder A3. Maximal 400 Blätter pro Auftrag. Mit 100 % ohne Seitenanpassung und ohne Browser-Kopfzeilen drucken. Zuerst ein Blatt drucken und die Kontrolllinie auf 100 mm prüfen. Blätter anhand der X/Y-Koordinaten und Schnittmarken zusammenfügen.
