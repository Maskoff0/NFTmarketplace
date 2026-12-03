import { formatPrice, formatRoyalty } from "@/lib/format";

interface PriceBoxProps {
  price: string;
  royaltyBPS?: number;
  showFeeBreakdown?: boolean;
}

export function PriceBox({ price, royaltyBPS, showFeeBreakdown = false }: PriceBoxProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline gap-1">
        <span className="text-2xl font-bold text-text tabular-nums">{formatPrice(price)}</span>
        <span className="text-muted text-sm">GNOT</span>
      </div>
      {royaltyBPS && royaltyBPS > 0 && (
        <p className="text-xs text-muted">Creator royalty: {formatRoyalty(royaltyBPS)}</p>
      )}
      {showFeeBreakdown && (
        <div className="flex items-center justify-between text-xs text-muted">
          <span>Marketplace fee</span>
          <span>2.5%</span>
        </div>
      )}
    </div>
  );
}
