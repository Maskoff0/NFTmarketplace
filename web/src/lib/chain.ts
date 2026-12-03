import { CHAIN } from "@/config/chain";

export function getRealmAddress(realmPath: string): string {
  const [namespace, address] = realmPath.split("/").slice(1, 3);
  if (namespace !== "r" || !address) {
    throw new Error(`Invalid realm path: ${realmPath}`);
  }
  return address;
}

export async function qeval(realmPath: string, expression: string): Promise<string> {
  const data = btoa(`${realmPath}.${expression}`);
  const res = await fetch(CHAIN.rpc, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "abci_query",
      params: {
        path: "vm/qeval_json",
        data,
        prove: false,
      },
    }),
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(`RPC request failed with status ${res.status}.`);
  }
  if (json.error) {
    throw new Error(json.error.message || "RPC query failed.");
  }
  const responseBase = json.result?.response?.ResponseBase;
  if (responseBase?.Error) {
    const log: string = responseBase.Log || "";
    const detail =
      log.match(/package not found: [^\r\n]+/)?.[0] ||
      log.match(/recovered: ([^\r\n]+)/)?.[1] ||
      responseBase.Error["@type"] ||
      "Unknown realm query error";
    throw new Error(`Realm query failed: ${detail}`);
  }
  const encodedValue = responseBase?.Data || json.result?.response?.value;
  if (!encodedValue) {
    throw new Error(`No value returned from realm ${realmPath}`);
  }
  const decoded = JSON.parse(atob(encodedValue));
  const result = decoded.results?.[0]?.V?.value || decoded[0]?.V?.value;
  if (typeof result !== "string") {
    throw new Error("Realm returned unexpected format");
  }
  return result;
}

export async function qrender(realmPath: string, path: string): Promise<string> {
  const data = btoa(`${realmPath}.Render("${path}")`);
  const res = await fetch(CHAIN.rpc, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "abci_query",
      params: {
        path: "vm/qrender",
        data,
        prove: false,
      },
    }),
  });
  const json = await res.json();
  const encodedValue = json.result?.response?.ResponseBase?.Data || json.result?.response?.value;
  if (!encodedValue) return "";
  return atob(encodedValue);
}
