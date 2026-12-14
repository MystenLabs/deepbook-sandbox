#!/usr/bin/env bash
# Build the patched sui-fork image by hand and tag it, e.g. to push it to a
# registry. `pnpm deploy-all` does NOT need this: devstack builds the same
# context on first boot and caches it.
#
# Usage:
#   ./build.sh                 # tags sui-fork-patched:<first 12 chars of rev>
#   IMAGE=<registry>/<name>:<tag> ./build.sh
#
# Env: SUI_FORK_REV, SUI_CLI_VERSION override the Dockerfile defaults.
# A cold build compiles sui-fork from source (10-30 min); cached after.
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DOCKERFILE="$HERE/sui-fork/Dockerfile"

default_arg() {
    sed -n "s/^ARG $1=//p" "$DOCKERFILE" | head -n 1
}

SUI_FORK_REV="${SUI_FORK_REV:-$(default_arg SUI_FORK_REV)}"
SUI_CLI_VERSION="${SUI_CLI_VERSION:-$(default_arg SUI_CLI_VERSION)}"
[ -n "$SUI_FORK_REV" ] || { echo "could not read the default SUI_FORK_REV from $DOCKERFILE" >&2; exit 1; }
[ -n "$SUI_CLI_VERSION" ] || { echo "could not read the default SUI_CLI_VERSION from $DOCKERFILE" >&2; exit 1; }
IMAGE="${IMAGE:-sui-fork-patched:${SUI_FORK_REV:0:12}}"

echo "==> building $IMAGE (sui rev $SUI_FORK_REV, sui CLI $SUI_CLI_VERSION)"
docker build \
    --build-arg "SUI_FORK_REV=$SUI_FORK_REV" \
    --build-arg "SUI_CLI_VERSION=$SUI_CLI_VERSION" \
    -f "$DOCKERFILE" -t "$IMAGE" "$HERE"

echo "OK: $IMAGE"
