import { useEffect, useMemo, useState } from "react";

import {
  Search,
  Eye,
  Package,
  Truck,
  CheckCircle,
  Clock,
  RefreshCw,
  X,
  MapPin,
  Phone,
  Mail,
  CalendarDays,
  CreditCard,
  ShoppingBag,
  IndianRupee,
  Filter,
} from "lucide-react";

import {
  getAdminOrders,
  updateAdminOrderStatus,
  getAdminOrderTracking,
  updateAdminOrderTracking,
} from "../api/adminOrderApi";

const statusOptions = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

const statusLabels = {
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const statusStyles = {
  pending: "bg-amber-50 text-amber-700",
  confirmed: "bg-blue-50 text-blue-700",
  processing: "bg-purple-50 text-purple-700",
  shipped: "bg-indigo-50 text-indigo-700",
  delivered: "bg-green-50 text-green-700",
  cancelled: "bg-red-50 text-red-700",
};

const paymentStyles = {
  pending: "bg-amber-50 text-amber-700",
  paid: "bg-green-50 text-green-700",
  failed: "bg-red-50 text-red-700",
  refunded: "bg-purple-50 text-purple-700",
};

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

const getPaymentMethod = (method) => {
  const methods = {
    cod: "Cash on Delivery",
    online: "Online Payment",
  };

  return methods[method] || method || "N/A";
};

const normalizeOrder = (order) => {
  return {
    id: order.id,
    orderNumber: order.order_number,
    customerName: order.full_name || "Customer",
    customerEmail: order.customer_email || "",
    customerPhone: order.phone_number || "",
    addressLine: order.address_line || "",
    landmark: order.landmark || "",
    city: order.city || "",
    state: order.state || "",
    pincode: order.pincode || "",
    addressType: order.address_type || "Home",

    items: (order.items || []).map((item) => ({
      id: item.id,
      productId: item.product_id,
      name: item.product_name,
      image: item.product_image,
      price: Number(item.unit_price || 0),
      quantity: Number(item.quantity || 0),
      lineTotal: Number(item.line_total || 0),
    })),

    subtotal: Number(order.subtotal || 0),
    shippingCharge: Number(order.shipping_charge || 0),
    discount: Number(order.discount || 0),
    taxAmount: Number(order.tax_amount || 0),
    total: Number(order.total_amount || 0),

    paymentMethod: order.payment_method,
    paymentStatus: order.payment_status,
    status: order.status,

    createdAt: order.created_at,
  };
};

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);

  const [search, setSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");

  const [selectedOrder, setSelectedOrder] = useState(null);

  const [loading, setLoading] = useState(true);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  const [error, setError] = useState("");
  const [updateError, setUpdateError] = useState("");

  const [trackingHistory, setTrackingHistory] = useState([]);
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [trackingUpdating, setTrackingUpdating] = useState(false);
  const [trackingError, setTrackingError] = useState("");

  const [trackingForm, setTrackingForm] = useState({
    new_status: "",
    title: "",
    description: "",
    location: "",
  });

  // Fetch all orders from backend
  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAdminOrders();

      const orderList = Array.isArray(response)
        ? response
        : response.results || [];

      const formattedOrders = orderList.map(normalizeOrder);

      setOrders(formattedOrders);

      setSelectedOrder((currentOrder) => {
        if (!currentOrder) return null;

        return (
          formattedOrders.find((order) => order.id === currentOrder.id) || null
        );
      });
    } catch (err) {
      console.error("Admin orders error:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to load orders. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Fetch tracking history from backend
  const fetchTrackingHistory = async (orderId) => {
    if (!orderId) return;

    try {
      setTrackingLoading(true);
      setTrackingError("");

      const response = await getAdminOrderTracking(orderId);

      setTrackingHistory(response.tracking_history || []);
    } catch (err) {
      console.error("Order tracking error:", err);

      setTrackingError(
        err.response?.data?.detail ||
          "Unable to load order tracking history.",
      );

      setTrackingHistory([]);
    } finally {
      setTrackingLoading(false);
    }
  };

  // Load tracking whenever selected order changes
  useEffect(() => {
    if (selectedOrder?.id) {
      setTrackingHistory([]);

      setTrackingForm({
        new_status: "",
        title: "",
        description: "",
        location: "",
      });

      fetchTrackingHistory(selectedOrder.id);
    } else {
      setTrackingHistory([]);
      setTrackingError("");
    }
  }, [selectedOrder?.id]);

  // Add a tracking update
  const handleTrackingSubmit = async (event) => {
    event.preventDefault();

    if (!selectedOrder?.id) return;

    try {
      setTrackingUpdating(true);
      setTrackingError("");

      await updateAdminOrderTracking(selectedOrder.id, trackingForm);

      const newStatus = trackingForm.new_status;

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order.id === selectedOrder.id
            ? { ...order, status: newStatus }
            : order,
        ),
      );

      setSelectedOrder((previousOrder) =>
        previousOrder?.id === selectedOrder.id
          ? { ...previousOrder, status: newStatus }
          : previousOrder,
      );

      setTrackingForm({
        new_status: "",
        title: "",
        description: "",
        location: "",
      });

      await fetchTrackingHistory(selectedOrder.id);
    } catch (err) {
      console.error("Tracking update error:", err);

      const data = err.response?.data;

      setTrackingError(
        data?.detail ||
          data?.new_status?.[0] ||
          data?.status?.[0] ||
          data?.title?.[0] ||
          data?.description?.[0] ||
          "Unable to update order tracking.",
      );
    } finally {
      setTrackingUpdating(false);
    }
  };

  // Update order status through backend
  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      setUpdatingOrderId(orderId);
      setUpdateError("");

      await updateAdminOrderStatus(orderId, newStatus);

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order.id === orderId ? { ...order, status: newStatus } : order,
        ),
      );

      setSelectedOrder((previousOrder) =>
        previousOrder?.id === orderId
          ? { ...previousOrder, status: newStatus }
          : previousOrder,
      );

      if (selectedOrder?.id === orderId) {
        await fetchTrackingHistory(orderId);
      }
    } catch (err) {
      console.error("Order status update error:", err);

      setUpdateError(
        err.response?.data?.detail ||
          err.response?.data?.status ||
          "Unable to update order status.",
      );
    } finally {
      setUpdatingOrderId(null);
    }
  };

  // Search and filter
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const searchValue = search.toLowerCase().trim();

      const matchesSearch =
        order.orderNumber?.toLowerCase().includes(searchValue) ||
        order.customerName?.toLowerCase().includes(searchValue) ||
        order.customerEmail?.toLowerCase().includes(searchValue) ||
        order.customerPhone?.includes(searchValue);

      const matchesStatus =
        selectedStatus === "all" || order.status === selectedStatus;

      return matchesSearch && matchesStatus;
    });
  }, [orders, search, selectedStatus]);

  // Dashboard statistics
  const statistics = useMemo(() => {
    return {
      total: orders.length,

      pending: orders.filter((order) => order.status === "pending").length,

      processing: orders.filter(
        (order) =>
          order.status === "processing" || order.status === "confirmed",
      ).length,

      shipped: orders.filter((order) => order.status === "shipped").length,

      delivered: orders.filter((order) => order.status === "delivered").length,

      revenue: orders
        .filter((order) => order.paymentStatus === "paid")
        .reduce((total, order) => total + order.total, 0),
    };
  }, [orders]);

  const statCards = [
    {
      title: "Total Orders",
      value: statistics.total,
      icon: ShoppingBag,
      iconStyle: "bg-blue-50 text-blue-600",
    },
    {
      title: "Pending Orders",
      value: statistics.pending,
      icon: Clock,
      iconStyle: "bg-amber-50 text-amber-600",
    },
    {
      title: "Processing",
      value: statistics.processing,
      icon: Package,
      iconStyle: "bg-purple-50 text-purple-600",
    },
    {
      title: "Shipped",
      value: statistics.shipped,
      icon: Truck,
      iconStyle: "bg-indigo-50 text-indigo-600",
    },
    {
      title: "Delivered",
      value: statistics.delivered,
      icon: CheckCircle,
      iconStyle: "bg-green-50 text-green-600",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Orders</h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage and track customer orders.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchOrders}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh Orders
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {statCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{card.title}</p>

                  <h2 className="mt-2 text-2xl font-bold text-gray-900">
                    {card.value}
                  </h2>
                </div>

                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.iconStyle}`}
                >
                  <Icon size={21} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Revenue */}
      <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
        <p className="text-sm text-gray-500">Received Revenue</p>

        <h2 className="mt-2 flex items-center gap-1 text-2xl font-bold text-gray-900">
          <IndianRupee size={21} />
          {statistics.revenue.toLocaleString("en-IN")}
        </h2>

        <p className="mt-1 text-xs text-gray-400">
          Calculated from orders with paid payment status.
        </p>
      </div>

      {/* Search and Filters */}
      <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search
              size={18}
              className="absolute top-1/2 left-3 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search order, customer, email or phone..."
              className="w-full rounded-lg border border-gray-200 py-2.5 pr-4 pl-10 text-sm outline-none transition focus:border-gray-400"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter size={17} className="text-gray-500" />

            <select
              value={selectedStatus}
              onChange={(event) => setSelectedStatus(event.target.value)}
              className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-gray-400"
            >
              <option value="all">All Orders</option>

              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {statusLabels[status]}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-red-700">{error}</p>

          <button
            type="button"
            onClick={fetchOrders}
            className="text-sm font-semibold text-red-700 hover:underline"
          >
            Try Again
          </button>
        </div>
      )}

      {updateError && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <span>{updateError}</span>

          <button
            type="button"
            onClick={() => setUpdateError("")}
            className="shrink-0"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Orders Table */}
      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <h2 className="font-semibold text-gray-900">All Orders</h2>

          <span className="text-sm text-gray-500">
            {filteredOrders.length} orders
          </span>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-16">
            <RefreshCw size={28} className="animate-spin text-gray-400" />

            <p className="text-sm text-gray-500">Loading orders...</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100">
              <ShoppingBag size={25} className="text-gray-400" />
            </div>

            <h3 className="font-semibold text-gray-800">No orders found</h3>

            <p className="mt-1 text-sm text-gray-500">
              Orders will appear here when customers place them.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-237.5 text-left">
              <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="px-5 py-4">Order</th>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Total</th>
                  <th className="px-5 py-4">Payment</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-center">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="transition hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-900">
                        #{order.orderNumber?.slice(0, 8)}
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        {order.items.length} items
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-gray-800">
                        {order.customerName}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {order.customerEmail || order.customerPhone}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {formatDate(order.createdAt)}
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-gray-900">
                      {formatCurrency(order.total)}
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm text-gray-700">
                        {getPaymentMethod(order.paymentMethod)}
                      </p>

                      <span
                        className={`mt-1 inline-block rounded-full px-2 py-1 text-xs font-medium capitalize ${
                          paymentStyles[order.paymentStatus] ||
                          "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {order.paymentStatus}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <select
                        value={order.status}
                        disabled={updatingOrderId === order.id}
                        onChange={(event) =>
                          handleStatusUpdate(order.id, event.target.value)
                        }
                        className={`rounded-full border-0 px-3 py-1.5 text-xs font-semibold outline-none disabled:opacity-50 ${
                          statusStyles[order.status] ||
                          "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {statusOptions.map((status) => (
                          <option key={status} value={status}>
                            {statusLabels[status]}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="px-5 py-4 text-center">
                      <button
                        type="button"
                        onClick={() => {
                          setTrackingError("");
                          setSelectedOrder(order);
                        }}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
                        title="View order details"
                      >
                        <Eye size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-100 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Order Details
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Order #{selectedOrder.orderNumber}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6 p-6">
              {/* Customer Details */}
              <section>
                <h3 className="mb-4 font-semibold text-gray-900">
                  Customer Information
                </h3>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-gray-100 p-2">
                      <ShoppingBag size={17} />
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Customer Name</p>

                      <p className="mt-1 text-sm font-medium text-gray-800">
                        {selectedOrder.customerName}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-gray-100 p-2">
                      <Mail size={17} />
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Email</p>

                      <p className="mt-1 wrap-break-word text-sm font-medium text-gray-800">
                        {selectedOrder.customerEmail || "N/A"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-gray-100 p-2">
                      <Phone size={17} />
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Phone</p>

                      <p className="mt-1 text-sm font-medium text-gray-800">
                        {selectedOrder.customerPhone || "N/A"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-gray-100 p-2">
                      <CalendarDays size={17} />
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Order Date</p>

                      <p className="mt-1 text-sm font-medium text-gray-800">
                        {formatDate(selectedOrder.createdAt)}
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* Delivery Address */}
              <section className="border-t border-gray-100 pt-5">
                <h3 className="mb-4 font-semibold text-gray-900">
                  Delivery Address
                </h3>

                <div className="flex gap-3 rounded-xl bg-gray-50 p-4">
                  <MapPin size={19} className="mt-0.5 shrink-0 text-gray-500" />

                  <div className="text-sm leading-6 text-gray-700">
                    <p className="font-semibold text-gray-900">
                      {selectedOrder.addressType} Address
                    </p>

                    <p>{selectedOrder.addressLine}</p>

                    {selectedOrder.landmark && <p>{selectedOrder.landmark}</p>}

                    <p>
                      {selectedOrder.city}, {selectedOrder.state} -{" "}
                      {selectedOrder.pincode}
                    </p>
                  </div>
                </div>
              </section>

              {/* Products */}
              <section className="border-t border-gray-100 pt-5">
                <h3 className="mb-4 font-semibold text-gray-900">
                  Ordered Products
                </h3>

                <div className="space-y-3">
                  {selectedOrder.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-4 rounded-xl border border-gray-100 p-3"
                    >
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-50">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          <Package size={25} className="text-gray-400" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-gray-900">
                          {item.name}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          Quantity: {item.quantity}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          Price: {formatCurrency(item.price)}
                        </p>
                      </div>

                      <p className="shrink-0 text-sm font-semibold text-gray-900">
                        {formatCurrency(item.lineTotal)}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Payment Details */}
              <section className="border-t border-gray-100 pt-5">
                <h3 className="mb-4 font-semibold text-gray-900">
                  Payment Information
                </h3>

                <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-4">
                  <div className="rounded-lg bg-white p-2">
                    <CreditCard size={19} />
                  </div>

                  <div>
                    <p className="text-sm font-medium text-gray-800">
                      {getPaymentMethod(selectedOrder.paymentMethod)}
                    </p>

                    <p className="mt-1 text-xs capitalize text-gray-500">
                      Payment Status: {selectedOrder.paymentStatus}
                    </p>
                  </div>
                </div>
              </section>

              {/* Order Summary */}
              <section className="border-t border-gray-100 pt-5">
                <h3 className="mb-4 font-semibold text-gray-900">
                  Order Summary
                </h3>

                <div className="space-y-3 rounded-xl bg-gray-50 p-4">
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Subtotal</span>
                    <span>{formatCurrency(selectedOrder.subtotal)}</span>
                  </div>

                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Shipping</span>
                    <span>{formatCurrency(selectedOrder.shippingCharge)}</span>
                  </div>

                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Discount</span>
                    <span>- {formatCurrency(selectedOrder.discount)}</span>
                  </div>

                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Tax</span>
                    <span>{formatCurrency(selectedOrder.taxAmount)}</span>
                  </div>

                  <div className="flex justify-between border-t border-gray-200 pt-3 text-base font-bold text-gray-900">
                    <span>Total Amount</span>
                    <span>{formatCurrency(selectedOrder.total)}</span>
                  </div>
                </div>
              </section>

              {/* Order Tracking History */}
              <section className="border-t border-gray-100 pt-5">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <h3 className="font-semibold text-gray-900">
                    Order Tracking History
                  </h3>

                  <button
                    type="button"
                    onClick={() => fetchTrackingHistory(selectedOrder.id)}
                    disabled={trackingLoading}
                    className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                  >
                    <RefreshCw
                      size={14}
                      className={trackingLoading ? "animate-spin" : ""}
                    />
                    Refresh
                  </button>
                </div>

                {trackingError && (
                  <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    {trackingError}
                  </div>
                )}

                {trackingLoading ? (
                  <div className="flex items-center justify-center gap-2 rounded-xl bg-gray-50 py-8 text-sm text-gray-500">
                    <RefreshCw size={16} className="animate-spin" />
                    Loading tracking history...
                  </div>
                ) : trackingHistory.length === 0 ? (
                  <div className="rounded-xl bg-gray-50 px-4 py-8 text-center text-sm text-gray-500">
                    No tracking updates available for this order.
                  </div>
                ) : (
                  <div className="space-y-0">
                    {trackingHistory.map((tracking, index) => (
                      <div
                        key={tracking.id}
                        className="relative flex gap-3 pb-5 last:pb-0"
                      >
                        <div className="flex flex-col items-center">
                          <span
                            className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                              index === 0
                                ? "bg-green-100 text-green-700"
                                : "bg-gray-100 text-gray-500"
                            }`}
                          >
                            {tracking.status === "delivered" ? (
                              <CheckCircle size={16} />
                            ) : (
                              <Truck size={16} />
                            )}
                          </span>

                          {index !== trackingHistory.length - 1 && (
                            <span className="mt-1 min-h-8 w-px flex-1 bg-gray-200" />
                          )}
                        </div>

                        <div className="min-w-0 flex-1 rounded-xl border border-gray-100 p-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-gray-900">
                              {tracking.title ||
                                tracking.status_display ||
                                statusLabels[tracking.status] ||
                                tracking.status}
                            </p>

                            <span
                              className={`rounded-full px-2 py-1 text-xs font-medium ${
                                statusStyles[tracking.status] ||
                                "bg-gray-100 text-gray-600"
                              }`}
                            >
                              {tracking.status_display ||
                                statusLabels[tracking.status] ||
                                tracking.status}
                            </span>
                          </div>

                          {tracking.description && (
                            <p className="mt-2 text-sm leading-5 text-gray-600">
                              {tracking.description}
                            </p>
                          )}

                          {tracking.location && (
                            <p className="mt-2 flex items-center gap-1.5 text-xs text-gray-500">
                              <MapPin size={13} />
                              {tracking.location}
                            </p>
                          )}

                          <p className="mt-2 text-xs text-gray-400">
                            {tracking.created_at
                              ? new Date(tracking.created_at).toLocaleString(
                                  "en-IN",
                                  {
                                    dateStyle: "medium",
                                    timeStyle: "short",
                                  },
                                )
                              : "Date unavailable"}

                            {tracking.updated_by_name
                              ? ` • Updated by ${tracking.updated_by_name}`
                              : ""}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Add Tracking Update */}
              <section className="border-t border-gray-100 pt-5">
                <h3 className="mb-4 font-semibold text-gray-900">
                  Add Tracking Update
                </h3>

                <form
                  onSubmit={handleTrackingSubmit}
                  className="space-y-4 rounded-xl bg-gray-50 p-4"
                >
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                      New Order Status
                    </label>

                    <select
                      required
                      value={trackingForm.new_status}
                      onChange={(event) =>
                        setTrackingForm((previous) => ({
                          ...previous,
                          new_status: event.target.value,
                        }))
                      }
                      className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-gray-400"
                    >
                      <option value="">Select new status</option>

                      {statusOptions
                        .filter((status) => status !== "cancelled")
                        .map((status) => (
                          <option key={status} value={status}>
                            {statusLabels[status]}
                          </option>
                        ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                      Tracking Title
                    </label>

                    <input
                      type="text"
                      required
                      maxLength={150}
                      value={trackingForm.title}
                      onChange={(event) =>
                        setTrackingForm((previous) => ({
                          ...previous,
                          title: event.target.value,
                        }))
                      }
                      placeholder="e.g. Order handed over to courier"
                      className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-gray-400"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                      Description
                    </label>

                    <textarea
                      required
                      rows={3}
                      value={trackingForm.description}
                      onChange={(event) =>
                        setTrackingForm((previous) => ({
                          ...previous,
                          description: event.target.value,
                        }))
                      }
                      placeholder="Enter an update for the customer..."
                      className="w-full resize-y rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-gray-400"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                      Current Location
                    </label>

                    <input
                      type="text"
                      value={trackingForm.location}
                      onChange={(event) =>
                        setTrackingForm((previous) => ({
                          ...previous,
                          location: event.target.value,
                        }))
                      }
                      placeholder="e.g. Jaipur Distribution Center"
                      className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-gray-400"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={
                      trackingUpdating ||
                      !trackingForm.new_status ||
                      !trackingForm.title.trim() ||
                      !trackingForm.description.trim()
                    }
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gray-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {trackingUpdating ? (
                      <>
                        <RefreshCw size={16} className="animate-spin" />
                        Saving Tracking Update...
                      </>
                    ) : (
                      "Save Tracking Update"
                    )}
                  </button>
                </form>
              </section>

              {/* Update Status */}
              <section className="border-t border-gray-100 pt-5">
                <h3 className="mb-3 font-semibold text-gray-900">
                  Update Order Status
                </h3>

                <select
                  value={selectedOrder.status}
                  disabled={updatingOrderId === selectedOrder.id}
                  onChange={(event) =>
                    handleStatusUpdate(selectedOrder.id, event.target.value)
                  }
                  className={`w-full rounded-lg border border-gray-200 px-4 py-3 text-sm font-medium outline-none focus:border-gray-400 disabled:opacity-50 ${
                    statusStyles[selectedOrder.status] || ""
                  }`}
                >
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {statusLabels[status]}
                    </option>
                  ))}
                </select>

                {updatingOrderId === selectedOrder.id && (
                  <p className="mt-2 text-xs text-gray-500">
                    Updating order status...
                  </p>
                )}
              </section>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrders;