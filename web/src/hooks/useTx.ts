import { useState, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useWallet } from "./useWallet";
import { CHAIN } from "@/config/chain";

export type TxStatus = "idle" | "confirming" | "signing" | "pending" | "success" | "failed";

export interface TxState {
  status: TxStatus;
  txHash: string | null;
  error: string | null;
}

type ContractMessage = Parameters<AdenaProvider["DoContract"]>[0]["messages"][number];

export function useTx() {
  const { address } = useWallet();
  const queryClient = useQueryClient();
  const [tx, setTx] = useState<TxState>({ status: "idle", txHash: null, error: null });

  const reset = useCallback(() => {
    setTx({ status: "idle", txHash: null, error: null });
  }, []);

  const confirm = useCallback(() => {
    setTx((prev) => ({ ...prev, status: "confirming" }));
  }, []);

  const signing = useCallback(() => {
    setTx((prev) => ({ ...prev, status: "signing" }));
  }, []);

  const pending = useCallback((txHash: string) => {
    setTx({ status: "pending", txHash, error: null });
  }, []);

  const success = useCallback(() => {
    setTx((prev) => ({ ...prev, status: "success" }));
  }, []);

  const failure = useCallback((error: string) => {
    setTx({ status: "failed", error, txHash: null });
  }, []);

  const broadcast = useCallback(
    async (messages: ContractMessage[], memo: string) => {
      const adena = window.adena;
      if (!adena) {
        const error = "Adena wallet not detected. Install the browser extension and connect your wallet.";
        failure(error);
        throw new Error(error);
      }
      try {
        signing();
        const response = await adena.DoContract({
          messages,
          memo,
          networkInfo: {
            chainId: CHAIN.chainId,
            rpcUrl: CHAIN.rpc,
          },
        });
        if (response.status !== "success") {
          throw new Error(response.message || "Adena rejected the transaction.");
        }
        pending(response.hash || "");
        success();
        await queryClient.invalidateQueries();
        return response;
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Transaction failed.";
        failure(message);
        throw new Error(message);
      }
    },
    [signing, pending, success, failure, queryClient]
  );

  return {
    tx,
    address,
    confirm,
    signing,
    pending,
    success,
    failure,
    broadcast,
    reset,
    isIdle: tx.status === "idle",
    isPending: tx.status === "confirming" || tx.status === "signing" || tx.status === "pending",
    isSuccess: tx.status === "success",
    isFailed: tx.status === "failed",
  };
}
