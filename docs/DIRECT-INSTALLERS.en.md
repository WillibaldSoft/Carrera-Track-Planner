# Direct standalone 1.9.0 installation

- Windows x64: download and run `Carrera-Track-Planner-1.9.0-Windows-x64-Setup.exe`. The wizard installs the full planner and runtime for the current user, creates Start menu and desktop shortcuts, and registers an uninstaller. Close the planner before reinstalling. Saved layouts are retained when uninstalling.
- Debian/Ubuntu amd64: download `racehubos-track-planner_1.9.0_amd64.deb`, open it with the software/package manager, then start the planner from the applications menu. Alternatively: `sudo apt install ./racehubos-track-planner_1.9.0_amd64.deb`. This package does not cover other Linux package formats or ARM.

## Autorennbahnplaner .trk import

Both complete standalone packages include the importer. Open **Files → Autorennbahnplaner → Import**, choose a `.trk` file, then save the imported layout under a name. Use the native JSON format for further editing.

The known text-based Digital 132 TRK structure with `Bahnsystem=Digital 132`, `teile_Typ_1` and `ItemNumber_1` is supported. Without the planner extension, supported main rails of the first strand are imported. Separate strands, special pit/accessory data and elevations may be absent depending on the TRK variant. Unknown rail names or other formats may be rejected. Full compatibility with every Autorennbahnplaner version, particularly 2.0, has not been established. Package tests import native Digital 132 data without the RaceHubOS extension and verify saving.

Application source: tag `v1.9.0`. Additional installer source: `scripts/windows` and `scripts/build-windows-installer.py`. The installer is not signed with a commercial code-signing certificate.
