import { useQuery } from "@tanstack/react-query";
import { getNFTs } from "@/lib/market";
import type { NFT } from "@/lib/market";

export function useListing(collectionID: string, tokenID: number) {
  return useQuery({
    queryKey: ["listing", collectionID, tokenID],
    queryFn: async () => {
      const nfts = await getNFTs();
      return nfts.find((n) => n.collectionID === collectionID && n.id === tokenID);
    },
    enabled: !!collectionID && tokenID > 0,
  });
}

export type { NFT };
