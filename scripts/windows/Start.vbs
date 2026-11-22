Option Explicit
Dim shell, folder, fs
Set shell = CreateObject("WScript.Shell")
Set fs = CreateObject("Scripting.FileSystemObject")
folder = fs.GetParentFolderName(WScript.ScriptFullName)
shell.CurrentDirectory = folder
shell.Run Chr(34) & folder & "\node.exe" & Chr(34) & " " & Chr(34) & folder & "\launcher.mjs" & Chr(34), 0, False
