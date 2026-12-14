#!/usr/bin/env python3
"""Source patches applied to sui-fork before the image build.

Usage: patch-fork.py <path-to-sui-checkout>

Two workarounds, both described in sandbox/SUI-FORK-ISSUES.md:

#1: the five `todo!("not supported yet")` RpcIndexes stubs in store.rs abort
    the whole fork process when any RPC reaches them. They become benign
    empties, so the caller sees "no data" instead of the chain dying.
#5: the availableRange lookups in gql/client.rs query mainnet on every
    checkpoint read. The first answer is memoized for the process lifetime.

Every replacement asserts that the code it expects is present exactly once, so
a rev where the source moved fails the build instead of silently shipping an
unpatched binary.
"""

import pathlib
import sys

STUB = 'todo!("not supported yet")'

# Replacements in file order: dynamic_field_iter, get_coin_info, get_balance,
# balance_iter, package_versions_iter.
STUB_REPLACEMENTS = [
    "Ok(Box::new(std::iter::empty()))",
    "Ok(None)",
    "Ok(None)",
    "Ok(Box::new(std::iter::empty()))",
    "Ok(Box::new(std::iter::empty()))",
]

CHECKPOINT_RANGE_OLD = """\
        let checkpoint_low = block_on!(queries::available_range_query::query("Checkpoint", self))?;
        let transaction_low =
            block_on!(queries::available_range_query::query("Transaction", self))?;
        Ok(checkpoint_low.max(transaction_low))"""

CHECKPOINT_RANGE_NEW = """\
        static CACHE: std::sync::OnceLock<CheckpointSequenceNumber> = std::sync::OnceLock::new();
        if let Some(v) = CACHE.get() {
            return Ok(*v);
        }
        let checkpoint_low = block_on!(queries::available_range_query::query("Checkpoint", self))?;
        let transaction_low =
            block_on!(queries::available_range_query::query("Transaction", self))?;
        let v = checkpoint_low.max(transaction_low);
        let _ = CACHE.set(v);
        Ok(v)"""

OBJECT_RANGE_OLD = """\
        block_on!(queries::available_range_query::query("Object", self))
    }"""

OBJECT_RANGE_NEW = """\
        static CACHE: std::sync::OnceLock<CheckpointSequenceNumber> = std::sync::OnceLock::new();
        if let Some(v) = CACHE.get() {
            return Ok(*v);
        }
        let v = block_on!(queries::available_range_query::query("Object", self))?;
        let _ = CACHE.set(v);
        Ok(v)
    }"""


def patch_store(root: pathlib.Path) -> None:
    path = root / "crates/sui-fork/src/store.rs"
    source = path.read_text()
    found = source.count(STUB)
    if found != len(STUB_REPLACEMENTS):
        sys.exit(f"{path}: expected {len(STUB_REPLACEMENTS)} todo!() stubs, found {found}")
    for replacement in STUB_REPLACEMENTS:
        source = source.replace(STUB, replacement, 1)
    path.write_text(source)


def patch_client(root: pathlib.Path) -> None:
    path = root / "crates/sui-fork/src/gql/client.rs"
    source = path.read_text()
    for old in (CHECKPOINT_RANGE_OLD, OBJECT_RANGE_OLD):
        if source.count(old) != 1:
            sys.exit(f"{path}: availableRange code not found exactly once; it moved at this rev")
    source = source.replace(CHECKPOINT_RANGE_OLD, CHECKPOINT_RANGE_NEW)
    source = source.replace(OBJECT_RANGE_OLD, OBJECT_RANGE_NEW)
    path.write_text(source)


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    root = pathlib.Path(sys.argv[1])
    patch_store(root)
    patch_client(root)
    print("patched store.rs (5 stubs) and gql/client.rs (availableRange memo)")


if __name__ == "__main__":
    main()
