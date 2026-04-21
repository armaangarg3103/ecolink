import axios from "axios";

const api = axios.create({ baseURL: "http://localhost:5000" });

export const fetchStats = () => api.get("/api/stats").then((r) => r.data.data);
export const fetchMatches = (params) => api.get("/api/matches", { params }).then((r) => r.data.data);
export const fetchListings = (params) => api.get("/api/listings", { params }).then((r) => r.data.data);
export const fetchFactories = (params) => api.get("/api/factories", { params }).then((r) => r.data.data);
export const fetchNotifications = (factory_id) => api.get("/api/notifications", { params: { factory_id } }).then((r) => r.data.data);
export const createListing = (data) => api.post("/api/listings", data).then((r) => r.data.data);
export const updateListing = (id, data) => api.patch(`/api/listings/${id}`, data).then((r) => r.data.data);
export const deleteListing = (id) => api.delete(`/api/listings/${id}`).then((r) => r.data);
export const markNotificationRead = (id) => api.patch(`/api/notifications/${id}`).then((r) => r.data.data);
export const downloadComplianceReport = () => {
  window.open("http://localhost:5000/api/reports/compliance", "_blank");
};
