import api from "./axios";

export const getAdminCustomers = async () => {
  const response = await api.get("/orders/admin/customers/");
  return response.data;
};