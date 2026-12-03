import { useState } from "react";
import { formatRelativeTime, formatGnot } from "@/lib/format";
import { resolveIPFS } from "@/lib/metadata";
import { useNFTs } from "@/hooks/useNFTs";
import { useListings } from "@/hooks/useListings";
import { useOffers } from "@/hooks/useListings";

export default function Activity() {
  const [tab, setTab] = useState<"sales" | "listings" | "offers">("sales");

  const { data: nfts = [], isLoading } = useNFTs();
  const { data: listings = [] } = useListings();
  const { data: offers = [] } = useOffers();

  const sales = listings.map((l) => ({
    type: "sale" as const,
    nftId: l.tokenID,
    collection: l.collectionID,
    price: l.price,
    time: l.expiresAt,
    actor: l.seller,
  }));
  const newListings = listings.map((l) => ({
    type: "listing" as const,
    nftId: l.tokenID,
    collection: l.collectionID,
    price: l.price,
    time: l.expiresAt,
    actor: l.seller,
  }));
  const newOffers = offers.map((o) => ({
    type: "offer" as const,
    nftId: o.tokenID,
    collection: o.collectionID,
    price: o.price,
    time: o.expiresAt,
    actor: o.buyer,
  }));

  const allActivity = [...sales, ...newListings, ...newOffers].sort(
    (a, b) => Number(b.time) - Number(a.time)
  );

  const filtered = allActivity.filter(
    (a) =>
      tab === "sales"
        ? a.type === "sale"
        : tab === "listings"
          ? a.type === "listing"
          : a.type === "offer"
  );

  const getNFT = (collectionID: string, tokenID: number) =>
    nfts.find((n) => n.collectionID === collectionID && n.id === tokenID);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="skeleton-card w-64 h-96" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-text">Activity</h1>
          <p className="text-muted">
            Recent sales, listings, and offers across the marketplace.
          </p>
        </div>

        <div className="flex gap-2 mb-6">
          {(["sales", "listings", "offers"] as const).map((key) => {
            const label = key.charAt(0).toUpperCase() + key.slice(1);
            return (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  tab === key
                    ? "bg-accent text-white"
                    : "bg-surface border border-border text-muted hover:bg-gray-50 dark:hover:bg-gray-700"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border">
                <th className="pb-3 text-xs font-medium text-muted">Type</th>
                <th className="pb-3 text-xs font-medium text-muted">NFT</th>
                <th className="pb-3 text-xs font-medium text-muted">Price</th>
                <th className="pb-3 text-xs font-medium text-muted">Actor</th>
                <th className="pb-3 text-xs font-medium text-muted">Time</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-muted">
                    No activity yet
                  </td>
                </tr>
              ) : (
                <>
                  {filtered.map((activity) => {
                    const nft = getNFT(activity.collection, activity.nftId);
                    return (
                      <tr
                        key={`${activity.type}-${activity.nftId}-${activity.time}`}
                        className="border-b border-border hover:bg-gray-50 dark:hover:bg-gray-700/50"
                      >
                        <td className="py-4">
                          <span
                            className={`px-2 py-1 rounded-md text-xs font-medium ${
                              activity.type === "sale"
                                ? "bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400"
                                : activity.type === "listing"
                                  ? "bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400"
                                  : "bg-purple-50 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400"
                            }`}
                          >
                            {activity.type === "sale"
                              ? "Sold"
                              : activity.type === "listing"
                                ? "Listed"
                                : "Offer"}
                          </span>
                        </td>
                        <td className="py-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={nft ? resolveIPFS(nft.imageURI) : ""}
                              alt={nft?.name || ""}
                              className="w-8 h-8 rounded-lg object-cover"
                              loading="lazy"
                            />
                            <div>
                              <p className="text-sm text-text">
                                {nft?.name || "Unknown NFT"}
                              </p>
                              <p className="text-xs text-muted">
                                #{activity.nftId}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4">
                          <span className="text-sm text-text tabular-nums">
                            {formatGnot(activity.price)}
                          </span>
                          <span className="text-muted">GNOT</span>
                        </td>
                        <td className="py-4">
                          <div className="flex items-center gap-2">
                            <div
                              className="h-6 w-6 rounded-full bg-surface flex items-center justify-center text-xs font-bold"
                            >
                              {activity.actor.slice(0, 2).toUpperCase()}
                            </div>
                            <span className="text-sm">
                              {activity.actor.slice(0, 6)}…
                              {activity.actor.slice(-4)}
                            </span>
                          </div>
                        </td>
                        <td className="py-4">
                          <span className="text-sm text-muted tabular-nums">
                            {formatRelativeTime(activity.time)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
