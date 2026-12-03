interface ImportMetaEnv {
  VITE_CHAIN_ID?: string;
  VITE_RPC?: string;
  VITE_COLLECTION_REALM?: string;
  VITE_MARKET_REALM?: string;
  VITE_API_URL?: string;
  VITE_IPFS_GATEWAY?: string;
  VITE_IPFS_PINNING_SERVICE?: string;
}

interface ImportMeta {
  env: ImportMetaEnv;
}

interface AdenaResponse<T> {
  status: "success" | "failure";
  message: string;
  data: T;
  code?: number;
  type?: string;
  hash?: string;
}

interface AdenaProvider {
  AddEstablish: (name: string, chainIds?: string | string[]) => Promise<AdenaResponse<unknown>>;
  GetAccount: () => Promise<AdenaResponse<{ address: string; chainId: string }>>;
  GetNetwork: () => Promise<AdenaResponse<{ chainId: string; rpcUrl: string; networkName?: string }>>;
  DoContract: (request: {
    messages: Array<{
      type: string;
      value: Record<string, unknown>;
    }>;
    memo: string;
    networkInfo: { chainId: string; rpcUrl: string };
  }) => Promise<AdenaResponse<unknown>>;
}

interface Window {
  adena?: AdenaProvider;
}
