import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { getMarketplaceMode, getNFTs } from "@/lib/market";
import { getListingsPage, getOffersPage, DEMO_LISTINGS, DEMO_NFTS } from "@/lib/market";
import { ImageViewer } from "@/components/item/ImageViewer";
import { PriceBox } from "@/components/item/PriceBox";
import { BuyButton } from "@/components/item/BuyButton";
import { OfferDialog } from "@/components/item/OfferDialog";
import { ListDialog } from "@/components/item/ListDialog";
import { formatRoyalty, formatGnot } from "@/lib/format";
import { CHAIN } from "@/config/chain";
import { useWallet } from "@/hooks/useWallet";
import { useTx } from "@/hooks/useTx";

export default function Item() {
  const { collection, tokenId } = useParams<{ collection: string; tokenId: string }>();
  const tokenID = parseInt(tokenId || "0", 10);
  const [offerOpen, setOfferOpen] = useState(false);
  const [listOpen, setListOpen] = useState(false);
  const [cancelError, setCancelError] = useState("");
  const { address } = useWallet();
  const { broadcast, confirm, isPending: isCancelling } = useTx();

  const { data: nfts = [], isLoading } = useQuery({
    queryKey: ["nfts"],
    queryFn: () => getNFTs(),
  });

  const { data: listings = [] } = useQuery({
    queryKey: ["listings"],
    queryFn: () => getListingsPage(0, 100),
  });

  const { data: offers = [] } = useQuery({
    queryKey: ["offers"],
    queryFn: () => getOffersPage(0, 100),
  });

  const { data: marketplaceMode } = useQuery({
    queryKey: ["marketplace-mode"],
    queryFn: getMarketplaceMode,
  });

  const nft = nfts.find((n) => n.collectionID === collection && n.id === tokenID) ||
    DEMO_NFTS.find((n) => n.collectionID === collection && n.id === tokenID);
  const listing = [...listings, ...DEMO_LISTINGS].find((l) => l.collectionID === collection && l.tokenID === tokenID);
  const offer = offers.find((o) => o.collectionID === collection && o.tokenID === tokenID);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="skeleton-card w-64 h-96" />
      </div>
    );
  }

  if (!nft) {
    return (
      <div className="min-h-screen bg-surface flex flex-col items-center justify-center py-20 px-4">
        <h1 className="text-2xl font-semibold text-text mb-2">NFT not found</h1>
        <p className="text-muted">The NFT you're looking for doesn't exist.</p>
      </div>
    );
  }

  const isDemo = Boolean(nft.isDemo);
  const isOwner = !isDemo && !!address && nft.owner.toLowerCase() === address.toLowerCase();
  const hasListing = !!listing;
  const hasOffer = !!offer;

  const handleCancelListing = async () => {
    setCancelError("");
    confirm();
    try {
      const mode = await getMarketplaceMode();
      await broadcast(
        [{
          type: "/vm.m_call",
          value: {
            caller: "",
            send: "",
            pkg_path: mode === "legacy" ? CHAIN.collectionRealm : CHAIN.marketRealm,
            func: mode === "legacy" ? "CancelListing" : "Cancel",
            args: mode === "legacy"
              ? [tokenID.toString()]
              : [collection || "", tokenID.toString()],
          },
        }],
        "Gno Gallery: Cancel Listing"
      );
    } catch (error) {
      setCancelError(error instanceof Error ? error.message : "Unable to cancel listing.");
    }
  };

  return (
    <div className="min-h-screen bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <nav className="mb-6">
          <ol className="flex items-center gap-2 text-sm text-muted">
            <li><a href="/" className="hover:text-text">Home</a></li>
            <li><span className="mx-1">/</span></li>
            <li><a href={`/collection/${collection || ""}`} className="hover:text-text">{collection}</a></li>
            <li><span className="mx-1">/</span></li>
            <li><span className="text-text">#{nft.id}</span></li>
          </ol>
        </nav>

        <div className="lg:grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7">
            <ImageViewer src={nft.imageURI} alt={nft.name} />
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="px-2 py-1 rounded-md bg-surface border border-border text-xs text-muted">
                Collection: {collection || ""}
              </span>
              <span className="px-2 py-1 rounded-md bg-surface border border-border text-xs text-muted">
                Token #{nft.id}
              </span>
              {nft.royaltyBPS > 0 && (
                <span className="px-2 py-1 rounded-md bg-surface border border-border text-xs text-muted">
                  Royalty: {formatRoyalty(nft.royaltyBPS)}
                </span>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <h1 className="text-3xl font-bold text-text mb-2">{nft.name}</h1>
            <p className="text-muted mb-6">{nft.description || "No description available."}</p>

            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-medium text-muted mb-2">Price</h3>
                <PriceBox
                  price={listing?.price || "0"}
                  royaltyBPS={nft.royaltyBPS}
                  showFeeBreakdown
                />
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-medium text-muted mb-2">Owner</h3>
                <div className="flex items-center gap-2">
                  <span className="text-muted">{nft.owner.slice(0, 6)}…{nft.owner.slice(-4)}</span>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-medium text-muted mb-2">Creator</h3>
                <div className="flex items-center gap-2">
                  <span className="text-muted">{nft.creator.slice(0, 6)}…{nft.creator.slice(-4)}</span>
                </div>
              </div>
            </div>

            {isDemo && (
              <div className="mt-6 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200">
                Demo listing preview. This sample item is not on-chain and cannot be purchased.
              </div>
            )}

            <div className="mt-8 space-y-3">
              {isDemo ? null : isOwner && hasListing ? (
                <button onClick={handleCancelListing} disabled={isCancelling} className="btn btn-outline w-full">
                  {isCancelling ? "Cancelling…" : "Cancel Listing"}
                </button>
              ) : isOwner ? (
                <>
                  <button onClick={() => setListOpen(true)} className="btn btn-primary w-full">
                    List for Sale
                  </button>
                  <button className="btn btn-outline w-full">Transfer</button>
                </>
              ) : hasListing ? (
                <BuyButton
                  nftId={tokenID}
                  price={listing.price}
                  collectionID={collection || ""}
                  tokenID={tokenID}
                  onSuccess={() => setListOpen(false)}
                />
              ) : marketplaceMode === "legacy" ? (
                <p className="text-sm text-muted">Offers are not supported by this deployed marketplace contract.</p>
              ) : hasOffer ? (
                <>
                  <button
                    onClick={() => setOfferOpen(true)}
                    className="btn btn-primary w-full"
                  >
                    Accept Offer · {formatGnot(offer.price)} GNOT
                  </button>
                  <button onClick={() => setOfferOpen(true)} className="btn btn-outline w-full">
                    Make Counter Offer
                  </button>
                </>
              ) : (
                <button onClick={() => setOfferOpen(true)} className="btn btn-primary w-full">
                  Make an Offer
                </button>
              )}
              {cancelError && <p className="text-sm text-danger" role="alert">{cancelError}</p>}
            </div>

            <div className="mt-8 border-t border-border pt-6">
              <h3 className="text-sm font-semibold text-text mb-4">Details</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted">Realm</span>
                  <span className="text-text">{CHAIN.collectionRealm}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Token ID</span>
                  <span className="text-text tabular-nums">#{nft.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Image URI</span>
                  <span className="text-muted truncate max-w-xs">{nft.imageURI}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Metadata URI</span>
                  <span className="text-muted truncate max-w-xs">{nft.metadataURI}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {offerOpen && (
          <OfferDialog
            open={offerOpen}
            onClose={() => setOfferOpen(false)}
            collectionID={collection || ""}
            tokenID={tokenID}
            onSuccess={() => {
              setOfferOpen(false);
            }}
          />
        )}

        {listOpen && (
          <ListDialog
            open={listOpen}
            onClose={() => setListOpen(false)}
            collectionID={collection || ""}
            tokenID={tokenID}
            onSuccess={() => {
              setListOpen(false);
            }}
          />
        )}
      </div>
    </div>
  );
}
