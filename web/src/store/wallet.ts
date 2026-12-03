import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface WalletState {
  address: string | null;
  chainId: string | null;
  isConnected: boolean;
  isConnecting: boolean;
  network: any;
  connect: (address: string, chainId: string, network: any) => void;
  disconnect: () => void;
  setConnecting: (connecting: boolean) => void;
}

export const useWalletStore = create<WalletState>()(
  persist(
    (set) => ({
      address: null,
      chainId: null,
      isConnected: false,
      isConnecting: false,
      network: null,
      connect: (address, chainId, network) =>
        set({ address, chainId, isConnected: true, isConnecting: false, network }),
      disconnect: () =>
        set({ address: null, chainId: null, isConnected: false, isConnecting: false, network: null }),
      setConnecting: (connecting) => set({ isConnecting: connecting }),
    }),
    {
      name: "wallet-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        address: state.address,
        chainId: state.chainId,
        isConnected: state.isConnected,
        network: state.network,
      }),
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<
          Pick<WalletState, "address" | "chainId" | "isConnected" | "network">
        >;
        return {
          ...currentState,
          ...persisted,
          isConnecting: false,
        };
      },
    }
  )
);
