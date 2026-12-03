import { CHAIN } from "@/config/chain";
import { useCallback } from "react";
import { LuCreditCard } from "react-icons/lu";
import { formatGnot } from "@/lib/format";
import { useTx } from "@/hooks/useTx";
import { getMarketplaceMode } from "@/lib/market";

const MARKET_PATH = CHAIN.marketRealm;

interface BuyButtonProps {
  nftId: number;
  price: string;
  collectionID: string;
  tokenID: number;
  onSuccess?: () => void;
}

export function BuyButton({ nftId, price, collectionID, tokenID, onSuccess }: BuyButtonProps) {
  const { broadcast, confirm, failure, isPending, isSuccess } = useTx();

  const handleBuy = useCallback(async () => {
    confirm();
    try {
      const mode = await getMarketplaceMode();
      await broadcast(
        [
          {
            type: "/vm.m_call",
            value: {
              caller: "",
              send: `${price}${CHAIN.nativeDenom}`,
              pkg_path: mode === "legacy" ? CHAIN.collectionRealm : MARKET_PATH,
              func: mode === "legacy" ? "BuyNFT" : "Buy",
              args: mode === "legacy"
                ? [tokenID.toString()]
                : [collectionID, tokenID.toString(), price],
            },
          },
        ],
        "Gno Gallery: Buy NFT"
      );
      onSuccess?.();
    } catch (error: any) {
      failure(error.message || "Transaction failed");
    }
  }, [broadcast, confirm, failure, nftId, price, collectionID, tokenID, onSuccess]);

  return (
    <button
      onClick={handleBuy}
      disabled={isPending || isSuccess}
      className={`btn btn-primary w-full ${isSuccess ? "opacity-50 cursor-not-allowed" : ""}`}
    >
      {isPending ? (
        <span className="flex items-center gap-2 animate-pulse">
          <svg className="w-4 h-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 2 5.373 2 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          Processing…
        </span>
      ) : isSuccess ? (
        <span className="flex items-center gap-2">✅ Purchased</span>
      ) : (
        <>
          <LuCreditCard size={18} />
          Buy for {formatGnot(price)} GNOT
        </>
      )}
    </button>
  );
}
