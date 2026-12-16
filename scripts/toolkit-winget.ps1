[CmdletBinding()]
param([ValidateSet('core','development','media','all')][string]$Profile='core',[switch]$Apply)
$ErrorActionPreference='Stop'
$root=Split-Path -Parent $PSScriptRoot
$catalog=Get-Content (Join-Path $root 'toolkit\winget.json') -Raw | ConvertFrom-Json
$profiles=if($Profile -eq 'all'){'core','development','media'}else{$Profile}
if(!(Get-Command winget -ErrorAction SilentlyContinue)){throw 'WinGet unavailable'}
$rows=@()
foreach($name in $profiles){
 foreach($pkg in $catalog.profiles.$name){
  $id=$pkg.id
  if($id -notmatch '^[A-Za-z0-9._-]+$'){throw 'Invalid package ID'}
  if(Get-Command $pkg.command -ErrorAction SilentlyContinue){$rows+= [pscustomobject]@{id=$id;status='command-present'};continue}
  $found= & winget list --id $id --exact --source winget --accept-source-agreements --disable-interactivity 2>&1
  $listCode=$LASTEXITCODE
  if($listCode -eq 0 -and ($found -join ' ') -match [regex]::Escape($id)){$rows+= [pscustomobject]@{id=$id;status='package-present'};continue}
  if(!$Apply){$rows+= [pscustomobject]@{id=$id;status='candidate-not-installed'};continue}
  & winget show --id $id --exact --source winget --accept-source-agreements --disable-interactivity
  if($LASTEXITCODE -ne 0){$rows+= [pscustomobject]@{id=$id;status='metadata-failed'};continue}
  & winget install --id $id --exact --source winget --silent --accept-source-agreements --accept-package-agreements --disable-interactivity
  $rows+= [pscustomobject]@{id=$id;status=$(if($LASTEXITCODE -eq 0){'installed'}else{'install-failed'});exit=$LASTEXITCODE}
 }
}
$rows | ConvertTo-Json -Depth 4
if($rows.status -contains 'install-failed' -or $rows.status -contains 'metadata-failed'){exit 1}
