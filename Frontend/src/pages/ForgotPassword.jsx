import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Mail,
  ArrowLeft,
  LockKeyhole,
  ShoppingBag,
  CheckCircle,
  LoaderCircle,
} from "lucide-react";

import { forgetPassword } from "../api/accountApi";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!email.trim()) {
      setError("Please enter your registered email address.");
      return;
    }

    try {
      setLoading(true);

      await forgetPassword({
        email: email.trim(),
      });

      setSubmitted(true);
    } catch (err) {
      const responseData = err.response?.data;

      const errorMessage =
        responseData?.email?.[0] ||
        responseData?.message ||
        responseData?.error ||
        "Unable to process your request. Please try again.";

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-lg p-7 sm:p-10">
        <Link to="/" className="flex items-center justify-center gap-2 mb-10">
          <div className="w-11 h-11 bg-blue-600 rounded-xl flex items-center justify-center">
            <ShoppingBag size={23} className="text-white" />
          </div>

          <h1 className="text-2xl font-bold text-gray-900">
            Snap<span className="text-blue-600">Mart.</span>
          </h1>
        </Link>

        {!submitted ? (
          <>
            <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <LockKeyhole size={30} className="text-blue-600" />
            </div>

            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900">
                Forgot Password?
              </h2>

              <p className="text-gray-500 text-sm mt-3 leading-relaxed">
                Don't worry! Enter your registered email address and we'll help
                you reset your password.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>

                <div className="flex items-center border border-gray-200 rounded-xl px-4 py-3 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-50">
                  <Mail size={19} className="text-gray-400" />

                  <input
                    type="email"
                    placeholder="Enter your registered email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError("");
                    }}
                    required
                    disabled={loading}
                    className="w-full ml-3 outline-none text-sm text-gray-700 disabled:opacity-60"
                  />
                </div>
              </div>

              {error && (
                <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white py-3.5 rounded-xl font-semibold hover:bg-blue-700 transition disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <LoaderCircle size={19} className="animate-spin" />
                    Sending...
                  </>
                ) : (
                  "Send Reset Link"
                )}
              </button>
            </form>
          </>
        ) : (
          <div className="text-center py-5">
            <CheckCircle size={65} className="text-green-500 mx-auto mb-6" />

            <h2 className="text-2xl font-bold text-gray-900">
              Check Your Email
            </h2>

            <p className="text-gray-500 text-sm mt-4 leading-relaxed">
              If an account exists for{" "}
              <span className="font-semibold text-gray-800">{email}</span>, you
              will receive password reset instructions.
            </p>

            <button
              onClick={() => {
                setSubmitted(false);
                setEmail("");
                setError("");
              }}
              className="text-blue-600 font-semibold text-sm mt-6 hover:underline"
            >
              Try another email
            </button>
          </div>
        )}

        <Link
          to="/login"
          className="flex items-center justify-center gap-2 text-sm text-gray-500 hover:text-blue-600 mt-9 transition"
        >
          <ArrowLeft size={17} />
          Back to Login
        </Link>
      </div>
    </div>
  );
}

export default ForgotPassword;
