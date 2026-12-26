#!/usr/bin/env python3
"""Publish only successfully tested installers to the existing release. CI credentials are supplied by GitHub."""
from pathlib import Path
import hashlib,json,os,subprocess,zipfile
repo='WillibaldSoft/Carrera-Track-Planner';tag=os.environ.get('RELEASE_TAG','v1.9.0');version=tag.removeprefix('v');root=Path(__file__).resolve().parents[1];out=root/'publish';out.mkdir(exist_ok=True)
api=lambda p:json.loads(subprocess.check_output(['gh','api','repos/'+repo+'/'+p],text=True))
release=api('releases/tags/'+tag)
reports={p.name:json.loads(p.read_text(encoding='utf-8-sig')) for p in out.rglob('*validation.json')}
win=reports.get('windows-validation.json');linux=reports.get('linux-validation.json')
assert win and win['nativeWindowsExecution'] and win['uninstallPreservesData']=='passed'
assert linux and linux['trkImportLanguages']==['de','en','fr']
setup=next(out.rglob('*-Setup.exe'));assert setup.read_bytes()[:2]==b'MZ'
source=out/f'Carrera-Track-Planner-{version}-Installer-Source.zip'
files=['scripts/windows/standalone-installer.nsi','scripts/windows/Start.vbs','scripts/windows/NSIS-LICENSE.txt','scripts/windows/verify-native-installer.ps1','scripts/build-windows-installer.py','scripts/playwright-packaged.config.mjs','scripts/download-installer-inputs.py','scripts/publish-direct-installers.py','tests/packaged-standalone/trk-import.spec.js','tests/fixtures/trk/standalone-digital132.trk','.github/workflows/standalone-installers.yml']
with zipfile.ZipFile(source,'w',zipfile.ZIP_DEFLATED) as z:
 for name in files:z.write(root/name,name)
 for language in ['de','en','fr']:z.write(root/f'docs/DIRECT-INSTALLERS.{language}.md',f'docs/DIRECT-INSTALLERS.{language}.md')
 for name in ['LICENSE','NOTICE']:z.write(root/name,name)
validation=out/'DIRECT-INSTALLERS-VALIDATION.json';validation.write_text(json.dumps({'version':version,'applicationTag':tag,'installerSourceCommit':os.environ['GITHUB_SHA'],'windows':win,'linux':linux,'trkImport':'native Digital 132 TRK import and save verified in complete Windows and Debian programs in DE/EN/FR'},indent=2)+'\n')
assets=[setup,source,validation]
for language in ['de','en','fr']:
 p=out/f'INSTALLERS.{language}.md';p.write_text((root/f'docs/DIRECT-INSTALLERS.{language}.md').read_text());assets.append(p)
# Preserve existing release assets and hashes. Only add new installer entries.
subprocess.run(['gh','release','download',tag,'--repo',repo,'--pattern','SHA256SUMS','--dir',str(out),'--clobber'],check=True)
sums=out/'SHA256SUMS';old=sums.read_text();names={p.name for p in assets}
rows=[line for line in old.splitlines() if line.split('  ',1)[-1] not in names]
rows += [f'{hashlib.sha256(p.read_bytes()).hexdigest()}  {p.name}' for p in assets]
sums.write_text('\n'.join(rows)+'\n')
subprocess.run(['gh','release','upload',tag,*map(str,assets),str(sums),'--repo',repo,'--clobber'],check=True)
base=f'https://github.com/{repo}/releases/download/{tag}/'
intro=f'''## Direkt installieren · Direct installers · Installateurs directs

- **Windows x64:** [Setup.exe]({base}{setup.name})
- **Linux Debian/Ubuntu amd64:** [.deb]({base}racehubos-track-planner_{version}_amd64.deb)

**Deutsch:** Beide vollständigen Standalone-Versionen enthalten den **.trk-Import**: **Dateien → Autorennbahnplaner → Importieren**. Datei wählen, importierte Bahn prüfen und im Planer speichern. Unterstützt ist die bekannte textbasierte Digital-132-TRK-Struktur; Sonderdaten, weitere Stränge und Höhen können je nach Variante fehlen. Vollständige Kompatibilität aller Autorennbahnplaner-Versionen, insbesondere 2.0, ist nicht nachgewiesen. [Installations- und Importanleitung]({base}INSTALLERS.de.md).

**English:** Both full standalone installers include **.trk import** under **Files → Autorennbahnplaner → Import**. Choose a file, check the imported layout, then save. The known text-based Digital 132 structure is supported; special data, other strands and heights may be missing depending on the variant. Full compatibility with every version, particularly 2.0, is not established. [Installation and import guide]({base}INSTALLERS.en.md).

**Français :** Les deux versions autonomes complètes incluent **l’import .trk** : **Fichiers → Autorennbahnplaner → Importer**. Choisir le fichier, vérifier puis enregistrer. La structure textuelle Digital 132 connue est prise en charge ; certaines données spéciales, autres tronçons et hauteurs peuvent manquer. La compatibilité complète avec toutes les versions, notamment 2.0, n’est pas établie. [Guide d’installation et d’import]({base}INSTALLERS.fr.md).

Windows: setup, desktop launch, native TRK import, reinstall and uninstall/data preservation tested on a Windows runner. Debian: installation and TRK import tested on an Ubuntu runner. Checksums and installer sources are included. Application tag {tag} is unchanged.

---
'''
body=release.get('body','')
if body.startswith('## Direkt installieren'):body=body.split('\n---\n',1)[-1].lstrip()
body=body.replace('- Windows x64: portable ZIP with bundled `node.exe`; extract fully and launch `Start.cmd`. This is not an EXE/MSI installer. Contents verified; native Windows execution unavailable here.','- Windows x64: direct Setup.exe installer is available above; the portable ZIP remains available.')
notes=out/'release-body.md';notes.write_text(intro+body)
subprocess.run(['gh','release','edit',tag,'--repo',repo,'--notes-file',str(notes)],check=True)
final=api('releases/tags/'+tag);remote={a['name']:a for a in final['assets']}
for p in [*assets,sums]:
 assert remote[p.name]['digest']=='sha256:'+hashlib.sha256(p.read_bytes()).hexdigest(),p.name
print(json.dumps({'url':final['html_url'],'installer':remote[setup.name]['browser_download_url'],'deb':base+f'racehubos-track-planner_{version}_amd64.deb','verifiedAssets':[p.name for p in [*assets,sums]],'sourceCommit':os.environ['GITHUB_SHA']},indent=2))
