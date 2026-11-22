#!/usr/bin/env python3
"""Fetch fixed-repository release inputs and verify GitHub's asset SHA-256 digests."""
from pathlib import Path
import argparse,hashlib,json,os,re,urllib.request
p=argparse.ArgumentParser();p.add_argument('--tag',default='v1.6.0');p.add_argument('--output',type=Path,required=True);p.add_argument('--asset',action='append',required=True);a=p.parse_args()
if not re.fullmatch(r'v\d+\.\d+\.\d+',a.tag):raise ValueError('Invalid release tag')
base='https://api.github.com/repos/WillibaldSoft/Carrera-Track-Planner/releases/tags/'+a.tag
headers={'Accept':'application/vnd.github+json','User-Agent':'Carrera-Installer-Builder'}
if os.environ.get('GH_TOKEN'):headers['Authorization']='Bearer '+os.environ['GH_TOKEN']
release=json.load(urllib.request.urlopen(urllib.request.Request(base,headers=headers),timeout=60))
a.output.mkdir(parents=True,exist_ok=True);report=[]
for name in a.asset:
 if Path(name).name!=name:raise ValueError('Invalid asset filename')
 asset=next(x for x in release['assets'] if x['name']==name)
 expected=asset.get('digest','')
 if not re.fullmatch(r'sha256:[a-f0-9]{64}',expected):raise ValueError('Missing GitHub SHA-256 digest')
 url='https://github.com/WillibaldSoft/Carrera-Track-Planner/releases/download/'+a.tag+'/'+name
 if asset['browser_download_url']!=url:raise ValueError('Unexpected asset URL')
 target=a.output/name;h=hashlib.sha256()
 with urllib.request.urlopen(url,timeout=120) as src,target.open('wb') as dst:
  while chunk:=src.read(1024*1024):h.update(chunk);dst.write(chunk)
 if 'sha256:'+h.hexdigest()!=expected:raise ValueError('Asset checksum mismatch: '+name)
 report.append({'name':name,'sha256':h.hexdigest(),'size':target.stat().st_size})
(a.output/'input-verification.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report,indent=2))
