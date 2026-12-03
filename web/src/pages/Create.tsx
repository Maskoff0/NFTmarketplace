import { useState } from "react";
import { Link } from "react-router-dom";
import { LuImage, LuFileText, LuUpload } from "react-icons/lu";
import { useTx } from "@/hooks/useTx";
import { CHAIN, GNOT_SCALE } from "@/config/chain";
import { resolveIPFS } from "@/lib/metadata";
import { parseGnot } from "@/lib/format";
import { getMarketplaceMode, getNFTs, type NFT } from "@/lib/market";
import { useWallet } from "@/hooks/useWallet";
import { getRealmAddress } from "@/lib/chain";

export default function Create() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [metadataFile, setMetadataFile] = useState<File | null>(null);
  const [imageURI, setImageURI] = useState("");
  const [metadataURI, setMetadataURI] = useState("");
  const [uploading, setUploading] = useState(false);
  const [listPrice, setListPrice] = useState("1");
  const [mintedNFT, setMintedNFT] = useState<NFT | null>(null);
  const [mintHasConfirmed, setMintHasConfirmed] = useState(false);
  const [flowError, setFlowError] = useState("");
  const [listingApprovalPending, setListingApprovalPending] = useState(false);
  const [listingWasDeclined, setListingWasDeclined] = useState(false);
  const [listingNeedsSetup, setListingNeedsSetup] = useState(false);
  const { address } = useWallet();
  const { broadcast, confirm, failure, isPending, isSuccess, isFailed, tx } = useTx();

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setUploading(true);
    try {
      // In production, this would call the IPFS pinning service
      // For now, we'll use a placeholder - the user can also paste a URI directly
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch(import.meta.env.VITE_API_URL || "https://api.pinata.cloud/pinning/pinFileToIPFS", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json();
      setImageURI(`ipfs://${data.IpfsHash || data.Hash}`);
    } catch (err: any) {
      // Fallback: user can paste URI manually
      console.error("IPFS upload failed:", err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleMetadataUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMetadataFile(file);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch(import.meta.env.VITE_API_URL || "https://api.pinata.cloud/pinning/pinFileToIPFS", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json();
      setMetadataURI(`ipfs://${data.IpfsHash || data.Hash}`);
    } catch (err: any) {
      console.error("IPFS upload failed:", err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleMint = async (e: React.FormEvent) => {
    e.preventDefault();
    setFlowError("");
    setListingWasDeclined(false);
    setListingNeedsSetup(false);
    confirm();
    let mintConfirmed = mintHasConfirmed;
    try {
      if (!address) throw new Error("Connect your Adena wallet before minting.");
      const cleanImageURI = imageURI.trim();
      const cleanMetadataURI = metadataURI.trim();
      if (![cleanImageURI, cleanMetadataURI].every((uri) => uri.startsWith("https://") || uri.startsWith("ipfs://"))) {
        throw new Error("Use https:// or ipfs:// for both the image and metadata URIs.");
      }
      const priceUGNOT = parseGnot(listPrice);
      if (uploading) throw new Error("Wait for the file upload to finish before minting.");
      const marketplaceMode = await getMarketplaceMode();

      let minted = mintedNFT || undefined;
      if (!mintConfirmed) {
        const existingNFTs = await getNFTs();
        const existingIDs = new Set(existingNFTs.map((nft) => nft.id));
        await broadcast(
          [{
            type: "/vm.m_call",
            value: {
              caller: "",
              send: `${GNOT_SCALE}${CHAIN.nativeDenom}`,
              pkg_path: CHAIN.collectionRealm,
              func: "MintNFT",
              args: [name, description, cleanImageURI, cleanMetadataURI],
            },
          }],
          "Gno Gallery: Mint NFT"
        );
        mintConfirmed = true;
        setMintHasConfirmed(true);

        for (let attempt = 0; attempt < 8 && !minted; attempt++) {
          const currentNFTs = await getNFTs();
          minted = currentNFTs
            .filter((nft) =>
              !existingIDs.has(nft.id) &&
              nft.creator.toLowerCase() === address.toLowerCase() &&
              nft.owner.toLowerCase() === address.toLowerCase() &&
              nft.name === name &&
              nft.imageURI === cleanImageURI &&
              nft.metadataURI === cleanMetadataURI
            )
            .sort((a, b) => b.id - a.id)[0];
          if (!minted && attempt < 7) {
            await new Promise((resolve) => window.setTimeout(resolve, 1000));
          }
        }
      }
      if (!minted) {
        throw new Error("Mint confirmed, but the new token ID could not be read yet. Refresh your profile before trying to list it.");
      }

      setMintedNFT(minted);
      const expiresAt = String(Math.floor(Date.now() / 1000) + 30 * 24 * 60 * 60);
      setListingApprovalPending(true);
      confirm();
      await new Promise<void>((resolve) => window.requestAnimationFrame(() => resolve()));
      if (marketplaceMode === "legacy") {
        await broadcast(
          [{
            type: "/vm.m_call",
            value: {
              caller: "",
              send: "",
              pkg_path: CHAIN.collectionRealm,
              func: "ListNFT",
              args: [minted.id.toString(), priceUGNOT],
            },
          }],
          "Gno Gallery: List Minted NFT"
        );
      } else {
        await broadcast(
          [
            {
              type: "/vm.m_call",
              value: {
                caller: "",
                send: "",
                pkg_path: CHAIN.collectionRealm,
                func: "Approve",
                args: [getRealmAddress(CHAIN.marketRealm), minted.id.toString()],
              },
            },
            {
              type: "/vm.m_call",
              value: {
                caller: "",
                send: "",
                pkg_path: CHAIN.marketRealm,
                func: "List",
                args: ["default", minted.id.toString(), priceUGNOT, expiresAt],
              },
            },
          ],
          "Gno Gallery: List Minted NFT"
        );
      }
      setListingApprovalPending(false);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Transaction failed.";
      failure(message);
      setListingApprovalPending(false);
      const listingDeclined = mintConfirmed && /rejected by the user|user rejected|denied by the user/i.test(message);
      const errorText = message.toLowerCase();
      const needsSetup = mintConfirmed && (
        errorText.includes("name approve not declared") ||
        (errorText.includes("package not found") && errorText.includes("nftmarket"))
      );
      setListingWasDeclined(listingDeclined);
      setListingNeedsSetup(needsSetup);
      setFlowError(listingDeclined
        ? "Mint succeeded. The marketplace listing request was declined in Adena, so the NFT is not listed yet. Choose Retry Listing when you are ready."
        : needsSetup
          ? `Mint succeeded, but the deployed contracts are not ready for listing. Deploy compatible collection and marketplace realms, and register the default collection before retrying. Collection: ${CHAIN.collectionRealm}. Marketplace: ${CHAIN.marketRealm}.`
        : mintConfirmed
          ? `NFT minted, but automatic listing did not complete: ${message}`
          : message);
    }
  };

  return (
    <div className="min-h-screen bg-surface">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-text">Mint NFT</h1>
          <p className="text-muted">Create an NFT and list it on the marketplace. Minting costs 1 GNOT plus network gas.</p>
          {!address && (
            <p className="mt-2 text-sm text-muted">Connect Adena from the header before minting.</p>
          )}
        </div>

        <form onSubmit={handleMint} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-muted mb-1">Artwork Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. First Light"
              className="input"
              required
              maxLength={80}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-muted mb-1">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="A few words about the piece"
              rows={3}
              className="input"
              maxLength={500}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-muted mb-1">Image File (Optional)</label>
              <label htmlFor="nft-image" className="border border-border rounded-radius p-4 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                <input
                  id="nft-image"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <div className="flex flex-col items-center">
                  <LuUpload size={24} className="text-muted mb-2" />
                  <span className="text-xs text-muted">{imageFile ? imageFile.name : "Click to upload image"}</span>
                </div>
              </label>
              {imageFile && uploading && (
                <p className="text-xs text-accent mt-1">Uploading to IPFS…</p>
              )}
              {imageURI && (
                <div className="mt-2 p-2 rounded-md bg-blue-50 text-blue-700 text-xs dark:bg-blue-900/20 dark:text-blue-400">
                  Image: {resolveIPFS(imageURI)}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-muted mb-1">Metadata File (Optional)</label>
              <label htmlFor="nft-metadata" className="border border-border rounded-radius p-4 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                <input
                  id="nft-metadata"
                  type="file"
                  accept="application/json"
                  onChange={handleMetadataUpload}
                  className="hidden"
                />
                <div className="flex flex-col items-center">
                  <LuFileText size={24} className="text-muted mb-2" />
                  <span className="text-xs text-muted">{metadataFile ? metadataFile.name : "Click to upload metadata"}</span>
                </div>
              </label>
              {metadataFile && uploading && (
                <p className="text-xs text-accent mt-1">Uploading to IPFS…</p>
              )}
              {metadataURI && (
                <div className="mt-2 p-2 rounded-md bg-blue-50 text-blue-700 text-xs dark:bg-blue-900/20 dark:text-blue-400">
                  Metadata: {resolveIPFS(metadataURI)}
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-muted mb-1">Image URI</label>
              <input
                type="text"
                value={imageURI}
                onChange={(e) => setImageURI(e.target.value)}
                placeholder="ipfs://… or https://…"
                className="input"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-muted mb-1">Metadata URI</label>
              <input
                type="text"
                value={metadataURI}
                onChange={(e) => setMetadataURI(e.target.value)}
                placeholder="ipfs://… or https://…"
                className="input"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-muted mb-1">Starting price (GNOT)</label>
            <input
              type="number"
              min="0.000001"
              step="0.000001"
              value={listPrice}
              onChange={(e) => setListPrice(e.target.value)}
              className="input"
              required
            />
            <p className="mt-1 text-xs text-muted">
              After approving the mint, approve one more Adena request to enable marketplace trading and list the NFT for 30 days. If you decline it, the NFT stays minted and you can retry listing.
            </p>
          </div>

          {listingApprovalPending && (
            <p className="rounded-md bg-blue-50 p-3 text-sm text-blue-700 dark:bg-blue-900/20 dark:text-blue-300" role="status">
              Mint confirmed. Approve the listing request in Adena to finish listing your NFT.
            </p>
          )}

          <div className="pt-4">
            <button
              type="submit"
              disabled={isPending || isSuccess || uploading || (mintHasConfirmed && !mintedNFT)}
              className="btn btn-primary w-full"
            >
              {isPending ? (
                <span className="flex items-center justify-center gap-2 animate-pulse">
                  <svg className="w-4 h-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 2 5.373 2 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  {mintHasConfirmed ? "Waiting for listing approval…" : "Minting…"}
                </span>
              ) : isSuccess ? (
                <span className="flex items-center justify-center gap-2">✅ Minted!</span>
              ) : mintedNFT ? (
                "Retry Listing"
              ) : (
                <>
                  <LuImage size={18} />
                  Mint for 1 GNOT
                </>
              )}
            </button>
          </div>

          {isSuccess && mintedNFT && !flowError && (
            <div className="mt-4 p-3 bg-green-50 text-green-700 rounded-md dark:bg-green-900/20 dark:text-green-400">
              NFT minted and listed successfully.{" "}
              <Link className="underline" to={`/profile/${address}`}>View your profile</Link>
            </div>
          )}
          {flowError && (
            <div
              className={`mt-4 p-3 rounded-md ${
                listingWasDeclined
                  || listingNeedsSetup
                  ? "bg-amber-50 text-amber-800 dark:bg-amber-900/20 dark:text-amber-300"
                  : "bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400"
              }`}
              role={listingWasDeclined || listingNeedsSetup ? "status" : "alert"}
            >
              {flowError}
              {mintHasConfirmed && address && (
                <>{" "}<Link className="underline" to={`/profile/${address}`}>View your minted NFT</Link></>
              )}
            </div>
          )}
          {isFailed && !flowError && (
            <div className="mt-4 p-3 bg-red-50 text-red-700 rounded-md dark:bg-red-900/20 dark:text-red-400">
              {tx.error}
            </div>
          )}
        </form>

        <div className="mt-8 p-4 rounded-md bg-surface/50 border border-border text-sm text-muted dark:bg-gray-800/50 dark:border-gray-700">
          <p className="mb-2">Notes:</p>
          <ul className="list-disc list-inside space-y-1 text-sm">
            <li>Image and metadata URIs must start with <code className="text-text">https://</code> or <code className="text-text">ipfs://</code></li>
            <li>Minting costs 1 GNOT plus network gas</li>
            <li>All signing happens through your wallet (Adena)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
