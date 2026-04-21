import { useEffect, useState, useRef } from "react";
import { fetchMatches, fetchFactories } from "../api";

const SELLER_POSITIONS = [60, 140, 220, 300, 380];
const BUYER_POSITIONS = [60, 140, 220, 300, 380];
const SELLER_X = 40;
const BUYER_X = 700;

export default function SymbiosisMap() {
  const [matches, setMatches] = useState([]);
  const [sellers, setSellers] = useState([]);
  const [buyers, setBuyers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [popup, setPopup] = useState(null);

  useEffect(() => {
    Promise.all([fetchMatches(), fetchFactories({ type: "seller" }), fetchFactories({ type: "buyer" })])
      .then(([m, s, b]) => {
        setMatches(m);
        setSellers(s.slice(0, 5));
        setBuyers(b.slice(0, 5));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const getSellerIndex = (id) => sellers.findIndex((s) => s._id === id);
  const getBuyerIndex = (id) => buyers.findIndex((b) => b._id === id);

  const isHighlighted = (match) => {
    if (!selected) return true;
    return match.seller_id?._id === selected || match.buyer_id?._id === selected;
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
      <h2 className="text-sm font-semibold text-gray-700 mb-3">Industrial Symbiosis Map</h2>
      <div className="relative">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="w-8 h-8 border-4 border-green-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <svg viewBox="0 0 900 500" className="w-full" style={{ background: "#F0F4F2", borderRadius: 12 }}>
            <style>{`
              @keyframes flow { from { stroke-dashoffset: 0; } to { stroke-dashoffset: -24; } }
              .flow-line { animation: flow 1.2s linear infinite; }
            `}</style>

            {/* Cluster labels */}
            <text x="120" y="32" textAnchor="middle" fontSize="13" fontWeight="600" fill="#2D7A4F">Sellers / Producers</text>
            <text x="780" y="32" textAnchor="middle" fontSize="13" fontWeight="600" fill="#1D9E75">Buyers / Consumers</text>

            {/* Connection lines */}
            {matches.map((match, i) => {
              const si = getSellerIndex(match.seller_id?._id);
              const bi = getBuyerIndex(match.buyer_id?._id);
              if (si < 0 || bi < 0) return null;
              const sy = SELLER_POSITIONS[si] + 32;
              const by = BUYER_POSITIONS[bi] + 32;
              const midX = 450;
              const highlighted = isHighlighted(match);
              const isActive = match.status === "active";
              return (
                <g key={match._id} opacity={selected && !highlighted ? 0.15 : 1}>
                  <path
                    className="flow-line"
                    d={`M ${SELLER_X + 160} ${sy} C ${midX - 60} ${sy}, ${midX + 60} ${by}, ${BUYER_X} ${by}`}
                    fill="none"
                    stroke={isActive ? "#2D7A4F" : "#D97706"}
                    strokeWidth={selected && highlighted ? 3 : isActive ? 2 : 1.5}
                    strokeDasharray={isActive ? "8 4" : "4 4"}
                  />
                  {/* Material label */}
                  <rect x={midX - 32} y={(sy + by) / 2 - 10} width="64" height="18" rx="9" fill="white" stroke="#ccc" strokeWidth="0.5"/>
                  <text x={midX} y={(sy + by) / 2 + 4} textAnchor="middle" fontSize="9" fill="#444">{match.material}</text>
                </g>
              );
            })}

            {/* Seller nodes */}
            {sellers.map((f, i) => (
              <g key={f._id} style={{ cursor: "pointer" }} onClick={() => {
                setSelected(selected === f._id ? null : f._id);
                setPopup(selected === f._id ? null : { ...f, side: "seller", x: SELLER_X + 170, y: SELLER_POSITIONS[i] });
              }}>
                <rect x={SELLER_X} y={SELLER_POSITIONS[i]} width="160" height="64" rx="12" fill="white" stroke="#e5e7eb" strokeWidth="1"/>
                <rect x={SELLER_X} y={SELLER_POSITIONS[i]} width="4" height="64" rx="2" fill="#2D7A4F"/>
                <text x={SELLER_X + 14} y={SELLER_POSITIONS[i] + 22} fontSize="12" fontWeight="700" fill="#1A2E25">{f.name.length > 18 ? f.name.slice(0, 17) + "…" : f.name}</text>
                <text x={SELLER_X + 14} y={SELLER_POSITIONS[i] + 36} fontSize="10" fill="#6B7B74">{f.industry}</text>
                <rect x={SELLER_X + 14} y={SELLER_POSITIONS[i] + 43} width="50" height="13" rx="6" fill="#D1FAE5"/>
                <text x={SELLER_X + 39} y={SELLER_POSITIONS[i] + 53} textAnchor="middle" fontSize="9" fill="#065F46">Seller</text>
              </g>
            ))}

            {/* Buyer nodes */}
            {buyers.map((f, i) => (
              <g key={f._id} style={{ cursor: "pointer" }} onClick={() => {
                setSelected(selected === f._id ? null : f._id);
                setPopup(selected === f._id ? null : { ...f, side: "buyer", x: BUYER_X - 10, y: BUYER_POSITIONS[i] });
              }}>
                <rect x={BUYER_X} y={BUYER_POSITIONS[i]} width="160" height="64" rx="12" fill="white" stroke="#e5e7eb" strokeWidth="1"/>
                <rect x={BUYER_X} y={BUYER_POSITIONS[i]} width="4" height="64" rx="2" fill="#1D9E75"/>
                <text x={BUYER_X + 14} y={BUYER_POSITIONS[i] + 22} fontSize="12" fontWeight="700" fill="#1A2E25">{f.name.length > 18 ? f.name.slice(0, 17) + "…" : f.name}</text>
                <text x={BUYER_X + 14} y={BUYER_POSITIONS[i] + 36} fontSize="10" fill="#6B7B74">{f.industry}</text>
                <rect x={BUYER_X + 14} y={BUYER_POSITIONS[i] + 43} width="50" height="13" rx="6" fill="#FEF3C7"/>
                <text x={BUYER_X + 39} y={BUYER_POSITIONS[i] + 53} textAnchor="middle" fontSize="9" fill="#92400E">Buyer</text>
              </g>
            ))}

            {matches.length === 0 && !loading && (
              <text x="450" y="250" textAnchor="middle" fontSize="14" fill="#6B7B74">
                No matches yet — listings are being paired
              </text>
            )}

            {/* Legend */}
            <circle cx="20" cy="478" r="5" fill="#2D7A4F"/>
            <text x="30" y="482" fontSize="11" fill="#6B7B74">Active match</text>
            <circle cx="110" cy="478" r="5" fill="#D97706"/>
            <text x="120" y="482" fontSize="11" fill="#6B7B74">Pending match</text>
          </svg>
        )}

        {/* Popup */}
        {popup && (
          <div
            className="absolute bg-white border border-gray-200 rounded-xl shadow-lg p-3 w-52 z-10"
            style={{ left: popup.side === "seller" ? 220 : "auto", right: popup.side === "buyer" ? 210 : "auto", top: `${(popup.y / 500) * 100}%` }}
          >
            <div className="flex justify-between items-start mb-1">
              <span className="text-sm font-bold text-gray-800">{popup.name}</span>
              <button onClick={() => { setPopup(null); setSelected(null); }} className="text-gray-400 hover:text-gray-600 text-xs">✕</button>
            </div>
            <p className="text-xs text-gray-500">{popup.location}</p>
            <p className="text-xs text-gray-500">{popup.industry}</p>
            <span className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full ${popup.type === "seller" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
              {popup.type}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
