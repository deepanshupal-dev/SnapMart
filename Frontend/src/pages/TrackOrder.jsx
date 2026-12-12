import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Package,
  CheckCircle2,
  Truck,
  MapPin,
  Clock,
  ShoppingBag,
  CalendarDays,
  ArrowRight,
  PackageCheck,
  RefreshCw,
} from "lucide-react";

import { getOrders, getOrderTracking } from "../api/orderApi";

const formatDate = (date) => {
  if (!date) return "N/A";

  return new Date(date).toLocaleString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));
};

const statusLabels = {
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const TrackOrder = () => {
  const [orderId, setOrderId] = useState("");
  const [order, setOrder] = useState(null);
  const [trackingHistory, setTrackingHistory] = useState([]);

  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");
      setOrder(null);
      setTrackingHistory([]);
      setSearched(false);

      const response = await getOrders();

      const orders = Array.isArray(response)
        ? response
        : response.results || [];

      const foundOrder = orders.find(
        (item) =>
          String(item.order_number).toLowerCase() ===
          orderId.trim().toLowerCase(),
      );

      if (!foundOrder) {
        setSearched(true);
        return;
      }

      const trackingResponse = await getOrderTracking(foundOrder.id);

      setOrder(foundOrder);
      setTrackingHistory(trackingResponse.tracking_history || []);

      setSearched(true);
    } catch (err) {
      console.error("Order tracking error:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to track your order. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const currentStatus = order?.status;

  const deliveryAddress = order
    ? [
        order.address_line,
        order.landmark,
        order.city,
        order.state,
        order.pincode,
      ]
        .filter(Boolean)
        .join(", ")
    : "";

  return (
    <div className="min-h-screen bg-[#faf8f5]">
      <section className="bg-gray-900 px-5 py-20 text-white">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm text-orange-400">
            <Truck size={17} />
            Order Tracking
          </div>

          <h1 className="mb-5 text-4xl font-bold sm:text-5xl">
            Track Your <span className="text-orange-400">Order</span>
          </h1>

          <p className="mx-auto mb-9 max-w-2xl text-gray-300">
            Enter your order ID below to check your order status and delivery
            progress.
          </p>

          <form
            onSubmit={handleSearch}
            className="mx-auto flex max-w-2xl flex-col gap-3 sm:flex-row"
          >
            <div className="relative flex-1">
              <Package
                size={20}
                className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={orderId}
                onChange={(e) => {
                  setOrderId(e.target.value);
                  setSearched(false);
                  setOrder(null);
                  setError("");
                }}
                placeholder="Enter your Order ID"
                required
                className="w-full rounded-xl bg-white py-4 pl-14 pr-5 text-gray-800 outline-none focus:ring-2 focus:ring-orange-400"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-8 py-4 font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <RefreshCw size={19} className="animate-spin" />
              ) : (
                <Search size={19} />
              )}

              {loading ? "Tracking..." : "Track Order"}
            </button>
          </form>

          <p className="mt-4 text-xs text-gray-400">
            Enter the Order ID available in your order details.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-5 py-16 md:px-8">
        {error && (
          <div className="rounded-2xl border border-red-100 bg-red-50 p-5 text-center text-sm text-red-600">
            {error}
          </div>
        )}

        {searched && !order && !error && (
          <div className="rounded-2xl border border-gray-100 bg-white p-10 text-center">
            <Package size={42} className="mx-auto mb-4 text-gray-300" />

            <h2 className="mb-2 text-xl font-bold text-gray-900">
              Order Not Found
            </h2>

            <p className="text-sm text-gray-500">
              Please check your Order ID. Make sure you are logged in with the
              account used to place this order.
            </p>
          </div>
        )}

        {order && (
          <div className="space-y-7">
            <div className="rounded-2xl border border-gray-100 bg-white p-6 sm:p-8">
              <div className="flex flex-col justify-between gap-5 sm:flex-row">
                <div>
                  <p className="mb-2 text-sm text-gray-500">Order ID</p>

                  <h2 className="text-xl font-bold text-gray-900">
                    {order.order_number}
                  </h2>

                  <p className="mt-2 text-sm text-gray-500">
                    Placed on {formatDate(order.created_at)}
                  </p>
                </div>

                <div>
                  <span className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-4 py-2 text-sm font-semibold text-orange-600">
                    <Truck size={16} />
                    {statusLabels[currentStatus] || currentStatus}
                  </span>
                </div>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-5 border-t border-gray-100 pt-7 sm:grid-cols-2">
                <div>
                  <div className="mb-2 flex items-center gap-2 text-gray-400">
                    <CalendarDays size={17} />
                    <span className="text-xs">Order Date</span>
                  </div>

                  <p className="text-sm font-semibold text-gray-800">
                    {formatDate(order.created_at)}
                  </p>
                </div>

                <div>
                  <div className="mb-2 flex items-center gap-2 text-gray-400">
                    <ShoppingBag size={17} />
                    <span className="text-xs">Total Amount</span>
                  </div>

                  <p className="text-sm font-semibold text-gray-800">
                    {formatCurrency(order.total_amount)}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-6 sm:p-8">
              <h2 className="mb-8 text-xl font-bold text-gray-900">
                Order Tracking Progress
              </h2>

              {trackingHistory.length === 0 ? (
                <p className="text-sm text-gray-500">
                  No tracking updates are available yet.
                </p>
              ) : (
                <div className="space-y-0">
                  {trackingHistory.map((step, index) => {
                    const isLatest = index === trackingHistory.length - 1;

                    return (
                      <div key={step.id} className="relative flex gap-5">
                        <div className="flex flex-col items-center">
                          <div
                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                              isLatest
                                ? "bg-green-100 text-green-600"
                                : "bg-orange-50 text-orange-500"
                            }`}
                          >
                            {isLatest ? (
                              <CheckCircle2 size={22} />
                            ) : (
                              <PackageCheck size={22} />
                            )}
                          </div>

                          {index !== trackingHistory.length - 1 && (
                            <div className="h-14 w-0.5 bg-green-200" />
                          )}
                        </div>

                        <div className="pb-8">
                          <h3 className="font-bold text-gray-900">
                            {step.title}
                          </h3>

                          <p className="mt-1 text-sm text-gray-500">
                            {step.description}
                          </p>

                          {step.location && (
                            <p className="mt-2 flex items-center gap-1 text-xs text-gray-500">
                              <MapPin size={13} />
                              {step.location}
                            </p>
                          )}

                          <p className="mt-2 text-xs text-gray-400">
                            {formatDate(step.created_at)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-6 sm:p-8">
              <div className="mb-6 flex items-center gap-3">
                <MapPin size={22} className="text-orange-500" />

                <h2 className="text-xl font-bold text-gray-900">
                  Delivery Information
                </h2>
              </div>

              <p className="font-semibold text-gray-800">{order.full_name}</p>

              <p className="mt-2 text-sm text-gray-500">
                {deliveryAddress || "Address not available"}
              </p>

              {order.phone_number && (
                <p className="mt-2 text-sm text-gray-500">
                  Phone: {order.phone_number}
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-6 sm:p-8">
              <h2 className="mb-6 text-xl font-bold text-gray-900">
                Order Items
              </h2>

              <div className="space-y-5">
                {(order.items || []).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-4 border-b border-gray-100 pb-5 last:border-0 last:pb-0"
                  >
                    <div>
                      <h3 className="text-sm font-semibold text-gray-800">
                        {item.product_name}
                      </h3>

                      <p className="mt-1 text-sm text-gray-500">
                        Quantity: {item.quantity}
                      </p>
                    </div>

                    <p className="text-sm font-bold text-gray-900">
                      {formatCurrency(item.line_total)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {!order && (
          <div className="mt-10 text-center">
            <p className="mb-4 text-sm text-gray-500">
              Need help with your order?
            </p>

            <Link
              to="/contact"
              className="inline-flex items-center gap-2 font-semibold text-orange-500 transition hover:text-orange-600"
            >
              Contact Support
              <ArrowRight size={17} />
            </Link>
          </div>
        )}
      </section>
    </div>
  );
};

export default TrackOrder;
