#!/usr/bin/env bash
# Deployment and teardown must agree on the app name and server.
set -euo pipefail
name=$(sed -n 's/^name: *//p' apps/back/haloy.yaml)
server=$(sed -n 's/^server: *//p' apps/back/haloy.yaml)
[[ "$name" =~ ^[a-z0-9][a-z0-9-]*$ && "$PR" =~ ^[1-9][0-9]*$ ]]
for host in "$server" "$PREVIEW_DOMAIN"; do
	[[ "$host" =~ ^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$ ]] || exit 1
done
if [[ "$server" == *.example.com || "$server" == example.com ]]; then
	echo "::error::Set the Haloy server in apps/back/haloy.yaml before enabling previews."
	exit 1
fi
sed -e "s/__APP__/$name/g" -e "s/__SERVER__/$server/g" \
	-e "s/__PR__/$PR/g" -e "s/__PREVIEW_DOMAIN__/$PREVIEW_DOMAIN/g" \
	apps/back/haloy.preview.yaml > apps/back/haloy.pr.yaml
grep -Fxq "name: $name-pr-$PR" apps/back/haloy.pr.yaml
grep -Fxq "server: $server" apps/back/haloy.pr.yaml
