import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getNFTs } from "@/lib/market";
import { NftCard } from "@/components/browse/NftCard";

export default function Profile() {
  const { address } = useParams<{ address: string }>();
  const { data: nfts = [], isLoading } = useQuery({
    queryKey: ["nfts"],
    queryFn: () => getNFTs(),
  });

  const ownedNFTs = nfts.filter((n) => n.owner.toLowerCase() === address?.toLowerCase());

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
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          <div className="flex-1 max-w-md">
            <div className="flex flex-col items-center">
              <div className="h-24 w-24 rounded-full bg-surface border border-border flex items-center justify-center mb-4">
                <span className="text-2xl font-bold text-text">{address?.slice(0, 1).toUpperCase()}</span>
              </div>
              <h1 className="text-2xl font-bold text-text">{address}</h1>
              <p className="text-muted">Wallet address</p>
            </div>
          </div>

          <div className="flex-1">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-text">Owned NFTs ({ownedNFTs.length})</h2>
            </div>

            {ownedNFTs.length === 0 ? (
              <div className="empty-state">
                <p className="text-lg">No NFTs owned</p>
                <p className="text-sm mt-2 text-muted">Connect your wallet and mint or collect some NFTs.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {ownedNFTs.map((nft) => (
                  <NftCard key={`${nft.collectionID}-${nft.id}`} nft={nft} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
