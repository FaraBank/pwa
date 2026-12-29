# Removes this whole stack, including its volumes.
$scripts = Join-Path (Split-Path -Parent $PSScriptRoot) "scripts"
$savedEnv = [Environment]::GetEnvironmentVariables()

try {
	$null = @( & (Join-Path $scripts "env.ps1") -Repo $PSScriptRoot )
	$env:FAB_TAG = & (Join-Path $scripts "tag.ps1") -Repo $PSScriptRoot
	docker compose -f (Join-Path $PSScriptRoot "compose.yml") down -v
}
finally {
	& (Join-Path $scripts "env.restore.ps1") -Saved $savedEnv
}
