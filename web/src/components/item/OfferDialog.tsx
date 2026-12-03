import { CHAIN } from "@/config/chain";
import { LuX } from "react-icons/lu";
import { useState } from "react";
import { useTx } from "@/hooks/useTx";
import { parseGnot } from "@/lib/format";

const MARKET_PATH = CHAIN.marketRealm;

interface OfferDialogProps {
  open: boolean;
  onClose: () => void;
  collectionID: string;
  tokenID: number;
  onSuccess?: () => void;
}

export function OfferDialog({ open, onClose, collectionID, tokenID, onSuccess }: OfferDialogProps) {
  const [offerPrice, setOfferPrice] = useState("");
  const [expiresAt, setExpiresAt] = useState(
    () => String(Math.floor(Date.now() / 1000) + 30 * 24 * 60 * 60)
  );
  const { broadcast, confirm, failure, isPending, isSuccess, isFailed, tx } = useTx();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    confirm();
    try {
      const priceUGNOT = parseGnot(offerPrice);
      if (!/^\d+$/.test(expiresAt) || Number(expiresAt) <= Math.floor(Date.now() / 1000)) {
        throw new Error("Choose a future Unix timestamp for the offer expiry.");
      }
      await broadcast(
        [
          {
            type: "/vm.m_call",
            value: {
              caller: "",
              send: "",
              pkg_path: MARKET_PATH,
              func: "MakeOffer",
              args: [collectionID, tokenID.toString(), priceUGNOT, expiresAt],
            },
          },
        ],
        "Gno Gallery: Make Offer"
      );
      onClose();
      onSuccess?.();
    } catch (error: any) {
      failure(error.message || "Transaction failed");
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-surface border border-border rounded-radius p-6 dark:bg-gray-800 dark:border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-text">Make an Offer</h2>
          <button onClick={onClose} className="text-muted hover:text-text">
            <LuX size={20} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-muted mb-1">Offer Price (GNOT)</label>
            <input
              type="number"
              step="0.000001"
              value={offerPrice}
              onChange={(e) => setOfferPrice(e.target.value)}
              placeholder="e.g. 1.5"
              className="input"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-muted mb-1">Expires At (Unix timestamp)</label>
            <input
              type="number"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              placeholder="e.g. 1735689600"
              className="input"
              required
            />
          </div>
          <button
            type="submit"
            disabled={isPending || isSuccess}
            className="btn btn-primary w-full"
          >
            {isPending ? "Submitting…" : "Make Offer"}
          </button>
        </form>
        {isSuccess && (
          <div className="mt-4 p-3 bg-green-50 text-green-700 rounded-md dark:bg-green-900/20 dark:text-green-400">
            Offer submitted successfully!
          </div>
        )}
        {isFailed && (
          <div className="mt-4 p-3 bg-red-50 text-red-700 rounded-md dark:bg-red-900/20 dark:text-red-400">
            {tx.error}
          </div>
        )}
      </div>
    </div>
  );
}
