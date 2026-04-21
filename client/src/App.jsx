import Navbar from "./components/Navbar";
import StatsBar from "./components/StatsBar";
import SymbiosisMap from "./components/SymbiosisMap";
import MatchesFeed from "./components/MatchesFeed";
import ListingsTable from "./components/ListingsTable";
import NotificationsPanel from "./components/NotificationsPanel";
import QuickActions from "./components/QuickActions";

export default function App() {
  return (
    <div className="min-h-screen bg-[#F5F7F6]">
      <Navbar />
      <main className="max-w-screen-2xl mx-auto px-6 py-6 space-y-6">
        <StatsBar />

        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 lg:col-span-8">
            <SymbiosisMap />
          </div>
          <div className="col-span-12 lg:col-span-4">
            <MatchesFeed />
          </div>
          <div className="col-span-12 lg:col-span-8">
            <ListingsTable />
          </div>
          <div className="col-span-12 lg:col-span-4">
            <NotificationsPanel />
          </div>
        </div>

        <QuickActions />
      </main>
    </div>
  );
}
