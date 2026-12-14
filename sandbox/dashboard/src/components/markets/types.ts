export interface Order {
    orderId: string;
    price: number;
    quantity: number;
    isBid: boolean;
}

export interface PoolOrders {
    pair: string;
    poolId: string;
    midPrice: number | null;
    orders: Order[];
}

/** Shape of the displayed book, measured from the levels read off the chain. */
export interface BookShape {
    spreadBps: number;
    levelsPerSide: number;
}

/** The slice of pool details the stat cards render — assembled from
 *  manifest pins + the measured book mid (devInspect is dead on the fork). */
export interface PoolDetailsView {
    midPrice: number;
    tickSize: number;
    lotSize: number;
    minSize: number;
}

export interface OrderBookRow {
    price: number;
    size: number;
    cumulative: number;
    isBid: boolean;
}

export interface DepthPoint {
    price: number;
    bidDepth: number | null;
    askDepth: number | null;
}
