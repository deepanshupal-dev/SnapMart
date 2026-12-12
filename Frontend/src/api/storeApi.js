import api from "./axios";

// Fetch store settings from backend
export const getStoreSettings = async () => {
  const response = await api.get("store/settings/");
  return response.data;
};

// Update store settings in backend
export const updateStoreSettings = async (settings) => {
  const response = await api.patch("store/settings/", settings);
  return response.data;
};