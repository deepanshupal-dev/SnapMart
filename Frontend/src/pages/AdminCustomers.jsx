import { useEffect, useMemo, useState } from "react";

import {
  Users,
  UserCheck,
  UserX,
  Wallet,
  Search,
  Eye,
  X,
  Mail,
  Phone,
  MapPin,
  Calendar,
  ShoppingBag,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import { getAdminCustomers } from "../api/adminCustomerApi";

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));
};

const formatDate = (date) => {
  if (!date) return "N/A";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getCustomerName = (customer) => {
  const name = `${customer.first_name || ""} ${
    customer.last_name || ""
  }`.trim();

  return name || "Customer";
};

const getInitials = (name) => {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
};

const getStatusStyle = (status) => {
  const styles = {
    Active: "bg-emerald-50 text-emerald-700",
    Inactive: "bg-red-50 text-red-600",
    delivered: "bg-emerald-50 text-emerald-700",
    shipped: "bg-indigo-50 text-indigo-700",
    processing: "bg-blue-50 text-blue-700",
    confirmed: "bg-purple-50 text-purple-700",
    pending: "bg-amber-50 text-amber-700",
    cancelled: "bg-red-50 text-red-600",
  };

  return styles[status] || "bg-gray-100 text-gray-600";
};

const formatOrderStatus = (status) => {
  if (!status) return "Unknown";

  return status.charAt(0).toUpperCase() + status.slice(1);
};

const AdminCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAdminCustomers();

      const customerData = Array.isArray(response)
        ? response
        : response.results || [];

      const formattedCustomers = customerData.map((customer) => {
        const name = getCustomerName(customer);

        const latestOrder = customer.latest_order;

        const orderHistory = (customer.order_history || []).map(
          (order) => ({
            orderNumber: order.order_number,
            date: order.created_at,
            status: order.status,
            totalAmount: Number(order.total_amount || 0),
          })
        );

        return {
          id: customer.id,
          name,
          initials: getInitials(name),
          email: customer.email || "N/A",
          phone: customer.phone_number || "N/A",
          joinDate: customer.date_joined,
          totalOrders: Number(customer.total_orders || 0),
          totalSpent: Number(customer.total_spent || 0),
          status: customer.is_active ? "Active" : "Inactive",

          address: latestOrder
            ? {
                addressLine: latestOrder.address_line,
                landmark: latestOrder.landmark,
                city: latestOrder.city,
                state: latestOrder.state,
                pincode: latestOrder.pincode,
                addressType: latestOrder.address_type,
              }
            : null,

          orderHistory,
        };
      });

      setCustomers(formattedCustomers);

      setSelectedCustomer((previous) => {
        if (!previous) return null;

        return (
          formattedCustomers.find(
            (customer) => customer.id === previous.id
          ) || null
        );
      });
    } catch (err) {
      console.error("Customers fetch error:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to load customers. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const filteredCustomers = useMemo(() => {
    return customers.filter((customer) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        customer.name.toLowerCase().includes(searchValue) ||
        customer.email.toLowerCase().includes(searchValue) ||
        customer.phone.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "All" ||
        customer.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [customers, search, statusFilter]);

  const totalCustomers = customers.length;

  const activeCustomers = customers.filter(
    (customer) => customer.status === "Active"
  ).length;

  const inactiveCustomers = customers.filter(
    (customer) => customer.status === "Inactive"
  ).length;

  const totalSpending = customers.reduce(
    (total, customer) => total + customer.totalSpent,
    0
  );

  const stats = [
    {
      title: "Total Customers",
      value: totalCustomers,
      icon: Users,
      bg: "bg-indigo-50",
      color: "text-indigo-600",
    },
    {
      title: "Active Customers",
      value: activeCustomers,
      icon: UserCheck,
      bg: "bg-emerald-50",
      color: "text-emerald-600",
    },
    {
      title: "Inactive Customers",
      value: inactiveCustomers,
      icon: UserX,
      bg: "bg-red-50",
      color: "text-red-600",
    },
    {
      title: "Total Spending",
      value: formatCurrency(totalSpending),
      icon: Wallet,
      bg: "bg-amber-50",
      color: "text-amber-600",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Customers
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage and view your registered customers.
          </p>
        </div>

        <button
          onClick={fetchCustomers}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">
                    {stat.title}
                  </p>

                  <h3 className="mt-2 text-xl font-bold text-gray-900">
                    {stat.value}
                  </h3>
                </div>

                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.bg}`}
                >
                  <Icon size={21} className={stat.color} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <div className="flex items-center gap-2">
            <AlertCircle size={18} />
            {error}
          </div>

          <button
            onClick={fetchCustomers}
            className="font-semibold hover:underline"
          >
            Retry
          </button>
        </div>
      )}

      <div className="rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Customer List
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {filteredCustomers.length} customers found
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                placeholder="Search customers..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 sm:w-64"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-indigo-500"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-237.5 text-left">
            <thead className="bg-gray-50">
              <tr className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Phone</th>
                <th className="px-6 py-4">Join Date</th>
                <th className="px-6 py-4">Orders</th>
                <th className="px-6 py-4">Total Spent</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td
                    colSpan="7"
                    className="px-6 py-12 text-center text-sm text-gray-500"
                  >
                    Loading customers...
                  </td>
                </tr>
              ) : filteredCustomers.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    className="px-6 py-12 text-center text-sm text-gray-500"
                  >
                    No customers found.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((customer) => (
                  <tr
                    key={customer.id}
                    className="transition hover:bg-gray-50"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
                          {customer.initials}
                        </div>

                        <div className="min-w-0">
                          <p className="font-semibold text-gray-900">
                            {customer.name}
                          </p>

                          <p className="max-w-56 truncate text-xs text-gray-500">
                            {customer.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-600">
                      {customer.phone}
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-600">
                      {formatDate(customer.joinDate)}
                    </td>

                    <td className="px-6 py-4 text-sm font-medium text-gray-700">
                      {customer.totalOrders}
                    </td>

                    <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                      {formatCurrency(customer.totalSpent)}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                          customer.status
                        )}`}
                      >
                        {customer.status}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => setSelectedCustomer(customer)}
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                      >
                        <Eye size={16} />
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedCustomer && (
        <div
          className="fixed inset-0 z-100 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedCustomer(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <h2 className="text-lg font-bold text-gray-900">
                Customer Details
              </h2>

              <button
                onClick={() => setSelectedCustomer(null)}
                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6 p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-100 text-xl font-bold text-indigo-700">
                  {selectedCustomer.initials}
                </div>

                <div className="flex-1">
                  <h3 className="text-xl font-bold text-gray-900">
                    {selectedCustomer.name}
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    Customer ID: #{selectedCustomer.id}
                  </p>

                  <span
                    className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                      selectedCustomer.status
                    )}`}
                  >
                    {selectedCustomer.status}
                  </span>
                </div>
              </div>

              <div>
                <h3 className="mb-3 font-semibold text-gray-900">
                  Contact Information
                </h3>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="flex items-center gap-3 rounded-lg bg-gray-50 p-3">
                    <Mail size={18} className="text-gray-400" />

                    <div className="min-w-0">
                      <p className="text-xs text-gray-500">Email</p>

                      <p className="wrap-break-word text-sm font-medium text-gray-800">
                        {selectedCustomer.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-lg bg-gray-50 p-3">
                    <Phone size={18} className="text-gray-400" />

                    <div>
                      <p className="text-xs text-gray-500">Phone</p>

                      <p className="text-sm font-medium text-gray-800">
                        {selectedCustomer.phone}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-lg bg-gray-50 p-3 sm:col-span-2">
                    <Calendar size={18} className="text-gray-400" />

                    <div>
                      <p className="text-xs text-gray-500">Joined On</p>

                      <p className="text-sm font-medium text-gray-800">
                        {formatDate(selectedCustomer.joinDate)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="mb-3 font-semibold text-gray-900">
                  Customer Statistics
                </h3>

                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-xl bg-indigo-50 p-4">
                    <div className="flex items-center gap-2 text-indigo-600">
                      <ShoppingBag size={18} />
                      <span className="text-sm">Total Orders</span>
                    </div>

                    <p className="mt-2 text-2xl font-bold text-gray-900">
                      {selectedCustomer.totalOrders}
                    </p>
                  </div>

                  <div className="rounded-xl bg-emerald-50 p-4">
                    <div className="flex items-center gap-2 text-emerald-600">
                      <Wallet size={18} />
                      <span className="text-sm">Total Spent</span>
                    </div>

                    <p className="mt-2 text-xl font-bold text-gray-900">
                      {formatCurrency(selectedCustomer.totalSpent)}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="mb-3 font-semibold text-gray-900">
                  Latest Delivery Address
                </h3>

                {selectedCustomer.address ? (
                  <div className="flex gap-3 rounded-xl bg-gray-50 p-4">
                    <MapPin
                      size={19}
                      className="mt-0.5 shrink-0 text-gray-400"
                    />

                    <div className="text-sm leading-6 text-gray-700">
                      <p>{selectedCustomer.address.addressLine}</p>

                      {selectedCustomer.address.landmark && (
                        <p>{selectedCustomer.address.landmark}</p>
                      )}

                      <p>
                        {selectedCustomer.address.city},{" "}
                        {selectedCustomer.address.state} -{" "}
                        {selectedCustomer.address.pincode}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {selectedCustomer.address.addressType}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-500">
                    No order address available.
                  </p>
                )}
              </div>

              <div>
                <h3 className="mb-3 font-semibold text-gray-900">
                  Order History ({selectedCustomer.orderHistory.length})
                </h3>

                {selectedCustomer.orderHistory.length > 0 ? (
                  <div className="overflow-x-auto rounded-xl border border-gray-100">
                    <table className="w-full min-w-150 text-left text-sm">
                      <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                        <tr>
                          <th className="px-4 py-3">Order Number</th>
                          <th className="px-4 py-3">Date</th>
                          <th className="px-4 py-3">Amount</th>
                          <th className="px-4 py-3">Status</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-gray-100">
                        {selectedCustomer.orderHistory.map((order) => (
                          <tr key={order.orderNumber}>
                            <td className="px-4 py-3 font-medium text-gray-800">
                              #{String(order.orderNumber).slice(0, 8)}
                            </td>

                            <td className="px-4 py-3 text-gray-600">
                              {formatDate(order.date)}
                            </td>

                            <td className="px-4 py-3 font-medium text-gray-800">
                              {formatCurrency(order.totalAmount)}
                            </td>

                            <td className="px-4 py-3">
                              <span
                                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusStyle(
                                  order.status
                                )}`}
                              >
                                {formatOrderStatus(order.status)}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-500">
                    This customer has not placed any orders yet.
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-end border-t border-gray-100 p-5">
              <button
                onClick={() => setSelectedCustomer(null)}
                className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCustomers;