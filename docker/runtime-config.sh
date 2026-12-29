#!/bin/sh
# Run by the nginx image before nginx starts. Writes the settings the app reads from /config.js.
set -eu

for name in FAB_AUTH_REALM_URL FAB_API_URL; do
	eval "value=\${$name-}"
	case "$value" in
		http://* | https://*) ;;
		*)
			echo "$name must be set to an http(s) URL. Refusing to start." >&2
			exit 1
			;;
	esac
	case "$value" in
		*[\"\\\<[:space:]]*)
			echo "$name contains characters that are not allowed in a URL. Refusing to start." >&2
			exit 1
			;;
	esac
done

printf 'window.__APP_CONFIG__={"FAB_AUTH_REALM_URL":"%s","FAB_API_URL":"%s"};\n' \
	"$FAB_AUTH_REALM_URL" "$FAB_API_URL" > /usr/share/nginx/html/config.js
