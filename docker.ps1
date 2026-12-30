$scripts = Join-Path (Split-Path -Parent $PSScriptRoot) "scripts"
$savedEnv = [Environment]::GetEnvironmentVariables()

try {
	$envNames = @( & (Join-Path $scripts "env.ps1") -Repo $PSScriptRoot )
	$fabTag = & (Join-Path $scripts "tag.ps1") -Repo $PSScriptRoot

	echo $fabTag

	$buildArgs = @()
	foreach ($name in $envNames) {
		if ([string]::IsNullOrWhiteSpace($name)) {
			continue
		}

		$buildArgs += "--build-arg"
		$buildArgs += $name
	}

	docker build --load @buildArgs -t "ghcr.io/farabank/pwa-local:$fabTag" -f ./Dockerfile ./
}
finally {
	& (Join-Path $scripts "env.restore.ps1") -Saved $savedEnv
}
