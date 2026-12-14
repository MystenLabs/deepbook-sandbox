# Patched sui-fork image for the DeepBook sandbox. Same shape as devstack's
# bundled images/sui-fork/Dockerfile (@mysten-incubation/devstack 0.7.0), with
# two differences:
#   1. the source is a GitHub tarball of SUI_FORK_REV instead of a git clone
#      (the clone of the sui monorepo inside Docker is slow and flaky);
#   2. patch-fork.py is applied before the build (see ../README.md).
#
# Build context is the parent directory (sandbox/docker/sui-fork-patched):
#   docker build -f sui-fork/Dockerfile .
# devstack passes SUI_FORK_REV / SUI_CLI_VERSION as build args; the defaults
# below keep a plain `docker build` (and CI image builders) working. Keep the
# default rev in sync with FORK_REV in sandbox/devstack-plugins/devstack.config.ts.
FROM rust:1.90-bookworm AS builder

ARG SUI_FORK_REV=16f1402387c7ce0f9310e57610428efec930dbf4

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        ca-certificates clang cmake curl git libclang-dev libpq-dev libssl-dev pkg-config protobuf-compiler python3 \
    && rm -rf /var/lib/apt/lists/*

COPY sui-fork/patch-fork.py /src/patch-fork.py

# The tarball has no .git, so bin_version!()'s `git describe` cannot run —
# GIT_REVISION must be exported or the build panics at compile time.
RUN set -eux; \
    test -n "$SUI_FORK_REV"; \
    mkdir -p /src/sui; \
    curl -fsSL --retry 5 --retry-delay 5 \
        "https://codeload.github.com/MystenLabs/sui/tar.gz/${SUI_FORK_REV}" \
        | tar -xz -C /src/sui --strip-components=1; \
    python3 /src/patch-fork.py /src/sui; \
    cd /src/sui; \
    GIT_REVISION="$SUI_FORK_REV" cargo build --release -p sui-fork; \
    strip /src/sui/target/release/sui-fork

FROM ubuntu:24.04

ARG SUI_CLI_VERSION=devnet-v1.71.0
ARG TARGETARCH

RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates curl gawk git libpq5 libssl3 \
    && rm -rf /var/lib/apt/lists/*

RUN set -eux; \
    test -n "$SUI_CLI_VERSION"; \
    case "$TARGETARCH" in \
        arm64) SUI_PLATFORM=ubuntu-aarch64 ;; \
        amd64) SUI_PLATFORM=ubuntu-x86_64 ;; \
        *) echo "unsupported TARGETARCH=$TARGETARCH" >&2; exit 1 ;; \
    esac; \
    url="https://github.com/MystenLabs/sui/releases/download/${SUI_CLI_VERSION}/sui-${SUI_CLI_VERSION}-${SUI_PLATFORM}.tgz"; \
    curl -fsSL "$url" -o /tmp/sui.tgz; \
    mkdir -p /tmp/sui-unpack; \
    tar -xzf /tmp/sui.tgz -C /tmp/sui-unpack; \
    find /tmp/sui-unpack -maxdepth 2 -type f -executable -exec mv {} /usr/local/bin/ \; ; \
    rm -rf /tmp/sui.tgz /tmp/sui-unpack; \
    sui --version

COPY --from=builder /src/sui/target/release/sui-fork /usr/local/bin/sui-fork
COPY _shared/signal-forward.sh /usr/local/lib/devstack/signal-forward.sh
COPY sui-fork/entrypoint.sh /usr/local/bin/devstack-sui-fork-entrypoint.sh
RUN chmod +x /usr/local/bin/devstack-sui-fork-entrypoint.sh

ENV RUST_LOG=info,sui_fork=info,sui=info

EXPOSE 9000

ENTRYPOINT ["/usr/local/bin/devstack-sui-fork-entrypoint.sh"]
