# Patched sui-fork image

The sandbox cannot run on a stock `sui-fork` build: the fork process aborts as
soon as a DEEP or USDC transaction executes. This directory is the build
context for the patched image the stack uses instead.

## What is patched

`sui-fork/patch-fork.py` edits two files of the sui source before the build.
Both are workarounds for upstream defects listed in
[`../../SUI-FORK-ISSUES.md`](../../SUI-FORK-ISSUES.md):

| Issue | File                                | Change                                                         |
| ----- | ----------------------------------- | -------------------------------------------------------------- |
| #1    | `crates/sui-fork/src/store.rs`      | Five `todo!()` index stubs return empty results, not an abort. |
| #5    | `crates/sui-fork/src/gql/client.rs` | `availableRange` lookups are memoized instead of re-queried.   |

The script fails the build if the code it expects is not there, so bumping
`SUI_FORK_REV` to a rev where the source moved is caught at build time.

## How it is used

`sandbox/devstack-plugins/devstack.config.ts` points devstack at this
directory, so `pnpm deploy-all` builds the image on first boot and reuses it
afterwards. Nothing has to be built by hand.

Image precedence in the stack config:

1. `DEVSTACK_SUI_FORK_IMAGE=<registry-ref>` pulls a prebuilt image.
2. `FORK_IMAGE_CONTEXT=<abs path>` builds another context with the same layout.
3. Otherwise this directory is built.

## Building by hand

```bash
./build.sh                                   # sui-fork-patched:<rev prefix>
IMAGE=<registry>/<name>:<tag> ./build.sh     # custom tag, e.g. before a push
```

A cold build compiles `sui-fork` from source and takes 10 to 30 minutes.

## Layout

The layout mirrors the `images/` directory of `@mysten-incubation/devstack`,
which is what devstack expects from a custom build context.

| Path                        | Origin                                                   |
| --------------------------- | -------------------------------------------------------- |
| `sui-fork/Dockerfile`       | Ours. Devstack's Dockerfile plus tarball source + patch. |
| `sui-fork/patch-fork.py`    | Ours.                                                    |
| `sui-fork/entrypoint.sh`    | Copied from devstack 0.7.0 (tabs re-indented to spaces). |
| `_shared/signal-forward.sh` | Copied from devstack 0.7.0 (tabs re-indented to spaces). |

When the devstack version is bumped, re-copy the two vendored files from
`node_modules/@mysten-incubation/devstack/images/`.
