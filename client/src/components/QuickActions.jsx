import { useState, useEffect, useRef } from "react";
import { fetchListings, downloadComplianceReport } from "../api";

const INDUSTRIES = ["All Industries", "Steel", "Energy", "Sugar", "Textile", "Paper"];

export default function QuickActions({ onNewListing }) {
  const [showSearch, setShowSearch] = useState(false);
  const [query, setQuery] = useState("");
  const [industry, setIndustry] = useState("All Industries");
  const [results, setResults] = useState([]);
  const debounceRef = useRef(null);

  useEffect(() => {
    if (!showSearch) return;
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      if (!query && industry === "All Industries") { setResults([]); return; }
      const params = {};
      if (query) params.material = query;
      const data = await fetchListings(params).catch(() => []);
      const filtered = industry === "All Industries"
        ? data
        : data.filter((l) => l.factory_id?.industry === industry);
      setResults(filtered);
    }, 400);
  }, [query, industry, showSearch]);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
      <div className="flex flex-wrap gap-3">
        <button
          onClick={onNewListing}
          className="bg-green-700 text-white text-sm px-4 py-2 rounded-lg hover:bg-green-800 transition-colors"
        >
          + List a By-product
        </button>
        <button
          onClick={() => setShowSearch(!showSearch)}
          className="border border-green-700 text-green-700 text-sm px-4 py-2 rounded-lg hover:bg-green-50 transition-colors"
        >
          Search Raw Materials
        </button>
        <button
          onClick={downloadComplianceReport}
          className="border border-gray-300 text-gray-700 text-sm px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors ml-auto"
        >
          Download Compliance Report
        </button>
      </div>

      {showSearch && (
        <div className="mt-4">
          <div className="flex gap-3 mb-3">
            <input
              className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-green-500"
              placeholder="Search material..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <select
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
            >
              {INDUSTRIES.map((i) => <option key={i}>{i}</option>)}
            </select>
          </div>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {results.map((l) => (
              <div key={l._id} className="flex items-center justify-between p-2 rounded-lg border border-gray-100 hover:bg-gray-50 text-sm">
                <div>
                  <span className="font-medium text-gray-800">{l.material}</span>
                  <span className="text-gray-400 text-xs ml-2">{l.factory_id?.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-600 text-xs">{l.quantity} {l.unit}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${l.status === "active" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>{l.status}</span>
                </div>
              </div>
            ))}
            {results.length === 0 && (query || industry !== "All Industries") && (
              <p className="text-center text-gray-400 text-sm py-3">No results found</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
