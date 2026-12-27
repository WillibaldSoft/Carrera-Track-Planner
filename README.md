# Carrera Track Planner

[Deutsch](README.de.md) · **English** · [Français](README.fr.md)

Design a Carrera circuit around your room, check the view from the driver’s position and print a full-size assembly plan.

[![Download · Windows  ·  EXE](docs/downloads/windows.svg)](https://github.com/WillibaldSoft/Carrera-Track-Planner/releases/download/v1.9.0/Carrera-Track-Planner-1.9.0-Windows-x64-Setup.exe) [![Download · Linux  ·  DEB](docs/downloads/linux.svg)](https://github.com/WillibaldSoft/Carrera-Track-Planner/releases/download/v1.9.0/racehubos-track-planner_1.9.0_amd64.deb) [![Download · RaceHubOS  ·  JSON](docs/downloads/addon.svg)](https://github.com/WillibaldSoft/Carrera-Track-Planner/releases/download/v1.9.0/track-planner.racehub-addon.json)

[![Fröhlichring in the 3D driver view](docs/screenshots/v1.9.0/en/perspective.jpg)](docs/screenshots/v1.9.0/en/perspective.jpg)

## Download · 1.9.0

| Standalone · Windows x64 | Standalone · Linux amd64 | For RaceHubOS |
| :--- | :--- | :--- |
| [**↓ Windows setup (.exe)**](https://github.com/WillibaldSoft/Carrera-Track-Planner/releases/download/v1.9.0/Carrera-Track-Planner-1.9.0-Windows-x64-Setup.exe) | [**↓ Linux package (.deb)**](https://github.com/WillibaldSoft/Carrera-Track-Planner/releases/download/v1.9.0/racehubos-track-planner_1.9.0_amd64.deb) | [**↓ Get add-on (.json)**](https://github.com/WillibaldSoft/Carrera-Track-Planner/releases/download/v1.9.0/track-planner.racehub-addon.json) |

**Standalone.** The standalone planner works offline and stores layouts and parts inventory locally. Run the EXE on Windows or open the DEB in the package manager on Debian, Ubuntu or Linux Mint.

**For RaceHubOS.** For a compatible RaceHubOS installation, use the `track-planner.racehub-addon.json` package. Sector handoff is experimental.

Portable versions · [Windows x64 ZIP](https://github.com/WillibaldSoft/Carrera-Track-Planner/releases/download/v1.9.0/RaceHubOS-Streckenplaner-Windows-x64.zip) · [Linux x64 TAR.GZ](https://github.com/WillibaldSoft/Carrera-Track-Planner/releases/download/v1.9.0/RaceHubOS-Streckenplaner-Linux-x64.tar.gz)

[Installation and import](docs/DIRECT-INSTALLERS.en.md) · [Checksums](https://github.com/WillibaldSoft/Carrera-Track-Planner/releases/download/v1.9.0/SHA256SUMS) · [All downloads](https://github.com/WillibaldSoft/Carrera-Track-Planner/releases/tag/v1.9.0)

## From room to first lap

1. **Define the room.** Choose a saved room or draw a new one. Add recesses and exclude obstacles such as a chimney. The layout search takes these boundaries into account.
2. **Build the circuit.** Keep the Control Unit fixed. Place the start line, switches and two refuelling bays individually or use the pit assistant. Drag across side arrows to add or remove a run of shoulders in one step.
3. **Close a gap.** Select two open ends on the same level. Review the preview and missing parts before accepting a suggestion. The search combines up to four straights, partial straights or flat curves.
4. **Compare layouts.** Save a snapshot, edit the track and compare both designs side by side. Enter prices for missing parts in the shopping list.

**Edit track pieces.** A catalogue piece follows the pointer. Snap it to an end or place it over the centre to replace a rail. Repeat placement keeps it selected for the next click. Ctrl + wheel zooms and Esc cancels placement.

### Import an existing circuit

Open **Files → Autorennbahnplaner → Import**, choose a `.trk` file and check the layout. Give it a name, save it and export a JSON backup.

The importer supports the known text-based Digital 132 format. Extra runs, elevations and pit details may be missing. Compatibility with every Autorennbahnplaner 2.0 variant is unconfirmed. Supported Softyroyal plans can also be imported.

## Screenshot gallery

Select any image to open it at full resolution.

| Choose track pieces from the catalogue | Preview a gap closure |
| :--- | :--- |
| [![Choose track pieces from the catalogue](docs/screenshots/v1.9.0/en/editor.jpg)](docs/screenshots/v1.9.0/en/editor.jpg) | [![Preview a gap closure](docs/screenshots/v1.9.0/en/gap.jpg)](docs/screenshots/v1.9.0/en/gap.jpg) |

| Compare two saved layouts | Find rails hidden from the driver |
| :--- | :--- |
| [![Compare two saved layouts](docs/screenshots/v1.9.0/en/history.jpg)](docs/screenshots/v1.9.0/en/history.jpg) | [![Find rails hidden from the driver](docs/screenshots/v1.9.0/en/visibility.jpg)](docs/screenshots/v1.9.0/en/visibility.jpg) |

| Mark power feeds and sectors | Check gradients and clearance |
| :--- | :--- |
| [![Mark power feeds and sectors](docs/screenshots/v1.9.0/en/wiring.jpg)](docs/screenshots/v1.9.0/en/wiring.jpg) | [![Check gradients and clearance](docs/screenshots/v1.9.0/en/profile.jpg)](docs/screenshots/v1.9.0/en/profile.jpg) |

| Review assembly sections in the plan book | Align printed sheets using crop marks |
| :--- | :--- |
| [![Review assembly sections in the plan book](docs/screenshots/v1.9.0/en/book.jpg)](docs/screenshots/v1.9.0/en/book.jpg) | [![Align printed sheets using crop marks](docs/screenshots/v1.9.0/en/scale.jpg)](docs/screenshots/v1.9.0/en/scale.jpg) |

## From the driver’s position to assembly

**3D and visibility.** Set your position and eye height. The visibility check highlights obstructed rail centres in red. Choose a lane and speed for a ride or save a camera angle for printing.

**Engineering.** Check ramps and clearances in the elevation profile. Mark sensors, sectors and power feeds. The wiring diagram is schematic and cannot verify electrical performance.

**Print.** The plan book includes levels, a parts list and numbered assembly steps. For full-size templates, print A4 or A3 sheets at 100% with page fitting off. Measure the 100 mm test line before joining sheets.

**Save and export.** Drag height labels to clear the drawing. Their positions carry over to print, vector PDF, PNG and SVG.

## Guides

[Planning and printing](docs/PLANNING-1.7-1.9.en.md) · [Room boundaries](docs/ROOM-FOOTPRINT.en.md) · [Pit lane and parallel alignment](docs/CU-PIT-PARALLEL.en.md) · [Accessories](docs/AUTOMATIC-ACCESSORIES.en.md) · [Updates and recovery](docs/UPDATES.en.md) · [Full-size gallery](docs/RELEASE-1.9.0.en.md)

<details>
<summary>Run from source</summary>

Use Node.js 22.13 or later and npm in the project directory. The local app opens at http://127.0.0.1:3180. Keep the terminal open.

```sh
npm ci
npm test
npm run build
npm start
```

Browser tests and screenshots

```sh
npx playwright install chromium
npm run test:browser
npm run screenshots -- release-1.9.0
```

</details>

## Integration and licensing

The proposed layout and sector interface awaits official confirmation. The standalone planner runs independently of the RaceHubOS backend.

[Technical review](docs/REVIEW.md) · [Interface proposal](addons/track-planner/integration/proposal.json) · [Handoff example](addons/track-planner/integration/layout-handoff.example.json) · [Sources and licences](PROVENANCE.json)

[AGPL-3.0-only](LICENSE) · [NOTICE](NOTICE) · [GitHub Releases](https://github.com/WillibaldSoft/Carrera-Track-Planner/releases)
