import { useEffect, useCallback } from "react";
import { useWalletStore } from "@/store/wallet";
import { CHAIN } from "@/config/chain";

const APPROVAL_TIMEOUT_MS = 60_000;
const WALLET_READ_TIMEOUT_MS = 15_000;
let walletDetection: Promise<Awaited<ReturnType<typeof readWalletAccount>>> | null = null;

function withTimeout<T>(promise: Promise<T>, timeoutMs: number, message: string): Promise<T> {
  let timeoutId: number | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timeoutId = window.setTimeout(() => reject(new Error(message)), timeoutMs);
  });
  return Promise.race([promise, timeout]).finally(() => {
    if (timeoutId !== undefined) window.clearTimeout(timeoutId);
  });
}

function assertWalletResponse<T>(response: AdenaResponse<T>, action: string): T {
  if (response.status !== "success") {
    throw new Error(response.message || `Adena failed to ${action}.`);
  }
  return response.data;
}

function assertConnectionResponse(response: AdenaResponse<unknown>): void {
  if (
    response.status !== "success" &&
    response.code !== 4001 &&
    response.type !== "ALREADY_CONNECTED"
  ) {
    throw new Error(response.message || "Adena failed to connect.");
  }
}

async function readWalletAccount() {
  const adena = window.adena;
  if (!adena) throw new Error("Adena wallet not detected. Install the browser extension and refresh.");

  const [accountResponse, networkResponse] = await withTimeout(
    Promise.all([adena.GetAccount(), adena.GetNetwork()]),
    WALLET_READ_TIMEOUT_MS,
    "Adena did not return account and network details. Unlock the wallet and try again."
  );
  const account = assertWalletResponse(accountResponse, "read the account");
  const network = assertWalletResponse(networkResponse, "read the network");
  if (!account.address) throw new Error("Adena returned no account address.");
  return { account, network };
}

function detectWalletOnce() {
  if (!walletDetection) {
    walletDetection = readWalletAccount().finally(() => {
      walletDetection = null;
    });
  }
  return walletDetection;
}

export function WalletBootstrap() {
  const { connect, disconnect } = useWalletStore();

  useEffect(() => {
    let cancelled = false;
    const checkWallet = async () => {
      if (!window.adena) {
        if (!cancelled) disconnect();
        return;
      }
      try {
        const { account, network } = await detectWalletOnce();
        if (!cancelled) {
          connect(account.address, network.chainId || account.chainId, network);
        }
      } catch {
        const state = useWalletStore.getState();
        if (!cancelled && !state.isConnecting) disconnect();
      }
    };
    void checkWallet();
    return () => {
      cancelled = true;
    };
  }, [connect, disconnect]);

  return null;
}

export function useWallet() {
  const {
    address,
    chainId,
    isConnected,
    isConnecting,
    connect,
    disconnect,
    setConnecting,
  } = useWalletStore();

  const connectWallet = useCallback(async () => {
    if (useWalletStore.getState().isConnecting) {
      throw new Error("An Adena connection request is already in progress.");
    }
    setConnecting(true);
    try {
      const adena = window.adena;
      if (!adena) {
        throw new Error("Adena wallet not detected. Install the browser extension and refresh.");
      }
      const result = await withTimeout(
        adena.AddEstablish("GNO Gallery", CHAIN.chainId),
        APPROVAL_TIMEOUT_MS,
        "Adena approval timed out. Check the Adena extension for a pending request, then try again."
      );
      assertConnectionResponse(result);
      const { account, network } = await readWalletAccount();
      connect(account.address, network.chainId || account.chainId, network);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to connect wallet.";
      throw new Error(message);
    } finally {
      setConnecting(false);
    }
  }, [connect, setConnecting]);

  return {
    address,
    chainId,
    isConnected,
    isConnecting,
    connectWallet,
    disconnect,
    setConnecting,
  };
}
