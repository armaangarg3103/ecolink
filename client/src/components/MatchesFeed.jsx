import { useEffect, useState } from "react";
import { fetchMatches } from "../api";

const STATUS_STYLES = {
  active: "bg-green-100 text-green-700",
  pending: "bg-amber-100 text-amber-700",
  completed: "bg-gray-100 text-gray-600",
};

function timeAgo(date) {
  const diff = Date.now() - new Date(date).getTime();
  const h = Math.floor(diff / 3600000);
  if (h < 24) return `${h || 1} hour${h !== 1 ? "s" : ""} ago`;
  const d = Math.floor(diff / 86400000);
  return `${d} day${d !== 1 ? "s" : ""} ago`;
}

export default function MatchesFeed() {
  const [matches, setMatches] = useState([]);

  useEffect(() => {
    fetchMatches({ limit: 5, sort: "recent" }).then(setMatches).catch(() => {});
  }, []);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 h-full">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-gray-700">Recent Matches</h2>
        <span className="bg-green-700 text-white text-xs px-2 py-0.5 rounded-full">{matches.length}</span>
      </div>

      {matches.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-gray-400">
          <svg width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" className="mb-2">
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
          </svg>
          <p className="text-sm">No matches yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {matches.map((m) => (
            <div key={m._id} className="border border-gray-100 rounded-lg p-3">
              <div className="flex items-center gap-1 text-sm font-semibold text-gray-800 mb-1">
                <span>{m.seller_id?.name}</span>
                <svg width="14" height="14" fill="none" stroke="#2D7A4F" strokeWidth="2" viewBox="0 0 24 24">
                  <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
                </svg>
                <span>{m.buyer_id?.name}</span>
              </div>
              <div className="flex items-center gap-2 text-xs mb-1">
                <span className="bg-green-100 text-green-800 px-2 py-0.5 rounded-full">{m.material}</span>
                <span className="text-gray-600">{m.quantity} tonnes</span>
              </div>
              <div className="flex items-center justify-between text-xs text-gray-400">
                <span>{timeAgo(m.matched_at)}</span>
                <span className={`px-2 py-0.5 rounded-full font-medium ${STATUS_STYLES[m.status] || ""}`}>{m.status}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
