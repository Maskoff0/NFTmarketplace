import { qeval } from "@/lib/chain";
import { CHAIN } from "@/config/chain";

export interface NFT {
  id: number;
  collectionID: string;
  name: string;
  description: string;
  imageURI: string;
  metadataURI: string;
  creator: string;
  owner: string;
  approved: string;
  approvedForAll: Record<string, boolean>;
  royaltyBPS: number;
  listed?: boolean;
  listingPrice?: string;
  isDemo?: boolean;
}

export interface Collection {
  id: string;
  name: string;
  symbol: string;
  creator: string;
  supply: number;
}

export interface Listing {
  collectionID: string;
  tokenID: number;
  seller: string;
  price: string;
  expiresAt: string;
}

export interface Offer {
  collectionID: string;
  tokenID: number;
  buyer: string;
  seller: string;
  price: string;
  expiresAt: string;
}

export interface FeeInfo {
  mode: string;
  value: number;
}

export type MarketplaceMode = "legacy" | "separate";

interface NFTRecord {
  id: number;
  collectionID?: string;
  name: string;
  description?: string;
  imageURI?: string;
  metadataURI?: string;
  creator?: string;
  owner?: string;
  approved?: string;
  approvedForAll?: Record<string, boolean>;
  royaltyBPS?: number;
  listed?: boolean;
  listingPrice?: number | string;
}

let marketplaceModeRequest: Promise<MarketplaceMode> | null = null;

export const DEMO_NFTS: NFT[] = [
  {
    id: 9001, collectionID: "demo", name: "After the Rain", description: "A quiet study in light and glass.",
    imageURI: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=900&q=85",
    metadataURI: "", creator: "g1m7k4p8s2d9f3h6j5l0q1w2e3r4t5y6u7i8o9p0", owner: "g1m7k4p8s2d9f3h6j5l0q1w2e3r4t5y6u7i8o9p0",
    approved: "", approvedForAll: {}, royaltyBPS: 500, isDemo: true,
  },
  {
    id: 9002, collectionID: "demo", name: "Desert Bloom", description: "Wild colour at the edge of the dunes.",
    imageURI: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=900&q=85",
    metadataURI: "", creator: "g1q2w3e4r5t6y7u8i9o0p1a2s3d4f5g6h7j8k9l0", owner: "g1q2w3e4r5t6y7u8i9o0p1a2s3d4f5g6h7j8k9l0",
    approved: "", approvedForAll: {}, royaltyBPS: 500, isDemo: true,
  },
  {
    id: 9003, collectionID: "demo", name: "Blue Hour", description: "The city just before the lights come on.",
    imageURI: "https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=900&q=85",
    metadataURI: "", creator: "g1a2s3d4f5g6h7j8k9l0q1w2e3r4t5y6u7i8o9p0", owner: "g1a2s3d4f5g6h7j8k9l0q1w2e3r4t5y6u7i8o9p0",
    approved: "", approvedForAll: {}, royaltyBPS: 750, isDemo: true,
  },
  {
    id: 9004, collectionID: "demo", name: "Soft Geometry", description: "Sculptural forms, found in nature.",
    imageURI: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=85",
    metadataURI: "", creator: "g1z8x7c6v5b4n3m2a1s0d9f8g7h6j5k4l3q2w1e0", owner: "g1z8x7c6v5b4n3m2a1s0d9f8g7h6j5k4l3q2w1e0",
    approved: "", approvedForAll: {}, royaltyBPS: 250, isDemo: true,
  },
  {
    id: 9005, collectionID: "demo", name: "Coastal Study #04", description: "An edition from the shoreline series.",
    imageURI: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=900&q=85",
    metadataURI: "", creator: "g1l9k8j7h6g5f4d3s2a1q0w9e8r7t6y5u4i3o2p1", owner: "g1l9k8j7h6g5f4d3s2a1q0w9e8r7t6y5u4i3o2p1",
    approved: "", approvedForAll: {}, royaltyBPS: 500, isDemo: true,
  },
  {
    id: 9006, collectionID: "demo", name: "Still Life in Green", description: "Everyday objects, reimagined.",
    imageURI: "https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=900&q=85",
    metadataURI: "", creator: "g1p0o9i8u7y6t5r4e3w2q1a0s9d8f7g6h5j4k3l2", owner: "g1p0o9i8u7y6t5r4e3w2q1a0s9d8f7g6h5j4k3l2",
    approved: "", approvedForAll: {}, royaltyBPS: 500, isDemo: true,
  },
];

export const DEMO_LISTINGS: Listing[] = [
  { collectionID: "demo", tokenID: 9001, seller: DEMO_NFTS[0].owner, price: "1250000", expiresAt: "1893456000" },
  { collectionID: "demo", tokenID: 9002, seller: DEMO_NFTS[1].owner, price: "2800000", expiresAt: "1893456000" },
  { collectionID: "demo", tokenID: 9003, seller: DEMO_NFTS[2].owner, price: "750000", expiresAt: "1893456000" },
  { collectionID: "demo", tokenID: 9004, seller: DEMO_NFTS[3].owner, price: "4200000", expiresAt: "1893456000" },
  { collectionID: "demo", tokenID: 9005, seller: DEMO_NFTS[4].owner, price: "1950000", expiresAt: "1893456000" },
  { collectionID: "demo", tokenID: 9006, seller: DEMO_NFTS[5].owner, price: "950000", expiresAt: "1893456000" },
];

export function nftKey(collectionID: string, tokenID: number): string {
  return `${collectionID}:${tokenID}`;
}

async function detectMarketplaceMode(): Promise<MarketplaceMode> {
  try {
    await qeval(CHAIN.marketRealm, "GetListingsPage(0, 1)");
    return "separate";
  } catch (error) {
    const message = error instanceof Error ? error.message.toLowerCase() : "";
    if (!message.includes("package not found") && !message.includes("getlistingspage")) {
      throw error;
    }

    const records = JSON.parse(await qeval(CHAIN.collectionRealm, "GetNFTsJSON()")) as Array<Record<string, unknown>>;
    const hasLegacyListingFields = records.some(
      (record) =>
        Object.prototype.hasOwnProperty.call(record, "listed") &&
        Object.prototype.hasOwnProperty.call(record, "listingPrice")
    );
    if (hasLegacyListingFields) return "legacy";
    throw new Error(
      `Marketplace realm ${CHAIN.marketRealm} is unavailable, and the collection realm does not expose legacy listing fields.`
    );
  }
}

export function getMarketplaceMode(): Promise<MarketplaceMode> {
  if (!marketplaceModeRequest) {
    marketplaceModeRequest = detectMarketplaceMode().catch((error: unknown) => {
      marketplaceModeRequest = null;
      throw error;
    });
  }
  return marketplaceModeRequest;
}

export async function getNFTs(): Promise<NFT[]> {
  const result = await qeval(CHAIN.collectionRealm, "GetNFTsJSON()");
  const records = JSON.parse(result) as NFTRecord[];
  return records.map((nft) => ({
    id: nft.id,
    collectionID: nft.collectionID || "default",
    name: nft.name,
    description: nft.description || "",
    imageURI: nft.imageURI || "",
    metadataURI: nft.metadataURI || "",
    creator: nft.creator || "",
    owner: nft.owner || "",
    approved: nft.approved || "",
    approvedForAll: nft.approvedForAll || {},
    royaltyBPS: nft.royaltyBPS || 0,
    listed: nft.listed || false,
    listingPrice: String(nft.listingPrice || 0),
  }));
}

export async function getCollections(): Promise<Collection[]> {
  const result = await qeval(CHAIN.collectionRealm, "GetCollectionsJSON()");
  try {
    return JSON.parse(result);
  } catch {
    return [];
  }
}

export async function getListingsPage(offset = 0, limit = 100): Promise<Listing[]> {
  if (await getMarketplaceMode() === "legacy") {
    const nfts = await getNFTs();
    return nfts
      .filter((nft) => nft.listed)
      .slice(offset, offset + limit)
      .map((nft) => ({
        collectionID: nft.collectionID,
        tokenID: nft.id,
        seller: nft.owner,
        price: nft.listingPrice || "0",
        expiresAt: "0",
      }));
  }

  const result = await qeval(CHAIN.marketRealm, `GetListingsPage(${offset}, ${limit})`);
  if (!result) return [];

  const parts = result.split("|");
  const listings: Listing[] = [];
  for (let i = 0; i + 4 < parts.length; i += 5) {
    const tokenID = parseInt(parts[i + 1], 10);
    if (!isNaN(tokenID)) {
      listings.push({
        collectionID: parts[i],
        tokenID,
        seller: parts[i + 2],
        price: parts[i + 3],
        expiresAt: parts[i + 4],
      });
    }
  }
  return listings;
}

export async function getOffersPage(offset = 0, limit = 100): Promise<Offer[]> {
  if (await getMarketplaceMode() === "legacy") return [];

  const result = await qeval(CHAIN.marketRealm, `GetOffersPage(${offset}, ${limit})`);
  if (!result) return [];

  const parts = result.split("|");
  const offers: Offer[] = [];
  for (let i = 0; i + 5 < parts.length; i += 6) {
    const tokenID = parseInt(parts[i + 1], 10);
    if (!isNaN(tokenID)) {
      offers.push({
        collectionID: parts[i],
        tokenID,
        buyer: parts[i + 2],
        seller: parts[i + 3],
        price: parts[i + 4],
        expiresAt: parts[i + 5],
      });
    }
  }
  return offers;
}

export async function getFee(): Promise<FeeInfo> {
  const result = await qeval(CHAIN.marketRealm, "GetFee()");
  const [mode, value] = result.split("|");
  return { mode, value: parseInt(value, 10) };
}

export async function estimateFee(price: number): Promise<number> {
  const result = await qeval(CHAIN.marketRealm, `EstimateFee(${price})`);
  return parseInt(result, 10);
}

export async function getOwnerOf(tokenID: number): Promise<string> {
  return qeval(CHAIN.collectionRealm, `OwnerOf(${tokenID})`);
}

export async function getCreator(tokenID: number): Promise<string> {
  return qeval(CHAIN.collectionRealm, `GetCreator(${tokenID})`);
}

export async function getRoyaltyBPS(tokenID: number): Promise<number> {
  const result = await qeval(CHAIN.collectionRealm, `GetRoyaltyBPS(${tokenID})`);
  return parseInt(result, 10);
}

export async function isPaused(): Promise<boolean> {
  const result = await qeval(CHAIN.collectionRealm, "IsPaused()");
  return result === "true";
}

export async function getMintPriceUGNOT(): Promise<number> {
  const result = await qeval(CHAIN.collectionRealm, "GetMintPriceUGNOT()");
  return parseInt(result, 10);
}
