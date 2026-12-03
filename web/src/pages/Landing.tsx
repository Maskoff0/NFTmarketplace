import { Link } from "react-router-dom";
import { LuClock, LuHeart } from "react-icons/lu";

export default function Landing() {
  return (
    <div className="min-h-screen bg-surface">
      <section className="pt-20 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-text mb-6 tracking-tight">
            Own a piece<br />
            <span className="text-accent">of the chain.</span>
          </h1>
          <p className="text-lg text-muted mb-8 max-w-2xl mx-auto">
            Mint, collect, and trade on-chain. Every move is signed by you and settled in GNOT.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              to="/explore"
              className="btn btn-primary px-8 py-3 text-lg"
            >
              Browse Collection
            </Link>
            <Link
              to="/create"
              className="btn btn-outline px-8 py-3 text-lg"
            >
              Mint an NFT
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-bg">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-semibold text-text">Featured Collections</h2>
            <a href="/explore" className="text-sm text-accent hover:underline">
              View all →
            </a>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { name: "Default Collection", count: 42, icon: "G" },
              { name: "Genesis Series", count: 12, icon: "G" },
              { name: "Artist Editions", count: 8, icon: "G" },
              { name: "Community Picks", count: 24, icon: "G" },
            ].map((collection) => (
              <div
                key={collection.name}
                className="card p-6 text-center"
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-accent/10 text-accent font-bold text-2xl mb-4 mx-auto">
                  {collection.icon}
                </div>
                <h3 className="font-semibold text-text">{collection.name}</h3>
                <p className="text-sm text-muted">{collection.count} items</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl font-semibold text-text mb-8">How it works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: "G",
                title: "Browse",
                desc: "Discover NFTs from collections on the Gno blockchain.",
              },
              {
                icon: <LuHeart size={24} className="text-accent" />,
                title: "Collect",
                desc: "Buy NFTs or make offers directly through your wallet.",
              },
              {
                icon: <LuClock size={24} className="text-accent" />,
                title: "Trade",
                desc: "List your NFTs for sale and accept offers from collectors.",
              },
            ].map((step, i) => (
              <div key={i} className="flex flex-col gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-muted">
                  {step.icon}
                </div>
                <h3 className="font-semibold text-text">{step.title}</h3>
                <p className="text-sm text-muted">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
