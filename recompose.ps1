# Recreates this whole stack. The work is done by scripts/recompose.ps1 in the workspace folder.
& (Join-Path (Split-Path -Parent $PSScriptRoot) "scripts/recompose.ps1") $PSScriptRoot "*"
exit $LASTEXITCODE
