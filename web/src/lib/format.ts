import { GNOT_SCALE } from "@/config/chain";

export function formatGnot(ugnot: string | number): string {
  const value = BigInt(ugnot);
  const whole = value / GNOT_SCALE;
  const fraction = String(value % GNOT_SCALE).padStart(6, "0").replace(/0+$/, "");
  return fraction ? `${whole}.${fraction}` : String(whole);
}

export function parseGnot(gnot: string): string {
  const value = gnot.trim();
  if (!/^\d+(?:\.\d{0,6})?$/.test(value)) {
    throw new Error("Enter a valid GNOT amount with up to 6 decimal places.");
  }
  const [whole, fraction = ""] = value.split(".");
  const ugnot = BigInt(whole) * GNOT_SCALE + BigInt(fraction.padEnd(6, "0") || "0");
  if (ugnot <= 0n) throw new Error("Amount must be greater than zero.");
  return ugnot.toString();
}

export function formatPrice(price: string | number): string {
  return `${formatGnot(price)} GNOT`;
}

export function formatAddress(addr: string): string {
  if (!addr) return "";
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

export function formatRoyalty(bps: number): string {
  return `${(bps / 100).toFixed(2)}%`;
}

export function formatTimestamp(unixTimestamp: string | number): string {
  const date = new Date(Number(unixTimestamp) * 1000);
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatRelativeTime(unixTimestamp: string | number): string {
  const date = new Date(Number(unixTimestamp) * 1000);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString();
}

export function calculateFee(price: number, feeMode: string, feeValue: number): number {
  if (feeMode === "flat") {
    return Math.min(feeValue, price);
  }
  return Math.floor((price * feeValue) / 10000);
}

export function calculateRoyalty(price: number, royaltyBPS: number): number {
  if (royaltyBPS <= 0) return 0;
  return Math.floor((price * royaltyBPS) / 10000);
}
