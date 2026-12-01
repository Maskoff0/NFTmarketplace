const CONFIG = window.NFT_MARKET_CONFIG || {};
const NETWORK = {
  chainId: CONFIG.chainId || "onyx-1",
  rpcUrl: CONFIG.rpcUrl || "https://rpc.latest.testnets.gno.land:443",
};
const REALM_PATH = CONFIG.realmPath || "gno.land/r/hack/minisocial";
const GNOT_DENOM = "ugnot";
const GNOT_SCALE = 1_000_000n;

document.querySelector('meta[name="gnoconnect:rpc"]').content = NETWORK.rpcUrl;
document.querySelector('meta[name="gnoconnect:chainid"]').content = NETWORK.chainId;
document.querySelector("#network-label").textContent =
  NETWORK.chainId === "onyx-1" ? "ONYX TESTNET" : NETWORK.chainId.toUpperCase();
document.querySelector("#network-footer").textContent =
  NETWORK.chainId === "onyx-1" ? "TESTNET EXPERIENCE · ONYX" : `NETWORK · ${NETWORK.chainId.toUpperCase()}`;

const state = {
  account: null,
  network: null,
  nfts: [],
};

const connectButton = document.querySelector("#connect-button");
const refreshButton = document.querySelector("#refresh-button");
const statusMessage = document.querySelector("#status-message");
const nftGrid = document.querySelector("#nft-grid");
const emptyState = document.querySelector("#empty-state");
const collectionCount = document.querySelector("#collection-count");
const mintForm = document.querySelector("#mint-form");

function setStatus(message, kind = "info") {
  statusMessage.textContent = message;
  statusMessage.dataset.kind = kind;
}

function assertWalletResponse(response, operation) {
  if (!response || response.code !== 0 || response.status !== "success") {
    throw new Error(response?.message || `${operation} was not approved by Adena.`);
  }
  return response.data;
}

function walletProvider() {
  if (!window.adena) {
    throw new Error("Adena Wallet was not detected. Install or unlock the extension and try again.");
  }
  return window.adena;
}

async function connectWallet() {
  const adena = walletProvider();
  const connection = await adena.AddEstablish("Gno Gallery", [NETWORK.chainId]);
  if (
    connection?.code !== 0 &&
    connection?.type !== "ALREADY_CONNECTED"
  ) {
    throw new Error(connection?.message || "Adena connection was not approved.");
  }

  state.account = assertWalletResponse(await adena.GetAccount(), "Reading account");
  state.network = assertWalletResponse(await adena.GetNetwork(), "Reading network");

  if (state.network.chainId !== NETWORK.chainId) {
    state.account = null;
    throw new Error(`Switch Adena to network ${NETWORK.chainId} to use this marketplace.`);
  }

  connectButton.textContent = `${state.account.address.slice(0, 7)}…${state.account.address.slice(-5)}`;
  setStatus(`Connected to ${state.network.networkName} as ${state.account.address}.`, "success");
  await loadCollection();
}

function base64Encode(value) {
  return btoa(String.fromCharCode(...new TextEncoder().encode(value)));
}

function decodeBase64(value) {
  const bytes = Uint8Array.from(atob(value), (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

async function queryRealm(expression) {
  const rpcUrl = state.network?.rpcUrl || NETWORK.rpcUrl;
  const response = await fetch(rpcUrl, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: "nft-gallery",
      method: "abci_query",
      params: {
        path: "vm/qeval_json",
        data: base64Encode(`${REALM_PATH}.${expression}`),
        prove: false,
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`The Gno RPC returned HTTP ${response.status}.`);
  }
  const payload = await response.json();
  if (payload.error) {
    throw new Error(payload.error.message || "The Gno RPC query failed.");
  }
  const queryResponse = payload.result?.response?.ResponseBase;
  if (queryResponse?.Error) {
    if (queryResponse.Error["@type"] === "/vm.InvalidPkgPathError") {
      throw new Error(`Realm ${REALM_PATH} is not deployed on ${NETWORK.chainId}. Deploy it to this network first.`);
    }
    throw new Error(`The Gno RPC could not query ${REALM_PATH} on ${NETWORK.chainId}.`);
  }
  const encodedValue = queryResponse?.Data || payload.result?.response?.value;
  if (!encodedValue) {
    throw new Error(`No collection result was returned by ${NETWORK.chainId} for ${REALM_PATH}.`);
  }

  const values = JSON.parse(decodeBase64(encodedValue));
  const result = values.results?.[0]?.V?.value || values[0]?.V?.value;
  if (typeof result !== "string") {
    throw new Error("The NFT realm returned an unexpected collection format.");
  }
  return JSON.parse(result);
}

async function loadCollection() {
  setStatus(`Loading the ${NETWORK.chainId} collection…`);
  refreshButton.disabled = true;
  try {
    state.nfts = await queryRealm("GetNFTsJSON()");
    renderCollection();
    setStatus(`Loaded ${state.nfts.length} on-chain NFT${state.nfts.length === 1 ? "" : "s"}.`);
  } catch (error) {
    setStatus(error.message, "error");
  } finally {
    refreshButton.disabled = false;
  }
}

function resolveImageURI(uri) {
  if (uri.startsWith("ipfs://")) {
    const path = uri
      .slice("ipfs://".length)
      .split("/")
      .map(encodeURIComponent)
      .join("/");
    return `https://ipfs.io/ipfs/${path}`;
  }
  return uri;
}

function createButton(label, action, style = "button-primary") {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `button ${style}`;
  button.textContent = label;
  button.addEventListener("click", action);
  return button;
}

function makeNFTCard(nft) {
  const card = document.createElement("article");
  card.className = "nft-card";

  const imageWrap = document.createElement("div");
  imageWrap.className = "nft-image-wrap";
  const image = document.createElement("img");
  image.className = "nft-image";
  image.alt = nft.name;
  image.loading = "lazy";
  image.src = resolveImageURI(nft.imageURI);
  image.addEventListener("error", () => image.remove(), { once: true });

  const number = document.createElement("span");
  number.className = "nft-number";
  number.textContent = `NO. ${String(nft.id).padStart(3, "0")}`;
  imageWrap.append(image, number);

  const content = document.createElement("div");
  content.className = "nft-content";
  const titleRow = document.createElement("div");
  titleRow.className = "nft-title-row";
  const title = document.createElement("h3");
  title.textContent = nft.name;
  titleRow.append(title);
  if (nft.listed) {
    const badge = document.createElement("span");
    badge.className = "listing-badge";
    badge.textContent = `${formatGnot(nft.listingPrice)} GNOT`;
    titleRow.append(badge);
  }

  const description = document.createElement("p");
  description.className = "nft-description";
  description.textContent = nft.description || "A one-of-one piece on Gno.land.";

  const ownerRow = document.createElement("div");
  ownerRow.className = "nft-owner-row";
  const ownerLabel = document.createElement("span");
  ownerLabel.textContent = "OWNER";
  const owner = document.createElement("span");
  owner.className = "nft-owner";
  owner.textContent = nft.owner;
  owner.title = nft.owner;
  ownerRow.append(ownerLabel, owner);

  content.append(titleRow, description, ownerRow);
  if (state.account) {
    const actions = document.createElement("div");
    actions.className = "nft-actions";
    const isOwner = nft.owner === state.account.address;
    if (isOwner && nft.listed) {
      actions.append(createButton("Cancel listing", () => cancelListing(nft.id), "button-secondary"));
    } else if (isOwner) {
      actions.append(createButton("List for sale", () => listNFT(nft.id)));
      actions.append(createButton("Transfer", () => transferNFT(nft.id), "button-secondary"));
    } else if (nft.listed) {
      actions.append(createButton(`Buy · ${formatGnot(nft.listingPrice)} GNOT`, () => buyNFT(nft)));
    }
    if (actions.childElementCount > 0) content.append(actions);
  }

  card.append(imageWrap, content);
  return card;
}

function renderCollection() {
  nftGrid.replaceChildren(...state.nfts.map(makeNFTCard));
  collectionCount.textContent = `${state.nfts.length} ${state.nfts.length === 1 ? "PIECE" : "PIECES"}`;
  emptyState.hidden = state.nfts.length !== 0;
}

function formatGnot(ugnot) {
  const value = BigInt(ugnot);
  const whole = value / GNOT_SCALE;
  const fraction = String(value % GNOT_SCALE).padStart(6, "0").replace(/0+$/, "");
  return fraction ? `${whole}.${fraction}` : String(whole);
}

function parseGnot(value) {
  const normalized = value.trim();
  if (!/^(?:0|[1-9]\d*)(?:\.\d{1,6})?$/.test(normalized)) {
    throw new Error("Enter a positive GNOT amount with up to 6 decimal places.");
  }
  const [whole, fraction = ""] = normalized.split(".");
  const amount = BigInt(whole) * GNOT_SCALE + BigInt(fraction.padEnd(6, "0"));
  if (amount <= 0n || amount > 9223372036854775807n) {
    throw new Error("The listing price is outside the supported range.");
  }
  return amount.toString();
}

async function submitRealmCall(func, args, send = "") {
  if (!state.account || !state.network) {
    await connectWallet();
  }
  const adena = walletProvider();
  const response = assertWalletResponse(
    await adena.DoContract({
      messages: [
        {
          type: "/vm.m_call",
          value: {
            caller: state.account.address,
            send,
            pkg_path: REALM_PATH,
            func,
            args: args.map(String),
          },
        },
      ],
      memo: `Gno Gallery: ${func}`,
      networkInfo: {
        chainId: NETWORK.chainId,
        rpcUrl: state.network.rpcUrl || NETWORK.rpcUrl,
      },
    }),
    func,
  );
  setStatus(`Transaction confirmed at height ${response.height || "—"}.`, "success");
  await loadCollection();
}

async function listNFT(id) {
  const price = window.prompt("Listing price in GNOT (up to 6 decimal places):");
  if (price === null) return;
  try {
    await submitRealmCall("ListNFT", [id, parseGnot(price)]);
  } catch (error) {
    setStatus(error.message, "error");
  }
}

async function cancelListing(id) {
  try {
    await submitRealmCall("CancelListing", [id]);
  } catch (error) {
    setStatus(error.message, "error");
  }
}

async function transferNFT(id) {
  const recipient = window.prompt("Recipient Gno address:");
  if (recipient === null) return;
  try {
    await submitRealmCall("TransferNFT", [id, recipient.trim()]);
  } catch (error) {
    setStatus(error.message, "error");
  }
}

async function buyNFT(nft) {
  if (!window.confirm(`Buy "${nft.name}" for ${formatGnot(nft.listingPrice)} GNOT plus network gas?`)) {
    return;
  }
  try {
    await submitRealmCall("BuyNFT", [nft.id], `${nft.listingPrice}${GNOT_DENOM}`);
  } catch (error) {
    setStatus(error.message, "error");
  }
}

mintForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = new FormData(mintForm);
  const values = Object.fromEntries(form.entries());
  const imageURI = String(values.imageURI).trim();
  const metadataURI = String(values.metadataURI).trim();
  if (!/^https:\/\/|^ipfs:\/\//.test(imageURI) || !/^https:\/\/|^ipfs:\/\//.test(metadataURI)) {
    setStatus("Image and metadata URIs must start with https:// or ipfs://.", "error");
    return;
  }

  const button = mintForm.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    await submitRealmCall(
      "MintNFT",
      [
        String(values.name).trim(),
        String(values.description).trim(),
        imageURI,
        metadataURI,
      ],
      `${GNOT_SCALE}${GNOT_DENOM}`,
    );
    mintForm.reset();
  } catch (error) {
    setStatus(error.message, "error");
  } finally {
    button.disabled = false;
  }
});

connectButton.addEventListener("click", async () => {
  connectButton.disabled = true;
  try {
    await connectWallet();
  } catch (error) {
    setStatus(error.message, "error");
  } finally {
    connectButton.disabled = false;
  }
});

refreshButton.addEventListener("click", loadCollection);
loadCollection();
