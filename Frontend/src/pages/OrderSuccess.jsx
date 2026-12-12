import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import {
  CheckCircle,
  Package,
  Truck,
  ShoppingBag,
  ArrowRight,
  Calendar,
  CreditCard,
  Tag,
  Receipt,
  LoaderCircle,
  MapPin,
  ShieldCheck,
} from "lucide-react";

import { getOrder } from "../api/orderApi";

const OrderSuccess = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const navigationOrder = location.state?.order || null;

  const [order, setOrder] = useState(navigationOrder);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const orderId = navigationOrder?.backendId || navigationOrder?.id || null;

  useEffect(() => {
    let isMounted = true;

    const loadOrder = async () => {
      if (!orderId || navigationOrder?.items?.length) return;

      try {
        setLoading(true);
        setError("");

        const response = await getOrder(orderId);

        if (isMounted) {
          setOrder(response.data || response);
        }
      } catch (err) {
        console.error("Error loading order:", err);

        if (isMounted) {
          setError(
            err.response?.data?.detail ||
              "Unable to load order details. Please try again.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadOrder();

    return () => {
      isMounted = false;
    };
  }, [orderId, navigationOrder]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#faf8f5] px-4">
        <div className="text-center">
          <LoaderCircle
            size={42}
            className="mx-auto animate-spin text-orange-500"
          />

          <p className="mt-4 font-medium text-gray-600">
            Loading your order details...
          </p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#faf8f5] px-4">
        <div className="w-full max-w-md rounded-3xl border border-gray-100 bg-white p-10 text-center shadow-sm">
          <Package size={55} className="mx-auto mb-5 text-orange-500" />

          <h1 className="mb-3 text-2xl font-bold text-gray-900">
            Order Details Unavailable
          </h1>

          <p className="mb-7 text-gray-500">
            {error ||
              "We couldn't find your order. Please check your orders from your account."}
          </p>

          <Link
            to="/products"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-7 py-3 font-semibold text-white transition hover:bg-orange-600"
          >
            Explore Products
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    );
  }

  const isBackendOrder = Boolean(order.order_number);

  const customerName =
    order.customer?.fullName ||
    order.full_name ||
    order.customerDetails?.fullName ||
    order.fullName ||
    "Customer";

  const orderNumber =
    order.order_number || order.orderNumber || order.orderId || "N/A";

  const currencySymbol = order.currencySymbol || "₹";

  const formatCurrency = (amount) => {
    return `${currencySymbol}${Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })}`;
  };

  const rawPaymentMethod = order.payment_method || order.paymentMethod || "cod";

  const paymentMethod =
    rawPaymentMethod.toLowerCase() === "online"
      ? "Online Payment"
      : rawPaymentMethod.toLowerCase() === "cod"
        ? "Cash on Delivery"
        : rawPaymentMethod;

  const paymentStatus = (
    order.payment_status ||
    order.paymentStatus ||
    "pending"
  ).toLowerCase();

  const orderStatus = (order.status || "pending").toLowerCase();

  const orderDateValue = order.created_at || order.createdAt;

  const orderDate = orderDateValue
    ? new Date(orderDateValue).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Not available";

  const deliveryValue = order.estimatedDelivery;

  const estimatedDelivery = deliveryValue
    ? /^\d+$/.test(String(deliveryValue).trim())
      ? `${deliveryValue} Business Days`
      : deliveryValue
    : "3–5 Business Days";

  const items = Array.isArray(order.items) ? order.items : [];

  const subtotal = Number(order.subtotal || 0);

  const deliveryCharge = Number(
    order.shipping_charge ?? order.deliveryCharge ?? 0,
  );

  const discount = Number(order.discount || 0);
  const taxAmount = Number(order.tax_amount ?? order.taxAmount ?? 0);

  const total = Number(
    order.total_amount ??
      order.total ??
      subtotal + deliveryCharge + taxAmount - discount,
  );

  const address = order.customer || {
    fullName: order.full_name,
    phone: order.phone_number,
    address: order.address_line,
    landmark: order.landmark,
    city: order.city,
    state: order.state,
    pincode: order.pincode,
    addressType: order.address_type,
  };

  const getItemName = (item) => item.product_name || item.name || "Product";

  const getItemImage = (item) => item.product_image || item.image || "";

  const getItemPrice = (item) => Number(item.unit_price ?? item.price ?? 0);

  const getItemTotal = (item) =>
    Number(item.line_total ?? getItemPrice(item) * Number(item.quantity || 1));

  const statusLabels = {
    pending: "Order Placed",
    confirmed: "Order Confirmed",
    processing: "Processing",
    shipped: "Shipped",
    delivered: "Delivered",
    cancelled: "Cancelled",
  };

  const currentStatus = statusLabels[orderStatus] || "Order Placed";

  const isCancelled = orderStatus === "cancelled";
  const isDelivered = orderStatus === "delivered";

  const progressSteps = [
    {
      status: "pending",
      title: "Order Placed",
      description: "Your order has been received successfully.",
      icon: CheckCircle,
    },
    {
      status: "processing",
      title: "Preparing Your Order",
      description: "Your items will be packed and prepared for shipping.",
      icon: Package,
    },
    {
      status: "shipped",
      title: "Shipped",
      description: "Your package is on its way.",
      icon: Truck,
    },
    {
      status: "delivered",
      title: "Delivered",
      description: "Your order has been delivered successfully.",
      icon: MapPin,
    },
  ];

  const statusOrder = [
    "pending",
    "confirmed",
    "processing",
    "shipped",
    "delivered",
  ];

  const currentStatusIndex = statusOrder.indexOf(orderStatus);

  const isStepCompleted = (stepStatus) => {
    if (isCancelled) return false;

    const stepIndex = statusOrder.indexOf(stepStatus);

    return currentStatusIndex >= stepIndex;
  };

  return (
    <div className="min-h-screen bg-[#faf8f5] px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 rounded-3xl border border-gray-100 bg-white p-8 text-center shadow-sm sm:p-12">
          <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-green-50">
            <CheckCircle size={55} className="text-green-500" />
          </div>

          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-green-600">
            {isCancelled ? "Order Cancelled" : "Order Received"}
          </p>

          <h1 className="mb-4 text-3xl font-bold text-gray-900 sm:text-4xl">
            Thank You, {customerName.split(" ")[0]}!
          </h1>

          <p className="mx-auto max-w-lg leading-relaxed text-gray-500">
            {isCancelled
              ? "This order has been cancelled."
              : "Your order has been successfully saved. You can track its progress from your account."}
          </p>

          <div className="mt-7 inline-flex items-center gap-2 rounded-xl bg-green-50 px-5 py-3 text-green-700">
            <Package size={20} />

            <span className="text-sm font-semibold">Order #{orderNumber}</span>
          </div>

          <div className="mt-4">
            <span
              className={`inline-flex rounded-full px-4 py-2 text-xs font-semibold ${
                isCancelled
                  ? "bg-red-50 text-red-600"
                  : isDelivered
                    ? "bg-green-50 text-green-700"
                    : "bg-orange-50 text-orange-600"
              }`}
            >
              {currentStatus}
            </span>
          </div>
        </div>

        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-gray-100 bg-white p-5">
            <div className="mb-3 flex items-center gap-3">
              <Calendar size={20} className="text-orange-500" />

              <p className="text-sm text-gray-500">Order Date</p>
            </div>

            <p className="font-bold text-gray-900">{orderDate}</p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5">
            <div className="mb-3 flex items-center gap-3">
              <Truck size={20} className="text-orange-500" />

              <p className="text-sm text-gray-500">Estimated Delivery</p>
            </div>

            <p className="font-bold text-gray-900">{estimatedDelivery}</p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5">
            <div className="mb-3 flex items-center gap-3">
              <CreditCard size={20} className="text-orange-500" />

              <p className="text-sm text-gray-500">Payment Method</p>
            </div>

            <p className="font-bold text-gray-900">{paymentMethod}</p>
          </div>
        </div>

        <div className="mb-8 rounded-2xl border border-gray-100 bg-white p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <Receipt size={22} className="text-orange-500" />

            <h2 className="text-xl font-bold text-gray-900">Order Summary</h2>
          </div>

          <div className="space-y-5">
            {items.map((item, index) => (
              <div
                key={item.id || index}
                className="flex items-center justify-between gap-4 border-b border-gray-100 pb-5"
              >
                <div className="flex min-w-0 items-center gap-4">
                  {getItemImage(item) && (
                    <img
                      src={getItemImage(item)}
                      alt={getItemName(item)}
                      className="h-16 w-16 shrink-0 rounded-xl bg-gray-50 object-cover"
                    />
                  )}

                  <div className="min-w-0">
                    <h3 className="wrap-break-word font-semibold text-gray-900">
                      {getItemName(item)}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      Quantity: {item.quantity || 1}
                    </p>
                  </div>
                </div>

                <p className="whitespace-nowrap font-bold text-gray-900">
                  {formatCurrency(getItemTotal(item))}
                </p>
              </div>
            ))}

            {items.length === 0 && (
              <p className="text-sm text-gray-500">
                No product details available.
              </p>
            )}
          </div>

          <div className="mt-2 space-y-4 border-t border-gray-100 pt-6">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>

              <span className="font-medium text-gray-900">
                {formatCurrency(subtotal)}
              </span>
            </div>

            {discount > 0 && (
              <div className="flex justify-between text-green-600">
                <span className="flex items-center gap-2">
                  <Tag size={16} />
                  Discount
                </span>

                <span className="font-medium">-{formatCurrency(discount)}</span>
              </div>
            )}

            <div className="flex justify-between text-gray-600">
              <span>Delivery Charge</span>

              <span
                className={`font-medium ${
                  deliveryCharge === 0 ? "text-green-600" : "text-gray-900"
                }`}
              >
                {deliveryCharge === 0 ? "Free" : formatCurrency(deliveryCharge)}
              </span>
            </div>

            <div className="flex justify-between text-gray-600">
              <span>Tax</span>

              <span className="font-medium text-gray-900">
                {formatCurrency(taxAmount)}
              </span>
            </div>

            <div className="flex items-center justify-between border-t border-gray-100 pt-5">
              <div>
                <span className="text-lg font-bold text-gray-900">
                  Total Amount
                </span>

                <p className="mt-1 text-xs text-gray-400">
                  Including applicable charges
                </p>
              </div>

              <span className="text-2xl font-bold text-orange-500">
                {formatCurrency(total)}
              </span>
            </div>
          </div>
        </div>

        <div className="mb-8 rounded-2xl border border-gray-100 bg-white p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <MapPin size={22} className="text-orange-500" />

            <h2 className="text-xl font-bold text-gray-900">
              Delivery Address
            </h2>
          </div>

          <div className="space-y-2 text-sm text-gray-600">
            <p className="font-semibold text-gray-900">
              {address.fullName || "Customer"}
            </p>

            <p>{address.address || "Address unavailable"}</p>

            {address.landmark && <p>{address.landmark}</p>}

            <p>
              {[address.city, address.state, address.pincode]
                .filter(Boolean)
                .join(", ")}
            </p>

            {address.phone && <p>Phone: {address.phone}</p>}
          </div>
        </div>

        <div className="mb-8 rounded-2xl border border-gray-100 bg-white p-6 sm:p-8">
          <h2 className="mb-7 text-xl font-bold text-gray-900">
            Order Progress
          </h2>

          {isCancelled ? (
            <div className="rounded-xl bg-red-50 p-5">
              <p className="font-semibold text-red-600">
                This order has been cancelled.
              </p>
            </div>
          ) : (
            <div className="space-y-7">
              {progressSteps.map((step) => {
                const Icon = step.icon;
                const completed = isStepCompleted(step.status);

                return (
                  <div key={step.status} className="flex gap-4">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                        completed
                          ? "bg-green-100 text-green-600"
                          : "bg-gray-100 text-gray-400"
                      }`}
                    >
                      <Icon size={21} />
                    </div>

                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {step.title}
                      </h3>

                      <p className="mt-1 text-sm text-gray-500">
                        {step.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="mb-8 flex items-center gap-3 rounded-xl border border-green-100 bg-green-50 p-4">
          <ShieldCheck size={22} className="shrink-0 text-green-600" />

          <div>
            <p className="text-sm font-semibold text-green-800">
              Payment Status: {paymentStatus.toUpperCase()}
            </p>

            <p className="mt-1 text-xs text-green-700">
              {paymentStatus === "paid"
                ? "Your payment has been received."
                : paymentMethod === "Cash on Delivery"
                  ? "Payment will be collected when your order is delivered."
                  : "Payment is pending. Online payment gateway integration is not active yet."}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row">
          <Link
            to="/products"
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-orange-500 py-4 font-semibold text-white transition hover:bg-orange-600"
          >
            <ShoppingBag size={19} />
            Continue Shopping
          </Link>

          <Link
            to="/"
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white py-4 font-semibold text-gray-800 transition hover:border-orange-400"
          >
            Back to Home
            <ArrowRight size={19} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccess;
