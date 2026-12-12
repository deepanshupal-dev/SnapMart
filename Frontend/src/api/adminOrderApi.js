import api from "./axios";

// Fetch all orders for admin
export const getAdminOrders = async () => {
  const response = await api.get("/orders/admin/");
  return response.data;
};

// Update order status
export const updateAdminOrderStatus = async (orderId, status) => {
  const response = await api.patch(
    `/orders/admin/${orderId}/status/`,
    { status }
  );

  return response.data;
};

// Fetch order tracking history
export const getAdminOrderTracking = async (orderId) => {
  const response = await api.get(
    `/orders/admin/${orderId}/tracking/`
  );

  return response.data;
};

// Add a new tracking update
export const updateAdminOrderTracking = async (
  orderId,
  trackingData
) => {
  const response = await api.post(
    `/orders/admin/${orderId}/tracking/`,
    trackingData
  );

  return response.data;
};