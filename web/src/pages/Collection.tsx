import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getCollections, getNFTs } from "@/lib/market";
import { NftCard } from "@/components/browse/NftCard";
import { ImageViewer } from "@/components/item/ImageViewer";

export default function Collection() {
  const { id } = useParams<{ id: string }>();
  const { data: collections = [], isLoading } = useQuery({
    queryKey: ["collections"],
    queryFn: () => getCollections(),
  });
  const { data: nfts = [], isLoading: nftsLoading } = useQuery({
    queryKey: ["nfts"],
    queryFn: () => getNFTs(),
  });

  const collection = collections.find((c) => c.id === id);
  const collectionNFTs = nfts.filter((n) => n.collectionID === id);

  if (isLoading || nftsLoading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="skeleton-card w-64 h-64" />
      </div>
    );
  }

  if (!collection) {
    return (
      <div className="min-h-screen bg-surface flex flex-col items-center justify-center py-20 px-4">
        <h1 className="text-2xl font-semibold text-text mb-2">Collection not found</h1>
        <p className="text-muted">The collection you're looking for doesn't exist.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8 mb-8">
          <div className="flex-1">
            <div className="relative aspect-square overflow-hidden rounded-2xl border border-border bg-surface">
              <ImageViewer src={""} alt={collection.name} />
            </div>
          </div>
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-text mb-2">{collection.name}</h1>
            <p className="text-muted mb-4">Collection by {collection.creator.slice(0, 8)}…</p>
            <div className="flex gap-4">
              <span className="text-muted">{collection.supply} items</span>
              <span className="px-2 py-1 rounded-md bg-surface/50 text-xs text-muted border border-border">
                Creator: {collection.creator.slice(0, 6)}…
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-text">Items ({collectionNFTs.length})</h2>
        </div>

        {collectionNFTs.length === 0 ? (
          <div className="empty-state">
            <p className="text-lg">No items in this collection</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {collectionNFTs.map((nft) => (
              <NftCard key={`${nft.collectionID}-${nft.id}`} nft={nft} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
