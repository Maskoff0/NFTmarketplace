import { Link } from "react-router-dom";
import { formatGnot, formatRoyalty } from "@/lib/format";
import { resolveIPFS } from "@/lib/metadata";
import { nftKey } from "@/lib/market";
import type { NFT } from "@/hooks/useListing";

interface NftCardProps {
  nft: NFT;
  listing?: { price: string; expiresAt: string };
  offer?: { price: string; expiresAt: string };
}

export function NftCard({ nft, listing, offer }: NftCardProps) {
  const imageUrl = resolveIPFS(nft.imageURI);
  const hasListing = !!listing;
  const hasOffer = !!offer;

  return (
    <article className="nft-card group">
      <div className="relative aspect-square overflow-hidden rounded-lg bg-surface">
        <img
          src={imageUrl}
          alt={nft.name}
          className="w-full h-full object-cover transition-opacity group-hover:opacity-90"
          loading="lazy"
        />
        {hasListing && (
          <span className="absolute top-2 left-2 status-badge status-listed">
            {formatGnot(listing.price)} GNOT
          </span>
        )}
        {nft.isDemo && (
          <span className="absolute top-2 right-2 status-badge bg-black/70 text-white">
            Demo
          </span>
        )}
        {hasOffer && !hasListing && (
          <span className="absolute top-2 left-2 status-badge status-offer">
            Offer: {formatGnot(offer.price)}
          </span>
        )}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-opacity" />
      </div>
      <div className="mt-3">
        <Link to={`/item/${nft.collectionID}/${nft.id}`} className="block">
          <h3 className="font-semibold text-text truncate">{nft.name}</h3>
          <p className="text-sm text-muted truncate">{nft.description || "No description"}</p>
        </Link>
        <div className="mt-1 flex items-center gap-2">
          <span className="text-xs text-muted">{formatRoyalty(nft.royaltyBPS)} royalty</span>
        </div>
      </div>
    </article>
  );
}

interface NftGridProps {
  nfts: NFT[];
  listings: Record<string, { price: string; expiresAt: string }>;
  offers: Record<string, { price: string; expiresAt: string }>;
}

export function NftGrid({ nfts, listings, offers }: NftGridProps) {
  if (nfts.length === 0) {
    return (
      <div className="empty-state">
        <p className="text-lg">No NFTs found</p>
        <p className="text-sm mt-2">Try adjusting your filters or mint a new piece.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
      {nfts.map((nft) => (
        <NftCard
          key={`${nft.collectionID}-${nft.id}`}
          nft={nft}
          listing={listings[nftKey(nft.collectionID, nft.id)]}
          offer={offers[nftKey(nft.collectionID, nft.id)]}
        />
      ))}
    </div>
  );
}
