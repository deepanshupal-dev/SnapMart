import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  ShoppingBag,
  Users,
  Package,
  IndianRupee,
  TrendingUp,
  ArrowUpRight,
  Eye,
  Plus,
  Clock,
  CheckCircle,
  Truck,
  XCircle,
  RefreshCw,
} from "lucide-react";

import api from "../api/axios";

const formatCurrency = (amount) => {
  return `₹${Number(amount || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;
};

const formatDate = (date) => {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "N/A";

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getResults = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;

  return [];
};

const normalizeOrder = (order) => {
  const status = String(order.status || "pending").toLowerCase();

  return {
    id: order.id,
    orderId: order.order_number || order.id,
    customerName:
      order.full_name ||
      order.customer_name ||
      order.user_name ||
      order.customer_email ||
      "Customer",
    customerEmail: order.customer_email || "",
    createdAt: order.created_at,
    status,
    total: Number(order.total_amount || 0),
    paymentStatus: order.payment_status,
    items: (order.items || []).map((item) => ({
      id: item.product_id,
      name: item.product_name || "Unknown Product",
      category: item.category_name || "General",
      price: Number(item.unit_price || 0),
      image: item.product_image || "",
      quantity: Number(item.quantity || 0),
    })),
  };
};

const getSalesChartData = (payments, period) => {
  const now = new Date();
  let buckets = [];

  if (period === "This Week") {
    const today = new Date(now);
    const day = today.getDay();
    const difference = day === 0 ? 6 : day - 1;

    const monday = new Date(today);
    monday.setDate(today.getDate() - difference);
    monday.setHours(0, 0, 0, 0);

    buckets = Array.from({ length: 7 }, (_, index) => {
      const start = new Date(monday);
      start.setDate(monday.getDate() + index);

      const end = new Date(start);
      end.setHours(23, 59, 59, 999);

      return {
        label: start.toLocaleDateString("en-IN", {
          weekday: "short",
        }),
        start,
        end,
        total: 0,
      };
    });
  }

  if (period === "This Month") {
    const year = now.getFullYear();
    const month = now.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const weekCount = Math.ceil(daysInMonth / 7);

    buckets = Array.from({ length: weekCount }, (_, index) => {
      const startDay = index * 7 + 1;
      const endDay = Math.min(startDay + 6, daysInMonth);

      return {
        label: `Week ${index + 1}`,
        start: new Date(year, month, startDay, 0, 0, 0),
        end: new Date(year, month, endDay, 23, 59, 59, 999),
        total: 0,
      };
    });
  }

  if (period === "This Year") {
    const year = now.getFullYear();

    buckets = Array.from({ length: 12 }, (_, index) => ({
      label: new Date(year, index).toLocaleDateString("en-IN", {
        month: "short",
      }),
      start: new Date(year, index, 1, 0, 0, 0),
      end: new Date(year, index + 1, 0, 23, 59, 59, 999),
      total: 0,
    }));
  }

  payments.forEach((payment) => {
    if (payment.status !== "successful") return;

    const paymentDate = new Date(payment.paid_at || payment.created_at);

    if (Number.isNaN(paymentDate.getTime())) return;

    const bucket = buckets.find(
      (item) => paymentDate >= item.start && paymentDate <= item.end,
    );

    if (bucket) {
      bucket.total += Number(payment.amount || 0);
    }
  });

  return buckets;
};

const AdminDashboard = () => {
  const [selectedPeriod, setSelectedPeriod] = useState("This Week");

  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [payments, setPayments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        ordersResponse,
        customersResponse,
        productsResponse,
        paymentsResponse,
      ] = await Promise.all([
        api.get("/orders/admin/"),
        api.get("/orders/admin/customers/"),
        api.get("/products/"),
        api.get("/orders/admin/payments/"),
      ]);

      setOrders(getResults(ordersResponse.data).map(normalizeOrder));

      setCustomers(getResults(customersResponse.data));

      setProducts(getResults(productsResponse.data));

      setPayments(getResults(paymentsResponse.data));
    } catch (err) {
      console.error("Dashboard data loading error:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to load dashboard data. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const successfulPayments = payments.filter(
    (payment) => payment.status === "successful",
  );

  const totalRevenue = successfulPayments.reduce(
    (total, payment) => total + Number(payment.amount || 0),
    0,
  );

  const totalOrders = orders.length;
  const totalCustomers = customers.length;
  const totalProducts = products.length;

  const stats = [
    {
      title: "Total Revenue",
      value: formatCurrency(totalRevenue),
      description: "Successful payments",
      icon: IndianRupee,
      color: "bg-orange-100 text-orange-600",
    },
    {
      title: "Total Orders",
      value: totalOrders.toLocaleString("en-IN"),
      description: "All placed orders",
      icon: ShoppingBag,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Total Customers",
      value: totalCustomers.toLocaleString("en-IN"),
      description: "Registered customers",
      icon: Users,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Total Products",
      value: totalProducts.toLocaleString("en-IN"),
      description: "Store catalog",
      icon: Package,
      color: "bg-purple-100 text-purple-600",
    },
  ];

  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 5);

  const orderSummary = [
    {
      title: "Delivered",
      value: orders.filter((order) => order.status === "delivered").length,
      icon: CheckCircle,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Processing",
      value: orders.filter(
        (order) =>
          order.status === "processing" ||
          order.status === "confirmed" ||
          order.status === "pending",
      ).length,
      icon: Clock,
      color: "bg-yellow-100 text-yellow-600",
    },
    {
      title: "Shipped",
      value: orders.filter((order) => order.status === "shipped").length,
      icon: Truck,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Cancelled",
      value: orders.filter((order) => order.status === "cancelled").length,
      icon: XCircle,
      color: "bg-red-100 text-red-600",
    },
  ];

  const productSales = {};

  orders
    .filter((order) => order.status !== "cancelled")
    .forEach((order) => {
      order.items.forEach((item) => {
        const key = String(item.id ?? item.name);

        if (!productSales[key]) {
          productSales[key] = {
            id: item.id,
            name: item.name,
            category: item.category,
            price: item.price,
            image: item.image,
            sold: 0,
          };
        }

        productSales[key].sold += item.quantity;
      });
    });

  const topProducts = Object.values(productSales)
    .sort((a, b) => b.sold - a.sold)
    .slice(0, 3);

  const chartData = getSalesChartData(payments, selectedPeriod);

  const chartTotal = chartData.reduce((total, item) => total + item.total, 0);

  const maxSales = Math.max(...chartData.map((item) => item.total), 1);

  const getDisplayStatus = (status) => {
    if (!status) return "Pending";

    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "delivered":
        return "bg-green-100 text-green-700";

      case "processing":
      case "confirmed":
      case "pending":
        return "bg-yellow-100 text-yellow-700";

      case "shipped":
        return "bg-blue-100 text-blue-700";

      case "cancelled":
        return "bg-red-100 text-red-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-100 items-center justify-center">
        <div className="flex items-center gap-3 text-gray-500">
          <RefreshCw className="animate-spin" size={22} />
          <span>Loading dashboard data...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="m-6 rounded-xl border border-red-200 bg-red-50 p-6">
        <p className="font-semibold text-red-700">Dashboard Error</p>

        <p className="mt-2 text-sm text-red-600">{error}</p>

        <button
          onClick={fetchDashboardData}
          className="mt-4 rounded-lg bg-orange-500 px-5 py-2 text-sm font-semibold text-white hover:bg-orange-600"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 md:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-1 text-sm font-medium text-orange-600">Overview</p>

          <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
            Admin Dashboard
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Welcome back! Here's what's happening with your store.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-orange-500"
          >
            <option>This Week</option>
            <option>This Month</option>
            <option>This Year</option>
          </select>

          <Link
            to="/admin/products"
            className="flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
          >
            <Plus size={18} />
            Add Product
          </Link>
        </div>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="mb-5 flex items-center justify-between">
                <div className={`rounded-xl p-3 ${item.color}`}>
                  <Icon size={23} />
                </div>

                <span className="text-xs font-medium text-gray-400">
                  Live Data
                </span>
              </div>

              <p className="text-sm text-gray-500">{item.title}</p>

              <h2 className="mt-1 text-2xl font-bold text-gray-900">
                {item.value}
              </h2>

              <p className="mt-1 text-xs text-gray-400">{item.description}</p>
            </div>
          );
        })}
      </div>

      <div className="mb-8 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm xl:col-span-2">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Sales Overview
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Successful payment performance
              </p>
            </div>

            <TrendingUp className="text-green-500" size={23} />
          </div>

          <div className="mb-5 flex items-end gap-2">
            <h3 className="text-3xl font-bold text-gray-900">
              {formatCurrency(chartTotal)}
            </h3>

            <span className="mb-1 text-xs font-medium text-gray-400">
              {selectedPeriod}
            </span>
          </div>

          <div className="flex h-56 items-end justify-between gap-2 border-b border-gray-100 pb-2 sm:gap-4">
            {chartData.map((item) => (
              <div
                key={item.label}
                className="group flex h-full flex-1 flex-col justify-end"
                title={`${item.label}: ${formatCurrency(item.total)}`}
              >
                <div
                  style={{
                    height: `${(item.total / maxSales) * 100}%`,
                    minHeight: item.total > 0 ? "5px" : "0px",
                  }}
                  className="w-full rounded-t-md bg-orange-400 transition hover:bg-orange-500"
                />
              </div>
            ))}
          </div>

          <div className="mt-3 flex justify-between gap-2 text-xs text-gray-400 sm:text-sm">
            {chartData.map((item) => (
              <span key={item.label}>{item.label}</span>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900">Order Summary</h2>

          <p className="mt-1 text-sm text-gray-500">Current order status</p>

          <div className="mt-7 space-y-6">
            {orderSummary.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className={`rounded-lg p-2 ${item.color}`}>
                      <Icon size={20} />
                    </div>

                    <span className="text-sm font-medium text-gray-600">
                      {item.title}
                    </span>
                  </div>

                  <span className="font-bold text-gray-900">{item.value}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mb-8 rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Recent Orders</h2>

            <p className="mt-1 text-sm text-gray-500">Latest customer orders</p>
          </div>

          <Link
            to="/admin/orders"
            className="flex items-center gap-2 text-sm font-semibold text-orange-600 hover:text-orange-700"
          >
            View All Orders
            <ArrowUpRight size={17} />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-175 text-left">
            <thead className="bg-gray-50 text-sm text-gray-500">
              <tr>
                <th className="px-5 py-4 font-medium">Order ID</th>
                <th className="px-5 py-4 font-medium">Customer</th>
                <th className="px-5 py-4 font-medium">Date</th>
                <th className="px-5 py-4 font-medium">Amount</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 font-medium">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {recentOrders.map((order) => (
                <tr key={order.id} className="transition hover:bg-gray-50">
                  <td className="px-5 py-4 text-sm font-semibold text-gray-900">
                    #{order.orderId}
                  </td>

                  <td className="px-5 py-4 text-sm text-gray-600">
                    {order.customerName}
                  </td>

                  <td className="px-5 py-4 text-sm text-gray-500">
                    {formatDate(order.createdAt)}
                  </td>

                  <td className="px-5 py-4 text-sm font-semibold text-gray-900">
                    {formatCurrency(order.total)}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                        order.status,
                      )}`}
                    >
                      {getDisplayStatus(order.status)}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <Link
                      to="/admin/orders"
                      className="inline-flex rounded-lg p-2 text-gray-500 transition hover:bg-orange-50 hover:text-orange-600"
                      title="View Orders"
                    >
                      <Eye size={18} />
                    </Link>
                  </td>
                </tr>
              ))}

              {recentOrders.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-5 py-12 text-center">
                    <ShoppingBag
                      size={36}
                      className="mx-auto mb-3 text-gray-300"
                    />

                    <p className="font-semibold text-gray-700">No Orders Yet</p>

                    <p className="mt-1 text-sm text-gray-400">
                      Customer orders will appear here after checkout.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 p-5">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Top Selling Products
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Your most popular products
            </p>
          </div>

          <Link
            to="/admin/products"
            className="text-sm font-semibold text-orange-600 hover:text-orange-700"
          >
            View All
          </Link>
        </div>

        <div className="divide-y divide-gray-100">
          {topProducts.map((product) => (
            <div
              key={product.id ?? product.name}
              className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-4">
                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-14 w-14 rounded-lg object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-gray-100">
                    <Package className="text-gray-400" />
                  </div>
                )}

                <div>
                  <h3 className="text-sm font-semibold text-gray-900">
                    {product.name}
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    {product.category}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-8 sm:justify-end">
                <div>
                  <p className="text-xs text-gray-400">Price</p>

                  <p className="mt-1 text-sm font-semibold text-gray-900">
                    {formatCurrency(product.price)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-400">Units Sold</p>

                  <p className="mt-1 text-sm font-semibold text-gray-900">
                    {product.sold}
                  </p>
                </div>
              </div>
            </div>
          ))}

          {topProducts.length === 0 && (
            <div className="px-5 py-12 text-center">
              <Package size={36} className="mx-auto mb-3 text-gray-300" />

              <p className="font-semibold text-gray-700">No Sales Data Yet</p>

              <p className="mt-1 text-sm text-gray-400">
                Top-selling products will appear after customers place orders.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
