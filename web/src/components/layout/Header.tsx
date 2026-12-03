import { useState } from "react";
import { LuSun, LuMoon, LuNetwork, LuMenu } from "react-icons/lu";
import { Link } from "react-router-dom";
import { useWallet } from "@/hooks/useWallet";

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [status, setStatus] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const { address, isConnected, isConnecting, connectWallet, disconnect, chainId } = useWallet();

  const handleConnect = async () => {
    setStatus(null);
    try {
      await connectWallet();
      setStatus({ message: "Wallet connected successfully.", type: "success" });
    } catch (error: any) {
      setStatus({ message: error.message || "Failed to connect wallet.", type: "error" });
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur dark:bg-gray-800/95 dark:border-gray-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-accent text-white">
              <span className="text-sm font-bold">G</span>
            </div>
            <span className="font-bold text-text tracking-tight">GNO<span className="text-accent">GALLERY</span></span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            <Link to="/explore" className="text-sm font-medium text-muted hover:text-text transition-colors">Explore</Link>
            <Link to="/create" className="text-sm font-medium text-muted hover:text-text transition-colors">Create</Link>
            <Link to="/activity" className="text-sm font-medium text-muted hover:text-text transition-colors">Activity</Link>
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden text-muted hover:text-text"
              aria-label="Menu"
            >
              <LuMenu size={20} />
            </button>

            {isConnected ? (
              <div className="flex items-center gap-3">
                <Link to={`/profile/${address}`} className="text-xs text-muted hover:text-text">{formatAddress(address || "")}</Link>
                <button
                  onClick={disconnect}
                  className="btn btn-outline"
                  aria-label="Disconnect wallet"
                >
                  Disconnect
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-end">
                <button onClick={handleConnect} className="btn btn-primary" disabled={isConnecting}>
                  {isConnecting ? "Approve in Adena…" : "Connect Adena"}
                </button>
                {isConnecting && (
                  <span className="mt-1 text-[11px] text-muted">
                    Waiting for wallet approval
                  </span>
                )}
              </div>
            )}

            <div className="hidden md:flex items-center gap-1 text-xs text-muted">
              <LuNetwork size={14} />
              <span>{chainId === "onyx-1" ? "Onyx Testnet" : chainId}</span>
            </div>
          </div>
        </div>

        {status && (
          <div className={`px-4 py-2 rounded-md text-xs ${
            status.type === "success"
              ? "bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400"
              : "bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400"
          }`}>
            {status.message}
          </div>
        )}

        {menuOpen && (
          <div className="md:hidden mt-2 border-t border-border pt-4">
            <nav className="flex flex-col gap-2">
              <Link to="/explore" onClick={() => setMenuOpen(false)} className="block px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 rounded-md">
                Explore
              </Link>
              <Link to="/create" onClick={() => setMenuOpen(false)} className="block px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 rounded-md">
                Create
              </Link>
              <Link to="/activity" onClick={() => setMenuOpen(false)} className="block px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 rounded-md">
                Activity
              </Link>
              {isConnected ? (
                <Link
                  to={`/profile/${address}`}
                  onClick={() => setMenuOpen(false)}
                  className="block px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 rounded-md"
                >
                  My profile
                </Link>
              ) : (
                <button
                  onClick={() => { setMenuOpen(false); void handleConnect(); }}
                  disabled={isConnecting}
                  className="block w-full text-left px-3 py-2 text-sm text-accent hover:bg-gray-50 dark:hover:bg-gray-700 rounded-md disabled:opacity-50"
                >
                  {isConnecting ? "Approve in Adena…" : "Connect Adena"}
                </button>
              )}
              <button
                onClick={() => { setMenuOpen(false); disconnect(); }}
                className={`block w-full text-left px-3 py-2 text-sm text-danger hover:bg-gray-50 dark:hover:bg-gray-700 rounded-md ${isConnected ? "" : "hidden"}`}
              >
                Disconnect
              </button>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}

function formatAddress(addr: string): string {
  if (!addr) return "";
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface py-8 mt-auto dark:bg-gray-800/50 dark:border-gray-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-muted">
            Built on <a href="https://gno.land" className="text-text hover:text-accent transition-colors">Gno.land</a>
          </p>
          <div className="flex gap-4">
            <a href="https://github.com/Kilo-Org/kilocode" className="text-muted hover:text-text transition-colors">
              GitHub
            </a>
            <a href="https://docs.gno.land" className="text-muted hover:text-text transition-colors">
              Docs
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    document.documentElement.classList.toggle("dark", next === "dark");
    localStorage.setItem("theme", next);
  };

  return (
    <button
      onClick={toggleTheme}
      className="btn btn-outline p-2"
      aria-label="Toggle theme"
    >
      {theme === "light" ? <LuMoon size={18} /> : <LuSun size={18} />}
    </button>
  );
}

export function NetworkBanner() {
  const { chainId } = useWallet();
  const isTestnet = chainId === "onyx-1";

  if (!chainId) return null;

  return (
    <div className={`border-b border-yellow-200 bg-yellow-50 text-yellow-800 dark:border-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-200 px-4 py-2`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-2">
        <span className="text-xs font-medium">{isTestnet ? "TESTNET" : "MAINNET"}</span>
        <span className="text-xs">{chainId === "onyx-1" ? "Onyx Testnet" : chainId}</span>
        <a href="#" className="text-xs underline hover:text-accent transition-colors">Switch network</a>
      </div>
    </div>
  );
}
