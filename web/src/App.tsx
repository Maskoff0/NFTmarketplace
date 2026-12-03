import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Header, Footer } from "@/components/layout/Header";
import { WalletBootstrap } from "@/hooks/useWallet";
import Landing from "@/pages/Landing";
import Explore from "@/pages/Explore";
import Collection from "@/pages/Collection";
import Item from "@/pages/Item";
import Profile from "@/pages/Profile";
import Create from "@/pages/Create";
import Activity from "@/pages/Activity";

function App() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col">
        <WalletBootstrap />
        <Header />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/collection/:id" element={<Collection />} />
            <Route path="/item/:collection/:tokenId" element={<Item />} />
            <Route path="/profile/:address" element={<Profile />} />
            <Route path="/create" element={<Create />} />
            <Route path="/activity" element={<Activity />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;
