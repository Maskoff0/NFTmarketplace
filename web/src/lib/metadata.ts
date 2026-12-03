export interface TokenMetadata {
  name?: string;
  description?: string;
  image?: string;
  imageURI?: string;
  metadataURI?: string;
  creator?: string;
  attributes?: Array<{ trait_type: string; value: string | number }>;
}

const IPFS_GATEWAYS = [
  "https://ipfs.io/ipfs/",
  "https://cloudflare-ipfs.com/ipfs/",
  "https://dweb.link/ipfs/",
];

export function resolveIPFS(uri: string): string {
  if (!uri) return uri;
  if (uri.startsWith("https://") || uri.startsWith("http://")) return uri;
  if (uri.startsWith("ipfs://")) {
    const cid = uri.slice("ipfs://".length).split("/")[0];
    return `${IPFS_GATEWAYS[0]}${cid}`;
  }
  if (uri.startsWith("data:")) return uri;
  return uri;
}

export async function fetchMetadata(uri: string): Promise<TokenMetadata> {
  try {
    const resolvedUri = resolveIPFS(uri);
    const res = await fetch(resolvedUri, { cache: "force-cache" });
    if (!res.ok) throw new Error(`Failed to fetch metadata: ${res.status}`);
    return (await res.json()) as TokenMetadata;
  } catch (error) {
    console.error("Failed to fetch metadata:", error);
    return {};
  }
}

export function getImageURI(nft: { imageURI?: string; metadataURI?: string }, metadata?: TokenMetadata): string {
  if (nft.imageURI) return resolveIPFS(nft.imageURI);
  if (metadata?.image) return resolveIPFS(metadata.image);
  if (metadata?.imageURI) return resolveIPFS(metadata.imageURI);
  return "";
}
