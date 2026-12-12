import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  CreditCard,
  CheckCircle,
  XCircle,
  LoaderCircle,
  ArrowLeft,
  AlertCircle,
} from "lucide-react";

import { processMockPayment } from "../api/orderApi";

const formatPrice = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

const MockPayment = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const order = location.state?.order;
  const payment = location.state?.payment;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  if (!order || !payment) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#faf8f5] px-4">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
          <AlertCircle size={45} className="mx-auto mb-4 text-red-500" />
          <h1 className="text-xl font-bold text-gray-900">
            Payment Session Not Found
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Please return to your orders and try again.
          </p>
          <button
            onClick={() => navigate("/my-orders")}
            className="mt-6 rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600"
          >
            Go to My Orders
          </button>
        </div>
      </div>
    );
  }

  const handlePayment = async (outcome) => {
    try {
      setLoading(true);
      setError("");

      const response = await processMockPayment(payment.id, outcome);

      setResult({ outcome, response });
    } catch (err) {
      const data = err.response?.data;

      setError(
        data?.message ||
          data?.detail ||
          "Unable to process payment. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const isSuccessful = result?.outcome === "success";

  return (
    <div className="min-h-screen bg-[#faf8f5] px-4 py-12">
      <div className="mx-auto max-w-xl">
        <button
          onClick={() => navigate("/my-orders")}
          className="mb-6 flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-orange-500"
        >
          <ArrowLeft size={17} />
          Back to My Orders
        </button>

        <div className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">
          <div className="bg-gray-900 px-6 py-8 text-center text-white">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10">
              <CreditCard size={32} />
            </div>

            <h1 className="text-2xl font-bold">Demo Payment</h1>

            <p className="mt-2 text-sm text-gray-300">
              Secure payment simulation for SnapMart.
            </p>
          </div>

          <div className="p-6 sm:p-8">
            <div className="mb-6 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4">
              <ShieldCheck size={25} className="shrink-0 text-green-600" />

              <div>
                <p className="font-semibold text-green-800">
                  Demo Payment — No Real Money Involved
                </p>

                <p className="mt-1 text-xs text-green-700">
                  This is a simulated transaction. No actual payment will be
                  made.
                </p>
              </div>
            </div>

            <div className="mb-6 rounded-2xl bg-gray-50 p-5">
              <div className="mb-4 flex justify-between gap-3">
                <span className="text-sm text-gray-500">Order Number</span>

                <span className="break-all text-right text-sm font-semibold text-gray-900">
                  #{order.orderNumber || order.order_number}
                </span>
              </div>

              <div className="mb-4 flex justify-between">
                <span className="text-sm text-gray-500">Payment ID</span>

                <span className="text-sm font-semibold text-gray-900">
                  #{payment.id}
                </span>
              </div>

              <div className="flex items-center justify-between border-t border-gray-200 pt-4">
                <span className="font-semibold text-gray-700">
                  Total Amount
                </span>

                <span className="text-2xl font-bold text-orange-500">
                  {formatPrice(payment.amount)}
                </span>
              </div>
            </div>

            {result ? (
              <div
                className={`rounded-2xl p-6 text-center ${
                  isSuccessful ? "bg-green-50" : "bg-red-50"
                }`}
              >
                {isSuccessful ? (
                  <CheckCircle
                    size={48}
                    className="mx-auto mb-4 text-green-600"
                  />
                ) : (
                  <XCircle size={48} className="mx-auto mb-4 text-red-500" />
                )}

                <h2
                  className={`text-xl font-bold ${
                    isSuccessful ? "text-green-800" : "text-red-800"
                  }`}
                >
                  {isSuccessful ? "Payment Successful!" : "Payment Failed"}
                </h2>

                <p className="mt-2 text-sm text-gray-600">
                  {isSuccessful
                    ? "Your demo payment was completed successfully."
                    : "Your demo payment could not be completed."}
                </p>

                <button
                  onClick={() =>
                    navigate(isSuccessful ? "/order-success" : "/my-orders", {
                      state: {
                        order,
                        payment: result.response?.payment || payment,
                      },
                    })
                  }
                  className={`mt-6 w-full rounded-xl py-3 font-semibold text-white ${
                    isSuccessful
                      ? "bg-green-600 hover:bg-green-700"
                      : "bg-gray-900 hover:bg-gray-800"
                  }`}
                >
                  {isSuccessful ? "Continue" : "Go to My Orders"}
                </button>
              </div>
            ) : (
              <>
                <h2 className="mb-2 text-lg font-bold text-gray-900">
                  Choose Payment Result
                </h2>

                <p className="mb-5 text-sm text-gray-500">
                  Select an outcome to simulate the payment process.
                </p>

                {error && (
                  <div className="mb-5 rounded-xl bg-red-50 p-3 text-sm text-red-600">
                    {error}
                  </div>
                )}

                <div className="space-y-3">
                  <button
                    disabled={loading}
                    onClick={() => handlePayment("success")}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 py-4 font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading ? (
                      <LoaderCircle size={19} className="animate-spin" />
                    ) : (
                      <CheckCircle size={19} />
                    )}
                    Simulate Successful Payment
                  </button>

                  <button
                    disabled={loading}
                    onClick={() => handlePayment("failed")}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 py-4 font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <XCircle size={19} />
                    Simulate Failed Payment
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MockPayment;
