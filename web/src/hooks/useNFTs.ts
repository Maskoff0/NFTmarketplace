import { useQuery } from "@tanstack/react-query";
import { getNFTs } from "@/lib/market";
import type { NFT } from "@/lib/market";

export function useNFTs() {
  return useQuery({
    queryKey: ["nfts"],
    queryFn: () => getNFTs(),
    refetchInterval: 15000,
  });
}

export type { NFT };
