Unicode true
!include "MUI2.nsh"
!include "LogicLib.nsh"
!include "x64.nsh"
!ifndef PAYLOAD
!error "PAYLOAD is required"
!endif
!ifndef OUTPUT
!error "OUTPUT is required"
!endif
!ifndef APP_VERSION
!define APP_VERSION "1.9.0"
!endif
Name "Carrera Track Planner ${APP_VERSION}"
OutFile "${OUTPUT}"
InstallDir "$LOCALAPPDATA\Programs\Carrera Track Planner"
InstallDirRegKey HKCU "Software\WillibaldSoft\CarreraTrackPlanner" "InstallDir"
RequestExecutionLevel user
SetCompressor /SOLID lzma
SetCompressorDictSize 32
VIProductVersion "${APP_VERSION}.0"
VIAddVersionKey "ProductName" "Carrera Track Planner"
VIAddVersionKey "ProductVersion" "${APP_VERSION}"
VIAddVersionKey "FileVersion" "${APP_VERSION}"
VIAddVersionKey "FileDescription" "Carrera Track Planner Setup"
VIAddVersionKey "LegalCopyright" "AGPL-3.0-only; see LICENSE and NOTICE"
!define MUI_ABORTWARNING
!define MUI_LANGDLL_REGISTRY_ROOT "HKCU"
!define MUI_LANGDLL_REGISTRY_KEY "Software\WillibaldSoft\CarreraTrackPlanner"
!define MUI_LANGDLL_REGISTRY_VALUENAME "InstallerLanguage"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_LICENSE "${PAYLOAD}\LICENSE"
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN
!define MUI_FINISHPAGE_RUN_FUNCTION StartPlanner
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_UNPAGE_FINISH
!insertmacro MUI_LANGUAGE "German"
!insertmacro MUI_LANGUAGE "English"
!insertmacro MUI_LANGUAGE "French"
LangString ClosePlanner ${LANG_GERMAN} "Bitte den Streckenplaner schließen und erneut versuchen."
LangString ClosePlanner ${LANG_ENGLISH} "Please close the track planner and retry."
LangString ClosePlanner ${LANG_FRENCH} "Fermez le planificateur et réessayez."
LangString InvalidFolder ${LANG_GERMAN} "Bitte einen leeren Ordner oder die vorhandene Carrera-Installation wählen."
LangString InvalidFolder ${LANG_ENGLISH} "Choose an empty folder or the existing Carrera installation."
LangString InvalidFolder ${LANG_FRENCH} "Choisissez un dossier vide ou l’installation Carrera existante."
Function .onInit
  SetShellVarContext current
  ${IfNot} ${RunningX64}
    MessageBox MB_ICONSTOP "Windows x64 is required."
    SetErrorLevel 2
    Abort
  ${EndIf}
  !insertmacro MUI_LANGDLL_DISPLAY
FunctionEnd
Function StartPlanner
  Exec '"$SYSDIR\wscript.exe" "$INSTDIR\Start.vbs"'
FunctionEnd
Section "Carrera Track Planner" SEC_MAIN
  SetShellVarContext current
  SetRegView 64
  ; Refuse to overwrite another program or a folder containing user files.
  FindFirst $0 $1 "$INSTDIR\*"
find_entry:
  StrCmp $1 "" empty_existing
  StrCmp $1 "." next_entry
  StrCmp $1 ".." next_entry
  FindClose $0
  Goto occupied_folder
next_entry:
  FindNext $0 $1
  Goto find_entry
empty_existing:
  FindClose $0
  Goto empty_folder
occupied_folder:
  IfFileExists "$INSTDIR\Uninstall.exe" 0 invalid_folder
  IfFileExists "$INSTDIR\update-installation.json" 0 invalid_folder
  IfFileExists "$INSTDIR\standalone-server.mjs" 0 invalid_folder
  IfFileExists "$INSTDIR\node.exe" 0 empty_folder
check_running:
  ClearErrors
  FileOpen $0 "$INSTDIR\node.exe" a
  IfErrors running
  FileClose $0
  Goto empty_folder
running:
  IfSilent abort_install
  MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "$(ClosePlanner)" IDRETRY check_running
abort_install:
  SetErrorLevel 2
  Abort
invalid_folder:
  IfSilent abort_install
  MessageBox MB_ICONSTOP "$(InvalidFolder)"
  Goto abort_install
empty_folder:
  SetOutPath "$INSTDIR"
  ; Copy the runtime first so an open process fails before replacing the UI.
  File "${PAYLOAD}\node.exe"
  File /r /x node.exe "${PAYLOAD}\*.*"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateDirectory "$SMPROGRAMS\Carrera Track Planner"
  CreateShortcut "$SMPROGRAMS\Carrera Track Planner\Carrera Track Planner.lnk" "$SYSDIR\wscript.exe" '"$INSTDIR\Start.vbs"' "$INSTDIR\node.exe"
  CreateShortcut "$SMPROGRAMS\Carrera Track Planner\Uninstall.lnk" "$INSTDIR\Uninstall.exe"
  CreateShortcut "$DESKTOP\Carrera Track Planner.lnk" "$SYSDIR\wscript.exe" '"$INSTDIR\Start.vbs"' "$INSTDIR\node.exe"
  WriteRegStr HKCU "Software\WillibaldSoft\CarreraTrackPlanner" "InstallDir" "$INSTDIR"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\CarreraTrackPlanner" "DisplayName" "Carrera Track Planner"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\CarreraTrackPlanner" "DisplayVersion" "${APP_VERSION}"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\CarreraTrackPlanner" "Publisher" "WillibaldSoft"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\CarreraTrackPlanner" "UninstallString" '$\"$INSTDIR\Uninstall.exe$\"'
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\CarreraTrackPlanner" "QuietUninstallString" '$\"$INSTDIR\Uninstall.exe$\" /S'
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\CarreraTrackPlanner" "DisplayIcon" "$INSTDIR\node.exe"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\CarreraTrackPlanner" "URLInfoAbout" "https://github.com/WillibaldSoft/Carrera-Track-Planner"
  WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\CarreraTrackPlanner" "NoModify" 1
  WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\CarreraTrackPlanner" "NoRepair" 1
SectionEnd
Section "Uninstall"
  SetShellVarContext current
  SetRegView 64
  IfFileExists "$INSTDIR\update-installation.json" 0 un_abort
  IfFileExists "$INSTDIR\standalone-server.mjs" 0 un_abort
un_check_running:
  IfFileExists "$INSTDIR\node.exe" 0 un_remove
  ClearErrors
  FileOpen $0 "$INSTDIR\node.exe" a
  IfErrors un_running
  FileClose $0
  Goto un_remove
un_running:
  IfSilent un_abort
  MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "$(ClosePlanner)" IDRETRY un_check_running
un_abort:
  SetErrorLevel 2
  Abort
un_remove:
  ; Only application-owned files are removed. Saved plans live elsewhere.
  RMDir /r "$INSTDIR\dist"
  RMDir /r "$INSTDIR\updater"
  RMDir /r "$INSTDIR\LICENSES"
  Delete "$INSTDIR\node.exe"
  Delete "$INSTDIR\standalone-server.mjs"
  Delete "$INSTDIR\launcher.mjs"
  Delete "$INSTDIR\Start.cmd"
  Delete "$INSTDIR\Start.vbs"
  Delete "$INSTDIR\README.md"
  Delete "$INSTDIR\LICENSE"
  Delete "$INSTDIR\NOTICE"
  Delete "$INSTDIR\NODE-LICENSE"
  Delete "$INSTDIR\NSIS-LICENSE.txt"
  Delete "$INSTDIR\SOURCE.txt"
  Delete "$INSTDIR\SOURCE-INSTALLER.txt"
  Delete "$INSTDIR\INSTALLATION.de.md"
  Delete "$INSTDIR\INSTALLATION.en.md"
  Delete "$INSTDIR\INSTALLATION.fr.md"
  Delete "$INSTDIR\THIRD-PARTY-NOTICES.txt"
  Delete "$INSTDIR\update-installation.json"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"
  Delete "$DESKTOP\Carrera Track Planner.lnk"
  Delete "$SMPROGRAMS\Carrera Track Planner\Carrera Track Planner.lnk"
  Delete "$SMPROGRAMS\Carrera Track Planner\Uninstall.lnk"
  RMDir "$SMPROGRAMS\Carrera Track Planner"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\CarreraTrackPlanner"
  DeleteRegKey HKCU "Software\WillibaldSoft\CarreraTrackPlanner"
SectionEnd
Function un.onInit
  SetShellVarContext current
  !insertmacro MUI_UNGETLANGUAGE
FunctionEnd
