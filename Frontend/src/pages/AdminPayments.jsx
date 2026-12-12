import { useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  CreditCard,
  IndianRupee,
  CheckCircle,
  Clock,
  XCircle,
  RotateCcw,
  Eye,
  X,
} from "lucide-react";

import { getAdminPayments, refundMockPayment } from "../api/orderApi";

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));

const formatDate = (date) => {
  if (!date) return "N/A";

  return new Date(date).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const statusStyles = {
  pending: "bg-amber-50 text-amber-700",
  processing: "bg-blue-50 text-blue-700",
  successful: "bg-green-50 text-green-700",
  failed: "bg-red-50 text-red-700",
  refund_pending: "bg-amber-50 text-amber-700",
  partially_refunded: "bg-purple-50 text-purple-700",
  refunded: "bg-purple-100 text-purple-800",
};

const AdminPayments = () => {
  const [payments, setPayments] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [error, setError] = useState("");

  const fetchPayments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAdminPayments();

      const paymentList = Array.isArray(response)
        ? response
        : response.results || [];

      setPayments(paymentList);

      setSelectedPayment((current) => {
        if (!current) return null;

        return paymentList.find((payment) => payment.id === current.id) || null;
      });
    } catch (err) {
      console.error("Admin payments error:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data?.detail ||
          err.response?.data?.error ||
          "Unable to load payments.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const handleRefundPayment = async (payment) => {
    if (payment.status !== "successful") return;

    const enteredAmount = window.prompt(
      `Enter refund amount. Maximum: ${formatCurrency(payment.amount)}`,
      String(payment.amount),
    );

    if (enteredAmount === null) return;

    const refundAmount = Number(enteredAmount);

    if (
      !Number.isFinite(refundAmount) ||
      refundAmount <= 0 ||
      refundAmount > Number(payment.amount)
    ) {
      alert("Please enter a valid refund amount.");
      return;
    }

    const confirmed = window.confirm(
      `Confirm demo refund of ${formatCurrency(refundAmount)}?\n\nNo real money will be transferred.`,
    );

    if (!confirmed) return;

    try {
      setActionLoading(payment.id);

      const response = await refundMockPayment(
        payment.id,
        "success",
        refundAmount,
      );

      await fetchPayments();

      alert(response.message || "Demo refund processed successfully.");
    } catch (err) {
      console.error("Refund error:", err);

      alert(
        err.response?.data?.message ||
          err.response?.data?.detail ||
          err.response?.data?.error ||
          "Unable to process refund.",
      );
    } finally {
      setActionLoading(null);
    }
  };

  const filteredPayments = useMemo(() => {
    return payments.filter((payment) => {
      const query = search.toLowerCase();

      const matchesSearch =
        String(payment.id).includes(query) ||
        String(payment.order_number || "")
          .toLowerCase()
          .includes(query) ||
        String(payment.transaction_id || "")
          .toLowerCase()
          .includes(query) ||
        String(payment.gateway || "")
          .toLowerCase()
          .includes(query);

      const matchesStatus =
        selectedStatus === "all" || payment.status === selectedStatus;

      return matchesSearch && matchesStatus;
    });
  }, [payments, search, selectedStatus]);

  const stats = useMemo(() => {
    const successfulPayments = payments.filter(
      (payment) => payment.status === "successful",
    );

    return {
      total: payments.length,

      successful: successfulPayments.length,

      pending: payments.filter(
        (payment) =>
          payment.status === "pending" || payment.status === "processing",
      ).length,

      failed: payments.filter((payment) => payment.status === "failed").length,

      refunded: payments.filter(
        (payment) =>
          payment.status === "refunded" ||
          payment.status === "partially_refunded",
      ).length,

      revenue: successfulPayments.reduce(
        (total, payment) => total + Number(payment.amount || 0),
        0,
      ),
    };
  }, [payments]);

  const statCards = [
    {
      title: "Total Payments",
      value: stats.total,
      icon: CreditCard,
      color: "bg-orange-50 text-orange-600",
    },
    {
      title: "Successful",
      value: stats.successful,
      icon: CheckCircle,
      color: "bg-green-50 text-green-600",
    },
    {
      title: "Pending",
      value: stats.pending,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "Failed",
      value: stats.failed,
      icon: XCircle,
      color: "bg-red-50 text-red-600",
    },
  ];

  return (
    <div className="space-y-6 p-5 md:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Payments</h1>

          <p className="mt-1 text-sm text-gray-500">
            View and monitor all customer payment transactions.
          </p>
        </div>

        <button
          onClick={fetchPayments}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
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

                <div className={`rounded-xl p-3 ${card.color}`}>
                  <Icon size={22} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-green-50 p-3 text-green-600">
            <IndianRupee size={22} />
          </div>

          <div>
            <p className="text-sm text-gray-500">Successful Payment Revenue</p>

            <h2 className="text-2xl font-bold text-gray-900">
              {formatCurrency(stats.revenue)}
            </h2>
          </div>
        </div>

        <p className="mt-3 text-xs text-gray-400">
          Calculated from successful online payments only.
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Payment Transactions
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {filteredPayments.length} transactions found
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
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search payment..."
                className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-orange-500 sm:w-64"
              />
            </div>

            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-orange-500"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="processing">Processing</option>
              <option value="successful">Successful</option>
              <option value="failed">Failed</option>
              <option value="refund_pending">Refund Pending</option>
              <option value="partially_refunded">Partially Refunded</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="m-5 rounded-lg bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {loading ? (
          <div className="py-16 text-center text-sm text-gray-500">
            Loading payments...
          </div>
        ) : filteredPayments.length === 0 ? (
          <div className="py-16 text-center">
            <CreditCard className="mx-auto mb-3 text-gray-300" size={42} />

            <h3 className="font-semibold text-gray-800">No payments found</h3>

            <p className="mt-1 text-sm text-gray-500">
              Payment transactions will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-237.5 text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">Payment ID</th>
                  <th className="px-5 py-4">Order</th>
                  <th className="px-5 py-4">Method</th>
                  <th className="px-5 py-4">Gateway</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredPayments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4 font-semibold text-gray-800">
                      #{payment.id}
                    </td>

                    <td className="px-5 py-4 text-gray-700">
                      {payment.order_number || `#${payment.order}`}
                    </td>

                    <td className="px-5 py-4 capitalize text-gray-600">
                      {payment.payment_method || "N/A"}
                    </td>

                    <td className="px-5 py-4 capitalize text-gray-600">
                      {payment.gateway || "N/A"}
                    </td>

                    <td className="px-5 py-4 font-semibold text-gray-800">
                      {formatCurrency(payment.amount)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          statusStyles[payment.status] ||
                          "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {payment.status.replaceAll("_", " ")}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-gray-500">
                      {formatDate(payment.created_at)}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setSelectedPayment(payment)}
                          className="rounded-lg p-2 text-orange-600 transition hover:bg-orange-50"
                          title="View payment"
                        >
                          <Eye size={18} />
                        </button>

                        {payment.status === "successful" && (
                          <button
                            onClick={() => handleRefundPayment(payment)}
                            disabled={actionLoading === payment.id}
                            className="flex items-center gap-1 rounded-lg bg-purple-50 px-3 py-2 text-xs font-semibold text-purple-700 transition hover:bg-purple-100 disabled:opacity-50"
                            title="Process demo refund"
                          >
                            <RotateCcw size={14} />

                            {actionLoading === payment.id
                              ? "Processing..."
                              : "Refund"}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedPayment && (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Payment Details
                </h2>

                <p className="text-sm text-gray-500">
                  Transaction #{selectedPayment.id}
                </p>
              </div>

              <button
                onClick={() => setSelectedPayment(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div className="flex items-center justify-between rounded-xl bg-gray-50 p-4">
                <span className="text-sm text-gray-500">Payment Amount</span>

                <span className="text-xl font-bold text-gray-900">
                  {formatCurrency(selectedPayment.amount)}
                </span>
              </div>

              {[
                ["Payment ID", selectedPayment.id],
                ["Order ID", selectedPayment.order],
                ["Order Number", selectedPayment.order_number],
                ["Payment Method", selectedPayment.payment_method],
                ["Gateway", selectedPayment.gateway],
                ["Status", selectedPayment.status],
                ["Gateway Order ID", selectedPayment.gateway_order_id],
                ["Transaction ID", selectedPayment.transaction_id],
                ["Failure Reason", selectedPayment.failure_reason],
                [
                  "Refund Amount",
                  formatCurrency(selectedPayment.refund_amount),
                ],
                ["Refund Reference", selectedPayment.refund_reference],
                ["Created At", formatDate(selectedPayment.created_at)],
                ["Paid At", formatDate(selectedPayment.paid_at)],
                ["Refunded At", formatDate(selectedPayment.refunded_at)],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex flex-col justify-between gap-1 border-b border-gray-100 pb-3 sm:flex-row"
                >
                  <span className="text-sm text-gray-500">{label}</span>

                  <span className="wrap-break-word text-sm font-medium text-gray-800 sm:max-w-[60%] sm:text-right">
                    {value === null || value === undefined || value === ""
                      ? "N/A"
                      : String(value)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-100 p-5">
              <button
                onClick={() => setSelectedPayment(null)}
                className="w-full rounded-lg bg-gray-900 px-4 py-3 text-sm font-semibold text-white hover:bg-gray-800"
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

export default AdminPayments;
