import { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Package,
  Truck,
  CheckCircle,
  Clock,
  XCircle,
  Eye,
  ShoppingBag,
  Calendar,
  ArrowRight,
  RefreshCw,
  MapPin,
  AlertCircle,
  X,
  CreditCard,
} from "lucide-react";

import {
  getOrders,
  getPayments,
  cancelOrder,
  retryMockPayment,
} from "../api/orderApi";

const statusStyles = {
  pending: "bg-yellow-50 text-yellow-700",
  confirmed: "bg-purple-50 text-purple-700",
  processing: "bg-orange-50 text-orange-600",
  shipped: "bg-blue-50 text-blue-600",
  delivered: "bg-green-50 text-green-700",
  cancelled: "bg-red-50 text-red-600",
};

const statusLabels = {
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const paymentStatusLabels = {
  pending: "Pending",
  paid: "Paid",
  failed: "Failed",
  refunded: "Refunded",
  successful: "Successful",
  processing: "Processing",
  refund_pending: "Refund Pending",
  partially_refunded: "Partially Refunded",
};

const formatPrice = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

const formatDate = (date) => {
  if (!date) return "N/A";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getErrorMessage = (error, fallback) => {
  const data = error.response?.data;

  if (typeof data?.message === "string") return data.message;
  if (typeof data?.detail === "string") return data.detail;

  if (data && typeof data === "object") {
    const firstValue = Object.values(data)[0];

    if (Array.isArray(firstValue)) return firstValue[0];
    if (typeof firstValue === "string") return firstValue;
  }

  return fallback;
};

const getList = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.results)) return response.results;
  return [];
};

const formatOrder = (order) => ({
  id: order.id,
  orderNumber: order.order_number,
  createdAt: order.created_at,
  status: order.status,
  paymentMethod: order.payment_method,
  paymentStatus: order.payment_status,
  subtotal: Number(order.subtotal || 0),
  shippingCharge: Number(order.shipping_charge || 0),
  discount: Number(order.discount || 0),
  taxAmount: Number(order.tax_amount || 0),
  total: Number(order.total_amount || 0),
  couponCode: order.coupon_code || "",
  customer: {
    fullName: order.full_name || "",
    phone: order.phone_number || "",
    address: order.address_line || "",
    landmark: order.landmark || "",
    city: order.city || "",
    state: order.state || "",
    pincode: order.pincode || "",
    addressType: order.address_type || "",
  },
  items: (order.items || []).map((item) => ({
    id: item.id,
    productId: item.product_id,
    name: item.product_name,
    image: item.product_image,
    quantity: Number(item.quantity || 0),
    price: Number(item.unit_price || 0),
    lineTotal: Number(item.line_total || 0),
  })),
});

const MyOrders = () => {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const filters = [
    "All",
    "Pending",
    "Confirmed",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled",
  ];

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const orderResponse = await getOrders();
      const orderList = getList(orderResponse);

      setOrders(orderList.map(formatOrder));

      try {
        const paymentResponse = await getPayments();
        setPayments(getList(paymentResponse));
      } catch (paymentError) {
        console.error("Payment history error:", paymentError);
        setPayments([]);
      }
    } catch (err) {
      console.error("Orders fetch error:", err);

      setError(
        getErrorMessage(err, "Unable to load your orders. Please try again."),
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const filteredOrders =
    activeFilter === "All"
      ? orders
      : orders.filter((order) => statusLabels[order.status] === activeFilter);

  const getOrderPayments = (orderId) =>
    payments.filter((payment) => Number(payment.order) === Number(orderId));

  const getLatestPayment = (orderId) => {
    const orderPayments = getOrderPayments(orderId);

    return orderPayments.length ? orderPayments[0] : null;
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "delivered":
        return <CheckCircle size={16} />;
      case "processing":
      case "pending":
        return <Clock size={16} />;
      case "confirmed":
        return <CheckCircle size={16} />;
      case "shipped":
        return <Truck size={16} />;
      case "cancelled":
        return <XCircle size={16} />;
      default:
        return <Package size={16} />;
    }
  };

  const getPaymentStatus = (status) =>
    paymentStatusLabels[status] || status || "Unknown";

  const openOrderDetails = (order) => {
    setSelectedOrder(order);
    setActionError("");
    setSuccessMessage("");
  };

  const handleCancelOrder = async () => {
    if (!selectedOrder) return;

    const confirmed = window.confirm(
      "Are you sure you want to cancel this order?",
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);
      setActionError("");
      setSuccessMessage("");

      await cancelOrder(selectedOrder.id);

      setSuccessMessage("Your order has been cancelled successfully.");

      await fetchOrders();

      setSelectedOrder((current) => {
        if (!current) return null;

        return {
          ...current,
          status: "cancelled",
        };
      });
    } catch (err) {
      setActionError(getErrorMessage(err, "Unable to cancel this order."));
    } finally {
      setActionLoading(false);
    }
  };

  const handleRetryPayment = async () => {
    if (!selectedOrder) return;

    const failedPayment = getOrderPayments(selectedOrder.id).find(
      (payment) => payment.status === "failed",
    );

    if (!failedPayment) {
      setActionError("Failed payment record not found.");
      return;
    }

    try {
      setActionLoading(true);
      setActionError("");

      const response = await retryMockPayment(failedPayment.id);

      if (!response?.payment) {
        throw new Error("Payment information was not returned.");
      }

      navigate("/mock-payment", {
        state: {
          order: selectedOrder,
          payment: response.payment,
        },
      });
    } catch (err) {
      setActionError(getErrorMessage(err, "Unable to retry payment."));
    } finally {
      setActionLoading(false);
    }
  };

  const stats = [
    {
      label: "Total Orders",
      value: orders.length,
      icon: Package,
      color: "text-orange-500",
      bg: "bg-orange-50",
    },
    {
      label: "Processing",
      value: orders.filter((order) => order.status === "processing").length,
      icon: Clock,
      color: "text-yellow-600",
      bg: "bg-yellow-50",
    },
    {
      label: "Shipped",
      value: orders.filter((order) => order.status === "shipped").length,
      icon: Truck,
      color: "text-blue-500",
      bg: "bg-blue-50",
    },
    {
      label: "Delivered",
      value: orders.filter((order) => order.status === "delivered").length,
      icon: CheckCircle,
      color: "text-green-500",
      bg: "bg-green-50",
    },
  ];

  return (
    <div className="min-h-screen bg-[#faf8f5] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10">
          <div className="mb-3 flex items-center gap-3">
            <Package size={30} className="text-orange-500" />

            <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
              My Orders
            </h1>
          </div>

          <p className="text-gray-500">
            Track your orders and manage your purchases.
          </p>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-gray-100 bg-white p-16 text-center">
            <RefreshCw
              size={35}
              className="mx-auto mb-4 animate-spin text-orange-500"
            />

            <h2 className="text-lg font-semibold text-gray-900">
              Loading your orders...
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Please wait while we fetch your order history.
            </p>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-100 bg-white p-12 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-500">
              <AlertCircle size={30} />
            </div>

            <h2 className="mb-2 text-xl font-bold text-gray-900">
              Unable to Load Orders
            </h2>

            <p className="mb-6 text-gray-500">{error}</p>

            <button
              onClick={fetchOrders}
              className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white transition hover:bg-orange-600"
            >
              <RefreshCw size={17} />
              Try Again
            </button>
          </div>
        ) : (
          <>
            <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-gray-100 bg-white p-5"
                  >
                    <div
                      className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}
                    >
                      <Icon size={21} />
                    </div>

                    <p className="text-2xl font-bold text-gray-900">
                      {stat.value}
                    </p>

                    <p className="mt-1 text-sm text-gray-500">{stat.label}</p>
                  </div>
                );
              })}
            </div>

            <div className="mb-6 rounded-2xl border border-gray-100 bg-white p-4">
              <div className="flex gap-2 overflow-x-auto">
                {filters.map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setActiveFilter(filter)}
                    className={`whitespace-nowrap rounded-xl px-5 py-2.5 text-sm font-semibold transition ${
                      activeFilter === filter
                        ? "bg-orange-500 text-white"
                        : "bg-gray-50 text-gray-600 hover:bg-orange-50 hover:text-orange-500"
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </div>

            {filteredOrders.length > 0 ? (
              <div className="space-y-5">
                {filteredOrders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-7"
                  >
                    <div className="flex flex-col justify-between gap-4 border-b border-gray-100 pb-5 sm:flex-row sm:items-center">
                      <div>
                        <p className="mb-2 text-xs text-gray-400">ORDER ID</p>

                        <h3 className="break-all font-bold text-gray-900">
                          #{order.orderNumber}
                        </h3>

                        <div className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                          <Calendar size={15} />
                          {formatDate(order.createdAt)}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <span
                          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${
                            statusStyles[order.status] ||
                            "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {getStatusIcon(order.status)}
                          {statusLabels[order.status] || order.status}
                        </span>

                        <button
                          onClick={() => openOrderDetails(order)}
                          className="flex items-center gap-2 text-sm font-semibold text-orange-500 hover:text-orange-600"
                        >
                          <Eye size={17} />
                          View Details
                        </button>
                      </div>
                    </div>

                    <div className="space-y-4 py-5">
                      {order.items.map((item) => (
                        <div key={item.id} className="flex items-center gap-4">
                          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gray-100">
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <Package size={25} className="text-gray-400" />
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <h4 className="text-sm font-semibold text-gray-900 sm:text-base">
                              {item.name}
                            </h4>

                            <p className="mt-1 text-sm text-gray-500">
                              Qty: {item.quantity}
                            </p>
                          </div>

                          <p className="whitespace-nowrap font-bold text-gray-900">
                            {formatPrice(item.lineTotal)}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-col justify-between gap-4 border-t border-gray-100 pt-5 sm:flex-row sm:items-center">
                      <div>
                        <p className="text-xs text-gray-400">PAYMENT METHOD</p>

                        <p className="mt-1 font-semibold text-gray-700">
                          {order.paymentMethod === "cod"
                            ? "Cash on Delivery"
                            : "Online Payment"}
                        </p>

                        <p className="mt-1 text-sm text-gray-500">
                          Payment: {getPaymentStatus(order.paymentStatus)}
                        </p>
                      </div>

                      <div className="sm:text-right">
                        <p className="text-xs text-gray-400">TOTAL AMOUNT</p>

                        <p className="mt-1 text-xl font-bold text-orange-500">
                          {formatPrice(order.total)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border border-gray-100 bg-white p-12 text-center">
                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-orange-50">
                  <ShoppingBag size={36} className="text-orange-500" />
                </div>

                <h2 className="mb-3 text-2xl font-bold text-gray-900">
                  {orders.length === 0 ? "No Orders Yet" : "No Orders Found"}
                </h2>

                <p className="mb-7 text-gray-500">
                  {orders.length === 0
                    ? "You haven't placed any orders yet. Start shopping to see your orders here."
                    : "No orders available in this category."}
                </p>

                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-7 py-3 font-semibold text-white transition hover:bg-orange-600"
                >
                  Start Shopping
                  <ArrowRight size={18} />
                </Link>
              </div>
            )}
          </>
        )}

        {selectedOrder && (
          <div
            className="fixed inset-0 z-100 flex items-center justify-center bg-black/50 p-4"
            onClick={() => setSelectedOrder(null)}
          >
            <div
              className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">
                  Order Details
                </h2>

                <button
                  onClick={() => setSelectedOrder(null)}
                  className="text-gray-400 transition hover:text-gray-700"
                  aria-label="Close order details"
                >
                  <X size={23} />
                </button>
              </div>

              <div className="mb-6 rounded-xl bg-orange-50 p-4">
                <p className="mb-1 text-xs text-gray-500">ORDER ID</p>

                <p className="break-all font-bold text-gray-900">
                  #{selectedOrder.orderNumber}
                </p>
              </div>

              <div className="mb-6 space-y-4">
                <div className="flex justify-between gap-3">
                  <span className="text-gray-500">Order Date</span>
                  <span className="font-semibold text-gray-900">
                    {formatDate(selectedOrder.createdAt)}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-gray-500">Order Status</span>
                  <span className="font-semibold text-gray-900">
                    {statusLabels[selectedOrder.status] || selectedOrder.status}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-gray-500">Payment Method</span>
                  <span className="text-right font-semibold text-gray-900">
                    {selectedOrder.paymentMethod === "cod"
                      ? "Cash on Delivery"
                      : "Online Payment"}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-gray-500">Payment Status</span>
                  <span className="font-semibold text-gray-900">
                    {getPaymentStatus(selectedOrder.paymentStatus)}
                  </span>
                </div>
              </div>

              {getOrderPayments(selectedOrder.id).length > 0 && (
                <div className="mb-6 rounded-xl border border-gray-100 p-4">
                  <h3 className="mb-3 font-semibold text-gray-900">
                    Payment History
                  </h3>

                  <div className="space-y-4">
                    {getOrderPayments(selectedOrder.id).map((payment) => (
                      <div
                        key={payment.id}
                        className="flex flex-wrap justify-between gap-2 text-sm"
                      >
                        <div>
                          <p className="font-medium text-gray-800">
                            Payment #{payment.id}
                          </p>

                          <p className="mt-1 break-all text-xs text-gray-500">
                            {payment.transaction_id ||
                              payment.failure_reason ||
                              "Transaction not completed"}
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="font-semibold text-gray-800">
                            {formatPrice(payment.amount)}
                          </p>

                          <p className="mt-1 text-xs capitalize text-gray-500">
                            {getPaymentStatus(payment.status)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mb-6 border-t border-gray-100 pt-5">
                <h3 className="mb-3 flex items-center gap-2 font-bold text-gray-900">
                  <MapPin size={18} className="text-orange-500" />
                  Delivery Address
                </h3>

                <div className="space-y-1 rounded-xl bg-gray-50 p-4 text-sm text-gray-600">
                  <p className="font-semibold text-gray-900">
                    {selectedOrder.customer.fullName}
                  </p>

                  <p>{selectedOrder.customer.address}</p>

                  {selectedOrder.customer.landmark && (
                    <p>{selectedOrder.customer.landmark}</p>
                  )}

                  <p>
                    {selectedOrder.customer.city},{" "}
                    {selectedOrder.customer.state} -{" "}
                    {selectedOrder.customer.pincode}
                  </p>

                  <p>{selectedOrder.customer.phone}</p>

                  {selectedOrder.customer.addressType && (
                    <p className="capitalize">
                      Address Type: {selectedOrder.customer.addressType}
                    </p>
                  )}
                </div>
              </div>

              <h3 className="mb-4 font-bold text-gray-900">Products</h3>

              <div className="mb-6 space-y-4">
                {selectedOrder.items.map((item) => (
                  <div key={item.id} className="flex justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-gray-800">
                        {item.name}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        Quantity: {item.quantity}
                      </p>
                    </div>

                    <p className="whitespace-nowrap text-sm font-semibold text-gray-900">
                      {formatPrice(item.lineTotal)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="space-y-3 border-t border-gray-100 pt-5">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Subtotal</span>
                  <span className="font-medium text-gray-900">
                    {formatPrice(selectedOrder.subtotal)}
                  </span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Delivery Charge</span>
                  <span className="font-medium text-gray-900">
                    {selectedOrder.shippingCharge === 0
                      ? "Free"
                      : formatPrice(selectedOrder.shippingCharge)}
                  </span>
                </div>

                {selectedOrder.discount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Discount</span>
                    <span className="font-medium text-green-600">
                      -{formatPrice(selectedOrder.discount)}
                    </span>
                  </div>
                )}

                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Tax</span>
                  <span className="font-medium text-gray-900">
                    {formatPrice(selectedOrder.taxAmount)}
                  </span>
                </div>

                <div className="flex justify-between border-t border-gray-100 pt-4">
                  <span className="font-bold text-gray-900">Total Amount</span>

                  <span className="text-xl font-bold text-orange-500">
                    {formatPrice(selectedOrder.total)}
                  </span>
                </div>
              </div>

              {successMessage && (
                <p className="mt-5 rounded-lg bg-green-50 p-3 text-sm text-green-700">
                  {successMessage}
                </p>
              )}

              {actionError && (
                <p className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {actionError}
                </p>
              )}

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {["pending", "confirmed"].includes(selectedOrder.status) && (
                  <button
                    disabled={actionLoading}
                    onClick={handleCancelOrder}
                    className="rounded-xl border border-red-200 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                  >
                    {actionLoading ? "Please wait..." : "Cancel Order"}
                  </button>
                )}

                {selectedOrder.paymentMethod === "online" &&
                  selectedOrder.paymentStatus === "failed" &&
                  selectedOrder.status !== "cancelled" && (
                    <button
                      disabled={actionLoading}
                      onClick={handleRetryPayment}
                      className="flex items-center justify-center gap-2 rounded-xl bg-orange-500 py-3 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:opacity-50"
                    >
                      <CreditCard size={17} />
                      Retry Payment
                    </button>
                  )}
              </div>

              <button
                onClick={() => {
                  setSelectedOrder(null);
                  setActionError("");
                  setSuccessMessage("");
                }}
                className="mt-4 w-full rounded-xl bg-gray-900 py-3 font-semibold text-white transition hover:bg-gray-800"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyOrders;
