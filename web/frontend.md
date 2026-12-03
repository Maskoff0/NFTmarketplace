# NFT Marketplace Frontend (Gno.land)

# Currently we have two deployed realms (gno.land/r/g1t2mur5wq232ynst7tn2dfvq3qvppp3s0rkk6xm/nftmarket and gno.land/r/g1t2mur5wq232ynst7tn2dfvq3qvppp3s0rkk6xm/nftmarketplace)

A plan for a custom web app with a real marketplace feel: mint your nfts,browse, collect, buy, sell and make offers, backed by a Gno realm. This document covers the stack, pages, components, data flow, wallet and transaction handling, design system and a build roadmap.

> **Verify before building.** Gno tooling changes quickly. Check the current docs (docs.gno.land) for RPC query formats, client libraries and wallet integration before committing to any detail marked *(verify)*.

---

## 1. Goals

- Feel like a real marketplace: fast image-led browsing, clear prices, one obvious action per page.
- Read all data directly from the chain (no required backend for v1).
- Sign every state-changing action through the user's wallet.
- Handle the awkward states well: wrong network, pending tx, stale listing, broken image.

**Non-goals for v1:** auctions, lazy minting, cross-chain bridging, fiat payments.

---

## 2. Recommended stack

| Layer | Choice | Notes |
|---|---|---|
| Framework | React(New Version) + TypeScript | SSR for shareable item pages and good SEO/link previews |
| Styling | Tailwind CSS + CSS variables | Tokens for light/dark theme |
| Components | shadcn/ui or Radix primitives | Accessible dialogs, tabs, dropdowns |
| Data fetching | TanStack Query | Caching, polling, optimistic updates |
| Chain client | `tm2-js-client` / `gno-js-client` *(verify)* | Listed in the Gno docs for JS integration |
| Wallet | Adena + GnoConnect standard *(verify)* | See section 6 |
| State | Zustand (wallet/session) | Server state stays in TanStack Query |
| Images | `next/image` + IPFS gateway fallback list | Lazy loading, blur placeholders |
| Testing | Vitest, Playwright | Unit plus end-to-end |

---

## 3. Configuration

Keep chain settings in one env-driven config so switching networks is a one-line change.

```ts
// src/config/chain.ts
export const CHAIN = {
  chainId: process.env.NEXT_PUBLIC_CHAIN_ID ?? "onyx-1",
  rpc: process.env.NEXT_PUBLIC_RPC ?? "https://rpc.latest.testnets.gno.land:443",
  marketRealm: process.env.NEXT_PUBLIC_MARKET_REALM!, // e.g. gno.land/r/<addr>/market(TWO REALMS AS STATED AT THE TOP)
  nativeDenom: "ugnot",
  explorer: "https://latest.testnets.gno.land",
};
```

Mainnet is `gnoland-1` at `https://rpc.gno.land:443` and has no faucet. Develop on the testnet first.

---

## 4. Pages and routes

| Route | Purpose |
|---|---|
| `/` | Landing: featured collections, trending, recently listed |
| `/explore` | Browse grid with filters and sorting |
| `/collection/[id]` | Collection header, stats, items, activity |
| `/item/[collection]/[tokenId]` | Item detail and primary action |
| `/profile/[address]` | Owned, listed, offers made/received, activity |
| `/create` | List an item for sale (and mint, if your realm allows it) |
| `/activity` | Global recent sales and listings |

### 4.1 Explore page

- **Card grid** (responsive: 2 columns on mobile, up to 5 on wide screens).
- **Card contents:** image (square, lazy), name, collection, price, status tag (Listed / Sold / Offer).
- **Sticky filter sidebar:** status, price range, collection, traits. On mobile this becomes a bottom sheet.
- **Sort:** recently listed, price low to high, price high to low.
- **Pagination:** infinite scroll with a "Load more" fallback; use cursor or index-based pages from the realm.

### 4.2 Item page

- **Left:** large image with a zoom/lightbox.
- **Right:** collection link, name, owner, current price, **one primary button** (Buy now, or Make offer if unlisted). Secondary actions (Share, Report, View on explorer) go in a menu.
- **Tabs below:** Details, Traits, Activity (sales and transfers), Offers.
- **Trust block:** realm path, token ID, token URI, link to on-chain source.

### 4.3 Create / list flow

1. Pick an owned NFT.
2. Set price (GNOT) and review the fee and royalty breakdown.
3. Approve the marketplace realm if not yet approved.
4. Create the listing.
5. Success screen with a link to the item page.

---

## 5. Component inventory

**Layout:** `Header` (logo, search, nav, wallet button), `Footer`, `ThemeToggle`, `NetworkBanner`.

**Browse:** `NftCard`, `NftGrid`, `FilterSidebar`, `FilterSheet` (mobile), `SortSelect`, `CollectionCard`, `StatsBar`.

**Item:** `ImageViewer`, `PriceBox`, `BuyButton`, `OfferDialog`, `ListDialog`, `TraitList`, `ActivityTable`, `OfferTable`.

**Transaction UX:** `TxConfirmModal` (price, fee, royalty, gas), `TxStatusToast`, `TxErrorDetail`.

**Utility:** `SafeImage` (fallback chain), `AddressChip` (shortened, copy), `PriceText` (tabular numbers, GNOT), `EmptyState`, `Skeleton*`.

---

## 6. Wallet and transactions

### 6.1 Connection

- A `WalletProvider` exposes: `address`, `chainId`, `connect()`, `disconnect()`, `signAndBroadcast(msg)`.
- Detect the wallet extension; if missing, show an install prompt.
- Check the wallet's chain ID against `CHAIN.chainId` and show a **wrong network** banner with a switch action. *(verify how the wallet exposes network switching)*

### 6.2 Transaction lifecycle

Model every action as a small state machine:

```
idle -> confirming (user reviews) -> signing (wallet popup) -> pending (broadcast) -> success | failed
```

Rules:
- Show the full breakdown *before* the wallet popup.
- Surface the chain's error reason in plain language (for example "Out of gas: raise the gas limit" or "Listing no longer valid"). Keep the raw error in an expandable details section.
- After success, invalidate the relevant queries so the UI updates (listing removed, owner changed).

### 6.3 Gas defaults

Gas is not a fixed number. Calls to a marketplace realm vary in cost, and deploying a realm used far more gas than the docs' small example. Use a **simulate-then-add-margin** approach where possible, and make the gas limit configurable.

---

## 7. Data layer

### 7.1 Reading from the chain

The Gno docs describe querying realm state through the node's RPC *(verify current formats)*:

- `vm/qrender`: calls the realm's `Render(path)` and returns text. Useful for simple pages.
- `vm/qeval`: evaluates an expression such as a getter function and returns the result.

Recommendation: have the marketplace realm expose **getter functions that return JSON-friendly strings** (listings by collection, listing by token, offers by token, stats). The frontend then parses them. This is easier to keep stable than parsing markdown from `Render`.

```ts
// src/lib/chain.ts
export async function qeval(realmPath: string, expr: string): Promise<string> {
  const res = await fetch(CHAIN.rpc, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "abci_query",
      params: {
        path: "vm/qeval_json",
        data: btoa(`${realmPath}.${expr}`),
        prove: false,
      },
    }),
  });
  const json = await res.json();
  return atob(json.result.response.ResponseBase.Data);
}
```

### 7.2 Query keys (TanStack Query)

```
["listings", { collection, sort, filters, cursor }]
["listing", collection, tokenId]
["offers", collection, tokenId]
["profile", address, tab]
["collection", id]
```

Poll the active item page every 10 to 15 seconds and refetch after any transaction.

### 7.3 Metadata

- Fetch the token's metadata URL, then its `image`.
- Support `ipfs://`, `https://` and `data:` URIs. Convert `ipfs://<cid>` to a gateway URL, trying several gateways in order.
- Cache parsed metadata aggressively (it rarely changes).
- Validate: missing fields, oversized images and non-image responses must fall back to a placeholder instead of breaking the card.

### 7.4 When you need an indexer

Reading straight from the chain works for v1. Add an indexer later if you need full-text search, trait filtering across big collections, price history charts or fast activity feeds. Plan the realm's getters so that swapping in an indexer later does not change the UI components.

---

## 8. Design system

### 8.1 Principles

- **Artwork first.** Quiet neutral chrome; the NFTs provide the colour.
- **One primary action per screen.** Everything else is secondary.
- **Show the money clearly.** Price, fee, royalty and total on every confirmation.

### 8.2 Tokens

```css
:root {
  --bg: #ffffff;
  --surface: #f6f7f9;
  --text: #111418;
  --muted: #5b6470;
  --border: #e3e6ea;
  --accent: #4f46e5;       /* primary action colour */
  --success: #16a34a;
  --danger: #dc2626;
  --radius: 12px;
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --bg: #0e1116; --surface: #171b22; --text: #eef1f5;
    --muted: #98a2b0; --border: #262c36; --accent: #818cf8;
  }
}
:root[data-theme="dark"] {
  --bg: #0e1116; --surface: #171b22; --text: #eef1f5;
  --muted: #98a2b0; --border: #262c36; --accent: #818cf8;
}
```

### 8.3 Typography and spacing

- One sans-serif family; use tabular numerals for prices and stats (`font-variant-numeric: tabular-nums`).
- 4px spacing scale; card padding 12 to 16px; grid gap 16 to 24px.
- Show the currency consistently: `12.50 GNOT`.

### 8.4 Accessibility

- Contrast of at least 4.5:1 for text; do not rely on colour alone for status tags.
- Full keyboard navigation for dialogs, filters and cards; visible focus rings.
- `alt` text from the token name; announce tx status changes with `aria-live`.

---

## 9. States to design for

| State | Behaviour |
|---|---|
| Wallet not connected | Primary button reads "Connect wallet" |
| Wrong network | Banner plus disabled actions until switched |
| Insufficient balance | Disable Buy, show the shortfall |
| Not approved | Offer an "Approve marketplace" step before listing |
| Tx pending | Toast with a spinner and an explorer link |
| Tx failed | Plain-language reason and a Retry option |
| Listing stale | "This listing is no longer valid", refresh the data |
| Image or metadata broken | Placeholder, token still usable |
| Empty results | Helpful empty state with a reset-filters action |
| Loading | Skeleton cards, never a blank page |

---

## 10. Security and trust

- Never ask for or store private keys or seed phrases; all signing happens in the wallet.
- Render token names and descriptions as **plain text** (escape HTML) since metadata is untrusted.
- Do not auto-load arbitrary external URLs beyond images and metadata; use a strict Content Security Policy.
- Show the real realm path and token ID on every item page, with a verified-collection badge and a report action to fight copycat collections.
- Warn before signing anything that moves funds, and display the exact amount.

---

## 11. Suggested folder structure

```
src/
  app/
    (routes: page.tsx, explore/, collection/[id]/, item/[collection]/[tokenId]/, profile/[address]/, create/)
  components/
    layout/  browse/  item/  tx/  ui/
  config/
    chain.ts
  lib/
    chain.ts        # RPC query helpers
    market.ts       # typed wrappers around realm getters and calls
    metadata.ts     # fetch, parse and validate token metadata
    format.ts       # price, address and date formatting
  hooks/
    useWallet.ts  useListings.ts  useListing.ts  useTx.ts
  store/
    wallet.ts
  styles/
    globals.css
tests/
  unit/  e2e/
```

---

## 12. Roadmap

**Phase 1: read-only**
- Config, layout, theme, `SafeImage`.
- Explore grid, collection page, item page reading live chain data.

**Phase 2: wallet and buying**
- Wallet connection and network check.
- Buy flow with the confirmation modal and the tx state machine.

**Phase 3: selling**
- Profile page, approval step, create listing, cancel and update listing.

**Phase 4: offers and polish**
- Make, accept and cancel offers.
- Activity feeds, search, share cards (Open Graph), error monitoring.

**Phase 5: scale (optional)**
- Indexer for search, trait filters and price history.
- Auctions.

---

## 13. Launch checklist

- [ ] Realm security review done (see the Gno Security Guide for Realm Authors in the docs)
- [ ] Tested end to end on the testnet with real wallet flows
- [ ] All error states reviewed and readable
- [ ] Mobile layout verified on small screens
- [ ] CSP and metadata sanitising in place
- [ ] Network config switched to mainnet only after sign-off
- [ ] Monitoring and an incident contact ready

---

## 14. Open questions to settle early

1. Does the marketplace realm use escrow or approval-based listings? (This changes the list and buy flows.)
2. Which realm getters will return data, and in what format?
3. Will minting happen in this app or elsewhere?
4. Which IPFS gateways and fallbacks will you rely on?
5. Is an indexer planned, and when?
