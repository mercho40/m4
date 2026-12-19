#!/usr/bin/env bash
# Deployment and teardown must agree on the app name and server.
set -euo pipefail
name=$(sed -n 's/^name: *//p' apps/back/haloy.yaml)
server=$(sed -n 's/^server: *//p' apps/back/haloy.yaml)
[[ "$name" =~ ^[a-z0-9][a-z0-9-]*$ ]] ||
	{ echo "::error::Use an unquoted lowercase app name in apps/back/haloy.yaml (letters, digits and hyphens)."; exit 1; }
[[ "$PR" =~ ^[1-9][0-9]*$ ]] || { echo "::error::PR must be a positive integer."; exit 1; }
hostname='^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$'
[[ "$server" =~ $hostname ]] || { echo "::error::Set server to an unquoted hostname in apps/back/haloy.yaml."; exit 1; }
[[ "$PREVIEW_DOMAIN" =~ $hostname ]] || { echo "::error::Set PREVIEW_DOMAIN to a hostname without a URL scheme."; exit 1; }
if [[ "$server" == *.example.com || "$server" == example.com ]]; then
	echo "::error::Set the Haloy server in apps/back/haloy.yaml before enabling previews."
	exit 1
fi
sed -e "s/__APP__/$name/g" -e "s/__SERVER__/$server/g" \
	-e "s/__PR__/$PR/g" -e "s/__PREVIEW_DOMAIN__/$PREVIEW_DOMAIN/g" \
	apps/back/haloy.preview.yaml > apps/back/haloy.pr.yaml
grep -Fxq "name: $name-pr-$PR" apps/back/haloy.pr.yaml
grep -Fxq "server: $server" apps/back/haloy.pr.yaml
