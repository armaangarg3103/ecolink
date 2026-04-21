import { useEffect, useState } from "react";
import { fetchNotifications, markNotificationRead, fetchFactories } from "../api";

const TYPE_DOT = {
  match: "bg-green-500",
  delivery: "bg-blue-500",
  expiry: "bg-amber-500",
};

function timeAgo(date) {
  const diff = Date.now() - new Date(date).getTime();
  const h = Math.floor(diff / 3600000);
  if (h < 24) return `${h || 1}h ago`;
  return `${Math.floor(diff / 86400000)}d ago`;
}

export default function NotificationsPanel() {
  const [notifications, setNotifications] = useState([]);
  const [collapsed, setCollapsed] = useState(false);
  const [factoryId, setFactoryId] = useState(null);

  useEffect(() => {
    fetchFactories({ type: "seller" }).then((factories) => {
      const f = factories.find((f) => f.name === "Ludhiana Steel Works");
      if (f) {
        setFactoryId(f._id);
        fetchNotifications(f._id).then(setNotifications).catch(() => {});
      }
    }).catch(() => {});
  }, []);

  const handleRead = async (id) => {
    await markNotificationRead(id);
    setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, read: true } : n)));
  };

  const handleMarkAll = async () => {
    const unread = notifications.filter((n) => !n.read);
    await Promise.all(unread.map((n) => markNotificationRead(n._id)));
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100">
      <div
        className="flex items-center justify-between p-4 cursor-pointer"
        onClick={() => setCollapsed(!collapsed)}
      >
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-gray-700">Notifications</h2>
          {unreadCount > 0 && (
            <span className="bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full">{unreadCount}</span>
          )}
        </div>
        <svg
          width="16" height="16" fill="none" stroke="#6B7B74" strokeWidth="2" viewBox="0 0 24 24"
          className={`transition-transform ${collapsed ? "" : "rotate-180"}`}
        >
          <polyline points="18 15 12 9 6 15"/>
        </svg>
      </div>

      {!collapsed && (
        <div className="px-4 pb-4">
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {notifications.map((n) => (
              <div
                key={n._id}
                onClick={() => !n.read && handleRead(n._id)}
                className={`flex gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                  n.read ? "bg-[#F9FAFB]" : "bg-white border-l-4 border-green-500 shadow-sm"
                }`}
              >
                <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${TYPE_DOT[n.type] || "bg-gray-400"}`} />
                <div className="flex-1 min-w-0">
                  <p className={`text-xs ${n.read ? "text-gray-500" : "text-gray-800 font-medium"}`}>{n.message}</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">{timeAgo(n.created_at)}</p>
                </div>
              </div>
            ))}
            {notifications.length === 0 && (
              <p className="text-center text-gray-400 text-sm py-4">No notifications</p>
            )}
          </div>
          {unreadCount > 0 && (
            <button onClick={handleMarkAll} className="mt-3 text-xs text-green-700 hover:underline w-full text-center">
              Mark all as read
            </button>
          )}
        </div>
      )}
    </div>
  );
}
