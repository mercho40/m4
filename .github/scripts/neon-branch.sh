#!/usr/bin/env bash
# neon-branch.sh <branch> <expiry-days>
#
# Create <branch> from $NEON_PARENT or the project default, or reset it to its original parent's
# current state if it exists. A reset replaces its schema and data, so
# migrations edited after they were applied to the branch are re-applied
# cleanly. Either way the branch expires <expiry-days> from now, a backstop
# for a missed teardown. Needs NEON_API_KEY and NEON_PROJECT_ID.
set -euo pipefail
branch=$1
expires=$(date -u -d "+$2 days" +%Y-%m-%dT%H:%M:%SZ)
if neon branches get "$branch" --project-id "$NEON_PROJECT_ID" >/dev/null 2>&1; then
	neon branches reset "$branch" --parent --project-id "$NEON_PROJECT_ID" >/dev/null
	neon branches set-expiration "$branch" --expires-at "$expires" --project-id "$NEON_PROJECT_ID" >/dev/null
	echo "Reset $branch to its original parent (expires $expires)"
else
	parent=()
	if [ -n "${NEON_PARENT:-}" ]; then parent=(--parent "$NEON_PARENT"); fi
	# Small compute: limit the cost of concurrent branches.
	neon branches create --project-id "$NEON_PROJECT_ID" --name "$branch" "${parent[@]}" \
		--cu 0.25 --no-secrets --expires-at "$expires" >/dev/null
	echo "Created $branch from ${NEON_PARENT:-the project default} (expires $expires)"
fi
