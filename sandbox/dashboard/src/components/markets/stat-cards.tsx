import type { PoolOrders, BookShape, PoolDetailsView } from "./types";
import { StatCard } from "./helpers";
import { formatPrice } from "./helpers";

/* ------------------------------------------------------------------ */
/*  Stat cards grid                                                    */
/* ------------------------------------------------------------------ */

interface StatCardsProps {
    pool: PoolOrders | undefined;
    shape: BookShape | undefined;
    poolDetails?: PoolDetailsView;
    poolDetailsLoading?: boolean;
    pair: string;
    isLoading: boolean;
}

export function StatCards({
    pool,
    shape,
    poolDetails,
    poolDetailsLoading,
    pair,
    isLoading,
}: StatCardsProps) {
    // Compute spread in absolute terms
    let spreadAbsolute: number | null = null;
    if (pool && shape) {
        const bids = pool.orders.filter((o) => o.isBid);
        const asks = pool.orders.filter((o) => !o.isBid);
        const bestBid = bids.length > 0 ? Math.max(...bids.map((o) => o.price)) : null;
        const bestAsk = asks.length > 0 ? Math.min(...asks.map((o) => o.price)) : null;
        if (bestBid != null && bestAsk != null) {
            spreadAbsolute = bestAsk - bestBid;
        }
    }

    const pdLoading = poolDetailsLoading ?? false;

    return (
        <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    label="On-chain Mid Price"
                    isLoading={pdLoading}
                    tooltip="Midpoint between best bid and best ask on the pool's order book"
                >
                    {poolDetails ? Number(poolDetails.midPrice).toFixed(6) : "—"}
                </StatCard>
                <StatCard
                    label="Tick Size"
                    isLoading={pdLoading}
                    tooltip="Smallest allowed price increment for orders"
                >
                    {poolDetails?.tickSize ?? "—"}
                </StatCard>
                <StatCard
                    label="Lot Size"
                    isLoading={pdLoading}
                    tooltip="Smallest allowed quantity increment for orders"
                >
                    {poolDetails?.lotSize ?? "—"}
                </StatCard>
                <StatCard
                    label="Min Size"
                    isLoading={pdLoading}
                    tooltip="Minimum order quantity allowed on this pool"
                >
                    {poolDetails?.minSize ?? "—"}
                </StatCard>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    label="Mid Price"
                    isLoading={isLoading}
                    tooltip="Midpoint of the best bid and ask currently displayed"
                >
                    {pool?.midPrice != null ? formatPrice(pool.midPrice, pair) : "—"}
                </StatCard>
                <StatCard
                    label="Spread"
                    isLoading={isLoading}
                    tooltip="Price gap between best bid and ask, in basis points"
                >
                    {shape ? (
                        <>
                            {shape.spreadBps} bps
                            {spreadAbsolute != null && (
                                <span className="ml-1 text-zinc-500 text-xs">
                                    ({formatPrice(spreadAbsolute, pair)})
                                </span>
                            )}
                        </>
                    ) : (
                        "—"
                    )}
                </StatCard>
                <StatCard
                    label="Displayed Levels"
                    isLoading={isLoading}
                    tooltip="Number of price levels currently shown, bids and asks together"
                >
                    {pool?.orders.length ?? "—"}
                </StatCard>
                <StatCard
                    label="Levels / Side"
                    isLoading={isLoading}
                    tooltip="Maximum number of price levels read from each side of the book"
                >
                    {shape?.levelsPerSide ?? "—"}
                </StatCard>
            </div>
        </>
    );
}
