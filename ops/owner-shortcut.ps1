# Optional Windows shortcut, no token in its arguments.
$ErrorActionPreference='Stop'
$candidates=@("$env:ProgramFiles\Google\Chrome\Application\chrome.exe","${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe","$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe")
$chrome=$candidates | Where-Object {Test-Path -LiteralPath $_} | Select-Object -First 1
if(!$chrome){throw 'Google Chrome not found.'}
$dest=Join-Path ([Environment]::GetFolderPath('DesktopDirectory')) 'Baytak Admin Preview.lnk'
if(Test-Path -LiteralPath $dest){throw 'Shortcut already exists.'}
$link=(New-Object -ComObject WScript.Shell).CreateShortcut($dest)
$link.TargetPath=$chrome
$link.Arguments='--app=https://baytakcommercegroup-git-baytak-payments-v1-accountusa-6606.vercel.app/admin/index.html'
$link.Description='Baytak owner workspace (Preview)'
$link.Save()

