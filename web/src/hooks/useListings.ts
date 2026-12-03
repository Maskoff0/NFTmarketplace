import { useQuery } from "@tanstack/react-query";
import { getListingsPage, getOffersPage, getFee } from "@/lib/market";
import type { Listing, Offer } from "@/lib/market";

export function useListings(offset = 0, limit = 100) {
  return useQuery({
    queryKey: ["listings", { offset, limit }],
    queryFn: () => getListingsPage(offset, limit),
    refetchInterval: 15000,
  });
}

export function useOffers(offset = 0, limit = 100) {
  return useQuery({
    queryKey: ["offers", { offset, limit }],
    queryFn: () => getOffersPage(offset, limit),
    refetchInterval: 15000,
  });
}

export function useFee() {
  return useQuery({
    queryKey: ["fee"],
    queryFn: () => getFee(),
    refetchInterval: 60000,
  });
}

export type { Listing, Offer };
