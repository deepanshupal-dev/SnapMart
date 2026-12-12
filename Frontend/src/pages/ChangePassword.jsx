import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { changePassword } from "../api/accountApi";

import {
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowLeft,
  ShieldCheck,
  KeyRound,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

const ChangePassword = () => {
  const navigate = useNavigate();

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  // Show or hide password
  const togglePassword = (field) => {
    setShowPasswords((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  // Handle password update
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isLoading) return;

    setError("");
    setSuccess("");

    if (formData.newPassword.length < 8) {
      setError("New password must be at least 8 characters long.");
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }

    if (formData.currentPassword === formData.newPassword) {
      setError("New password must be different from current password.");
      return;
    }

    try {
      setIsLoading(true);

      const passwordData = {
        current_password: formData.currentPassword,
        new_password: formData.newPassword,
        confirm_new_password: formData.confirmPassword,
      };

      const token = localStorage.getItem("access_token");

      const response = await changePassword(passwordData, token);

      setSuccess(response.data.message || "Password changed successfully!");

      setFormData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setShowPasswords({
        current: false,
        new: false,
        confirm: false,
      });

      // Backend blacklists existing refresh tokens.
      // Clear local session and redirect to login.
      setTimeout(() => {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");

        window.dispatchEvent(new Event("auth-changed"));

        navigate("/login", { replace: true });
      }, 1800);
    } catch (err) {
      console.error(
        "Change Password Error:",
        err.response?.data || err.message,
      );

      const errorData = err.response?.data;

      if (errorData && typeof errorData === "object") {
        const errorMessages = Object.entries(errorData)
          .map(([field, messages]) => {
            const message = Array.isArray(messages)
              ? messages.join(", ")
              : String(messages);

            return message;
          })
          .join(" ");

        setError(
          errorMessages || "Unable to change password. Please try again.",
        );
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const passwordFields = [
    {
      label: "Current Password",
      name: "currentPassword",
      placeholder: "Enter current password",
      key: "current",
    },
    {
      label: "New Password",
      name: "newPassword",
      placeholder: "Enter new password",
      key: "new",
    },
    {
      label: "Confirm New Password",
      name: "confirmPassword",
      placeholder: "Confirm new password",
      key: "confirm",
    },
  ];

  return (
    <div className="min-h-screen bg-[#faf8f5] px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <button
          type="button"
          onClick={() => navigate("/profile")}
          className="mb-8 flex items-center gap-2 text-gray-600 transition hover:text-orange-500"
        >
          <ArrowLeft size={18} />
          Back to Profile
        </button>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
            Change Password
          </h1>

          <p className="mt-2 text-gray-500">
            Update your password to keep your account secure.
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex items-center gap-4 bg-orange-50 px-6 py-7">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-orange-100 text-orange-500">
              <LockKeyhole size={28} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Password Settings
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Choose a strong and secure password.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6 sm:p-8">
            <div className="space-y-6">
              {passwordFields.map((field) => (
                <div key={field.name}>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    {field.label}
                  </label>

                  <div className="relative">
                    <KeyRound
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      type={showPasswords[field.key] ? "text" : "password"}
                      name={field.name}
                      value={formData[field.name]}
                      onChange={handleChange}
                      placeholder={field.placeholder}
                      required
                      disabled={isLoading}
                      autoComplete="new-password"
                      className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-12 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100 disabled:bg-gray-50"
                    />

                    <button
                      type="button"
                      onClick={() => togglePassword(field.key)}
                      disabled={isLoading}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-gray-700"
                      aria-label="Toggle password visibility"
                    >
                      {showPasswords[field.key] ? (
                        <EyeOff size={19} />
                      ) : (
                        <Eye size={19} />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {error && (
              <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                <AlertCircle size={19} className="shrink-0" />
                <p>{error}</p>
              </div>
            )}

            {success && (
              <div className="mt-5 flex items-start gap-3 rounded-xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-700">
                <CheckCircle size={19} className="shrink-0" />
                <p>{success} Redirecting to login...</p>
              </div>
            )}

            <div className="mt-7 rounded-xl bg-gray-50 p-5">
              <div className="mb-3 flex items-center gap-2">
                <ShieldCheck size={19} className="text-green-600" />

                <h3 className="text-sm font-semibold text-gray-800">
                  Password Requirements
                </h3>
              </div>

              <ul className="list-disc space-y-2 pl-7 text-sm text-gray-500">
                <li>At least 8 characters long.</li>
                <li>Use a combination of letters and numbers.</li>
                <li>Choose a password different from your current one.</li>
              </ul>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 py-3.5 font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Updating Password...
                </>
              ) : (
                "Update Password"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ChangePassword;
