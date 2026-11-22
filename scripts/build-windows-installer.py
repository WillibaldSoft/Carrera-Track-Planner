#!/usr/bin/env python3
"""Wrap an already verified standalone Windows release ZIP in a per-user NSIS installer."""
import argparse, hashlib, json, os, shutil, subprocess, tempfile, zipfile
from pathlib import Path
parser=argparse.ArgumentParser()
parser.add_argument('--windows-zip',type=Path,required=True)
parser.add_argument('--makensis',required=True)
parser.add_argument('--nsis-license',type=Path,required=True)
parser.add_argument('--output',type=Path,required=True)
args=parser.parse_args()
root=Path(__file__).resolve().parents[1]
args.output=args.output.resolve();args.output.parent.mkdir(parents=True,exist_ok=True)
with tempfile.TemporaryDirectory(prefix='carrera-windows-setup-') as temporary:
 stage=Path(temporary)
 with zipfile.ZipFile(args.windows_zip) as z:
  for item in z.infolist():
   name=Path(item.filename)
   if name.is_absolute() or '..' in name.parts:raise ValueError('Unsafe ZIP path')
  z.extractall(stage)
 app=stage/'RaceHubOS-Streckenplaner-Windows-x64'
 version=json.loads((app/'dist/release.json').read_text())['version']
 assert (app/'node.exe').read_bytes()[:2]==b'MZ'
 shutil.copy2(root/'scripts/windows/Start.vbs',app/'Start.vbs')
 shutil.copy2(args.nsis_license,app/'NSIS-LICENSE.txt')
 for language in ['de','en','fr']:
  shutil.copy2(root/f'docs/DIRECT-INSTALLERS.{language}.md',app/f'INSTALLATION.{language}.md')
 (app/'SOURCE-INSTALLER.txt').write_text('Installer source: https://github.com/WillibaldSoft/Carrera-Track-Planner/tree/main/scripts/windows\nBuild driver: scripts/build-windows-installer.py\nApplication source: see SOURCE.txt\n',encoding='utf-8')
 # Per-user installation remains writable for the optional, click-only updater.
 (app/'update-installation.json').write_text(json.dumps({'application':'carrera-track-planner','distribution':'portable','format':1,'installer':'nsis'})+'\n')
 defines=[f'-DAPP_VERSION={version}',f'-DPAYLOAD={app}',f'-DOUTPUT={args.output}']
 subprocess.run([args.makensis,'-V3',*defines,str(root/'scripts/windows/standalone-installer.nsi')],check=True)
 assert args.output.read_bytes()[:2]==b'MZ'
 print(json.dumps({'version':version,'output':str(args.output),'sha256':hashlib.sha256(args.output.read_bytes()).hexdigest(),'payload':'complete Windows standalone ZIP','nativeWindowsTest':False},indent=2))
