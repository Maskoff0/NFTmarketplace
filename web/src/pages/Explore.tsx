import { useMemo, useState } from "react";
import { FilterSidebar } from "@/components/browse/FilterSidebar";
import { NftGrid } from "@/components/browse/NftCard";
import { SortSelect } from "@/components/browse/SortSelect";
import { useListings } from "@/hooks/useListings";
import { useNFTs } from "@/hooks/useNFTs";
import { useOffers } from "@/hooks/useListings";
import { DEMO_LISTINGS, DEMO_NFTS, nftKey } from "@/lib/market";

export default function Explore() {
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [sort, setSort] = useState("recently-listed");
  const [search, setSearch] = useState("");

  const { data: nfts = [], isLoading } = useNFTs();
  const { data: listings = [], isLoading: listingsLoading } = useListings();
  const { data: offers = [], isLoading: offersLoading } = useOffers();

  const allNFTs = useMemo(() => [...nfts, ...DEMO_NFTS], [nfts]);
  const allListings = useMemo(() => [...listings, ...DEMO_LISTINGS], [listings]);

  const listingsMap = Object.fromEntries(
    allListings.map((listing) => [
      nftKey(listing.collectionID, listing.tokenID),
      { price: listing.price, expiresAt: listing.expiresAt },
    ])
  );
  const offersMap = Object.fromEntries(
    offers.map((offer) => [
      nftKey(offer.collectionID, offer.tokenID),
      { price: offer.price, expiresAt: offer.expiresAt },
    ])
  );

  let filtered = [...allNFTs];
  if (filters.status === "listed") {
    filtered = filtered.filter((n) => listingsMap[nftKey(n.collectionID, n.id)]);
  } else if (filters.status === "offer") {
    filtered = filtered.filter((n) => offersMap[nftKey(n.collectionID, n.id)]);
  } else if (filters.status === "unlisted") {
    filtered = filtered.filter((n) =>
      !listingsMap[nftKey(n.collectionID, n.id)] && !offersMap[nftKey(n.collectionID, n.id)]
    );
  }
  if (filters.collection && filters.collection !== "all") {
    filtered = filtered.filter((n) => n.collectionID === filters.collection);
  }
  if (search.trim()) {
    const query = search.trim().toLowerCase();
    filtered = filtered.filter((n) =>
      `${n.name} ${n.description}`.toLowerCase().includes(query)
    );
  }
  if (filters.minPrice || filters.maxPrice) {
    filtered = filtered.filter((n) => {
      const price = Number(
        listingsMap[nftKey(n.collectionID, n.id)]?.price ??
        offersMap[nftKey(n.collectionID, n.id)]?.price ??
        "0"
      ) / 1_000_000;
      return (!filters.minPrice || price >= Number(filters.minPrice)) &&
        (!filters.maxPrice || price <= Number(filters.maxPrice));
    });
  }

  filtered.sort((a, b) => {
    const keyA = nftKey(a.collectionID, a.id);
    const keyB = nftKey(b.collectionID, b.id);
    if (sort === "price-low") {
      const pa = listingsMap[keyA]?.price || offersMap[keyA]?.price || "0";
      const pb = listingsMap[keyB]?.price || offersMap[keyB]?.price || "0";
      return Number(pa) - Number(pb);
    }
    if (sort === "price-high") {
      const pa = listingsMap[keyA]?.price || offersMap[keyA]?.price || "0";
      const pb = listingsMap[keyB]?.price || offersMap[keyB]?.price || "0";
      return Number(pb) - Number(pa);
    }
    return b.id - a.id;
  });

  return (
    <div className="min-h-screen bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <section className="mb-8 rounded-2xl border border-border bg-gradient-to-br from-indigo-50 via-white to-violet-100 p-6 dark:from-indigo-950/40 dark:via-gray-900 dark:to-violet-950/30 sm:p-8">
          <p className="eyebrow">GNO Gallery Marketplace</p>
          <h1 className="text-3xl font-bold text-text sm:text-4xl">Discover your next collectible.</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted sm:text-base">
            Explore on-chain artwork, compare listings, and collect with GNOT. Sample listings are marked Demo.
          </p>
        </section>
        <div className="flex flex-col lg:flex-row gap-8">
          <aside className="lg:w-64 lg:flex-shrink-0">
            <FilterSidebar onFilterChange={setFilters} filters={filters} />
          </aside>
          <div className="flex-1">
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-2xl font-semibold text-text">Explore NFTs</h2>
                <p className="mt-1 text-sm text-muted">{filtered.length} items available</p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search artwork"
                  aria-label="Search NFTs"
                  className="input sm:w-56"
                />
                <SortSelect sort={sort} onSortChange={setSort} />
              </div>
            </div>
            {isLoading || listingsLoading || offersLoading ? (
              <div className="h-96 flex items-center justify-center">
                <div className="skeleton-card w-full h-64" />
              </div>
            ) : (
              <NftGrid nfts={filtered} listings={listingsMap} offers={offersMap} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
