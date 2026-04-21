import { useEffect, useState } from "react";
import { fetchListings, createListing, updateListing, deleteListing, fetchFactories } from "../api";

const STATUS_STYLES = {
  active: "bg-green-100 text-green-700",
  matched: "bg-blue-100 text-blue-700",
  expired: "bg-gray-100 text-gray-500",
};

const MOCK_FACTORY_NAME = "Ludhiana Steel Works";

export default function ListingsTable() {
  const [listings, setListings] = useState([]);
  const [factoryId, setFactoryId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [editData, setEditData] = useState({});
  const [form, setForm] = useState({ material: "", quantity: "", unit: "tonnes", description: "" });

  useEffect(() => {
    fetchFactories({ type: "seller" }).then((factories) => {
      const f = factories.find((f) => f.name === MOCK_FACTORY_NAME);
      if (f) {
        setFactoryId(f._id);
        fetchListings({ factory_id: f._id }).then(setListings).catch(() => {});
      }
    }).catch(() => {});
  }, []);

  const refresh = () => {
    if (factoryId) fetchListings({ factory_id: factoryId }).then(setListings).catch(() => {});
  };

  const handleCreate = async () => {
    if (!factoryId) return;
    await createListing({ ...form, quantity: Number(form.quantity), factory_id: factoryId });
    setShowModal(false);
    setForm({ material: "", quantity: "", unit: "tonnes", description: "" });
    refresh();
  };

  const handleDelete = async (id) => {
    await deleteListing(id);
    refresh();
  };

  const handleEdit = (listing) => {
    setEditId(listing._id);
    setEditData({ material: listing.material, quantity: listing.quantity, status: listing.status });
  };

  const handleSaveEdit = async () => {
    await updateListing(editId, editData);
    setEditId(null);
    refresh();
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-gray-700">My Listings</h2>
        <button onClick={() => setShowModal(true)} className="bg-green-700 text-white text-xs px-3 py-1.5 rounded-lg hover:bg-green-800 transition-colors">
          + New Listing
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 text-xs text-gray-500">
              {["Material", "Quantity", "Unit", "Status", "Listed Date", "Actions"].map((h) => (
                <th key={h} className="text-left pb-2 pr-4 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {listings.map((l) => (
              <tr key={l._id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="py-2 pr-4">
                  {editId === l._id
                    ? <input className="border rounded px-1 py-0.5 text-xs w-24" value={editData.material} onChange={(e) => setEditData({ ...editData, material: e.target.value })} />
                    : l.material}
                </td>
                <td className="py-2 pr-4">
                  {editId === l._id
                    ? <input type="number" className="border rounded px-1 py-0.5 text-xs w-16" value={editData.quantity} onChange={(e) => setEditData({ ...editData, quantity: e.target.value })} />
                    : l.quantity}
                </td>
                <td className="py-2 pr-4">{l.unit}</td>
                <td className="py-2 pr-4">
                  {editId === l._id
                    ? <select className="border rounded px-1 py-0.5 text-xs" value={editData.status} onChange={(e) => setEditData({ ...editData, status: e.target.value })}>
                        <option>active</option><option>matched</option><option>expired</option>
                      </select>
                    : <span className={`px-2 py-0.5 rounded-full text-xs ${STATUS_STYLES[l.status] || ""}`}>{l.status}</span>}
                </td>
                <td className="py-2 pr-4 text-gray-400 text-xs">{new Date(l.created_at).toLocaleDateString()}</td>
                <td className="py-2 flex gap-1">
                  {editId === l._id ? (
                    <>
                      <button onClick={handleSaveEdit} className="text-xs bg-green-600 text-white px-2 py-0.5 rounded">Save</button>
                      <button onClick={() => setEditId(null)} className="text-xs bg-gray-200 text-gray-700 px-2 py-0.5 rounded">Cancel</button>
                    </>
                  ) : (
                    <>
                      <button onClick={() => handleEdit(l)} className="text-xs text-blue-600 hover:underline">Edit</button>
                      <button onClick={() => handleDelete(l._id)} className="text-xs text-red-500 hover:underline">Delete</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {listings.length === 0 && <p className="text-center text-gray-400 text-sm py-6">No listings found</p>}
      </div>

      {/* New Listing Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-96 shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-gray-800">New Listing</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-gray-600 block mb-1">Material</label>
                <input className="w-full border rounded-lg px-3 py-2 text-sm" value={form.material} onChange={(e) => setForm({ ...form, material: e.target.value })} placeholder="e.g. Fly Ash"/>
              </div>
              <div>
                <label className="text-xs text-gray-600 block mb-1">Quantity</label>
                <input type="number" className="w-full border rounded-lg px-3 py-2 text-sm" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} placeholder="e.g. 100"/>
              </div>
              <div>
                <label className="text-xs text-gray-600 block mb-1">Unit</label>
                <select className="w-full border rounded-lg px-3 py-2 text-sm" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })}>
                  <option>tonnes</option><option>kg</option><option>litres</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-600 block mb-1">Description</label>
                <textarea className="w-full border rounded-lg px-3 py-2 text-sm" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Optional description"/>
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <button onClick={handleCreate} className="flex-1 bg-green-700 text-white rounded-lg py-2 text-sm hover:bg-green-800">Create</button>
              <button onClick={() => setShowModal(false)} className="flex-1 border border-gray-300 rounded-lg py-2 text-sm hover:bg-gray-50">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
