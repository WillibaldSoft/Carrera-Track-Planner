param([Parameter(Mandatory=$true)][string]$Setup)
$ErrorActionPreference='Stop'
$app=Join-Path $env:LOCALAPPDATA 'Programs\Carrera Track Planner'
$data=Join-Path $env:LOCALAPPDATA 'racehubos-track-planner'
$plans=Join-Path $data 'plans.json'
New-Item -ItemType Directory -Force $data | Out-Null
'{"version":1,"tracks":[],"preferences":{"installerSentinel":"keep-me"}}' | Set-Content -Encoding utf8NoBOM $plans
# Refuse to overwrite unrelated files. No administrator access is needed.
$protected=Join-Path $env:RUNNER_TEMP 'carrera-protected-folder'
New-Item -ItemType Directory -Force $protected | Out-Null
'keep-me' | Set-Content (Join-Path $protected 'precious.txt')
$bad=Start-Process -FilePath $Setup -ArgumentList "/S /D=$protected" -Wait -PassThru
if($bad.ExitCode -eq 0 -or (Test-Path (Join-Path $protected 'node.exe'))) {throw 'Unowned folder was not protected'}
if((Get-Content (Join-Path $protected 'precious.txt')).Trim() -ne 'keep-me'){throw 'Unrelated file changed'}
# An existing empty destination must be accepted.
New-Item -ItemType Directory -Force $app | Out-Null
$install=Start-Process -FilePath $Setup -ArgumentList '/S' -Wait -PassThru
if($install.ExitCode -ne 0){throw "Installer exited $($install.ExitCode)"}
if(!(Test-Path "$app\node.exe") -or !(Test-Path "$app\Uninstall.exe")){throw 'Missing installed program'}
$desktop=Join-Path ([Environment]::GetFolderPath('DesktopDirectory')) 'Carrera Track Planner.lnk'
$programs=Join-Path ([Environment]::GetFolderPath('Programs')) 'Carrera Track Planner\Carrera Track Planner.lnk'
if(!(Test-Path $desktop) -or !(Test-Path $programs)){throw 'Missing shortcuts'}
$env:RACEHUBOS_NO_OPEN='1';$env:PORT='3186';$env:RACEHUBOS_PLANNER_DATA_DIR=$data
Start-Process -FilePath $desktop
$info=$null
for($n=0;$n -lt 40;$n++){
 try{$info=Invoke-RestMethod 'http://127.0.0.1:3186/api/planner-info';break}catch{Start-Sleep -Milliseconds 250}
}
if(!$info -or $info.application -ne 'racehubos-track-planner' -or $info.appVersion -ne '1.6.0'){throw 'Desktop shortcut did not start the installed planner'}
Stop-Process -Id $info.instancePid -Force
$env:PLANNER_PACKAGED_APP=$app;$env:PLANNER_SMOKE_DATA_DIR=$data
& npx.cmd playwright test --config scripts/playwright-packaged.config.mjs
if($LASTEXITCODE -ne 0){throw 'Packaged TRK browser tests failed'}
$before=(Get-FileHash $plans -Algorithm SHA256).Hash
$again=Start-Process -FilePath $Setup -ArgumentList '/S' -Wait -PassThru
if($again.ExitCode -ne 0 -or (Get-FileHash $plans -Algorithm SHA256).Hash -ne $before){throw 'Reinstall changed saved data'}
'user-owned' | Set-Content "$app\user-note.txt"
Start-Process -FilePath "$app\Uninstall.exe" -ArgumentList '/S' -Wait
for($n=0;$n -lt 80 -and (Test-Path "$app\node.exe");$n++){Start-Sleep -Milliseconds 250}
if(Test-Path "$app\node.exe"){throw 'Uninstall did not remove program'}
if(!(Test-Path "$app\user-note.txt")){throw 'Uninstall removed an unrelated user file'}
if(!(Test-Path $plans) -or (Get-FileHash $plans -Algorithm SHA256).Hash -ne $before){throw 'Uninstall changed saved layouts'}
if(Test-Path $desktop){throw 'Uninstall left the desktop shortcut'}
if(Test-Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\CarreraTrackPlanner'){throw 'Uninstall left registry registration'}
@{platform='windows-x64';version='1.6.0';install='passed';protectedFolder='passed';emptyFolder='passed';desktopLaunch='passed';trkImportLanguages=@('de','en','fr');reinstallPreservesData='passed';uninstallPreservesData='passed';nativeWindowsExecution=$true} | ConvertTo-Json | Set-Content -Encoding utf8NoBOM out/windows-validation.json
