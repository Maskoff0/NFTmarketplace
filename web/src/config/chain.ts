export const CHAIN = {
  chainId: import.meta.env.VITE_CHAIN_ID ?? "onyx-1",
  rpc: import.meta.env.VITE_RPC ?? "https://rpc.latest.testnets.gno.land:443",
  collectionRealm:
    import.meta.env.VITE_COLLECTION_REALM ??
    "gno.land/r/g1t2mur5wq232ynst7tn2dfvq3qvppp3s0rkk6xm/nftmarketplace",
  marketRealm:
    import.meta.env.VITE_MARKET_REALM ??
    "gno.land/r/g1t2mur5wq232ynst7tn2dfvq3qvppp3s0rkk6xm/nftmarket",
  nativeDenom: "ugnot",
  explorer: "https://latest.testnets.gno.land",
};

export const GNOT_SCALE = 1_000_000n;
