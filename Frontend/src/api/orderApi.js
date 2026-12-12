import api from "./axios";

export const createOrder = async (orderData) => {
  const response = await api.post("/orders/create/", orderData);
  return response.data;
};

export const getOrders = async () => {
  const response = await api.get("/orders/");
  return response.data;
};

export const getOrder = async (orderId) => {
  const response = await api.get(`/orders/${orderId}/`);
  return response.data;
};

export const cancelOrder = async (orderId) => {
  const response = await api.post(`/orders/${orderId}/cancel/`);
  return response.data;
};

// Customer Order Tracking
export const getOrderTracking = async (orderId) => {
  const response = await api.get(`/orders/${orderId}/tracking/`);
  return response.data;
};

// Payment APIs
export const getPayments = async () => {
  const response = await api.get("/orders/payments/");
  return response.data;
};

export const retryMockPayment = async (paymentId) => {
  const response = await api.post(`/orders/payments/${paymentId}/retry/`);
  return response.data;
};

export const processMockPayment = async (paymentId, outcome) => {
  const response = await api.post(`/orders/payments/${paymentId}/mock/`, {
    outcome,
  });
  return response.data;
};

export const refundMockPayment = async (paymentId, outcome, refundAmount) => {
  const response = await api.post(`/orders/payments/${paymentId}/refund/`, {
    outcome,
    refund_amount: refundAmount,
  });

  return response.data;
};

// Admin Payment APIs
export const getAdminPayments = async () => {
  const response = await api.get("/orders/admin/payments/");
  return response.data;
};

// Admin Order APIs
export const getAdminOrders = async () => {
  const response = await api.get("/orders/admin/");
  return response.data;
};

export const updateAdminOrderStatus = async (orderId, status) => {
  const response = await api.patch(`/orders/admin/${orderId}/status/`, {
    status,
  });

  return response.data;
};

// Admin Order Tracking
export const getAdminOrderTracking = async (orderId) => {
  const response = await api.get(`/orders/admin/${orderId}/tracking/`);

  return response.data;
};

export const updateAdminOrderTracking = async (orderId, trackingData) => {
  const response = await api.post(
    `/orders/admin/${orderId}/tracking/`,
    trackingData,
  );

  return response.data;
};

// Coupon APIs
export const validateCoupon = async (couponData) => {
  const response = await api.post("/orders/coupons/validate/", couponData);

  return response.data;
};
