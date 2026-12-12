import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser, loginUser } from "../api/accountApi";

import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShoppingBag,
  ShieldCheck,
  Sparkles,
  Package,
  Heart,
} from "lucide-react";

function Register() {
  const [storeName, setStoreName] = useState("SnapMart");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");

  useEffect(() => {
    const updateStoreName = () => {
      const settings = JSON.parse(
        localStorage.getItem("snapmart-settings") || "{}",
      );

      setStoreName(settings.storeName?.trim() || "SnapMart");
    };

    updateStoreName();

    window.addEventListener("snapmart-data-updated", updateStoreName);
    window.addEventListener("storage", updateStoreName);

    return () => {
      window.removeEventListener("snapmart-data-updated", updateStoreName);
      window.removeEventListener("storage", updateStoreName);
    };
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.password ||
      !formData.confirmPassword
    ) {
      setError("Please fill in all the fields.");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const data = {
      full_name: formData.name,
      email: formData.email,
      password: formData.password,
      confirm_password: formData.confirmPassword,
    };
    try {
      await registerUser(data);

      const loginResponse = await loginUser({
        email: formData.email,
        password: formData.password,
      });

      localStorage.setItem("access_token", loginResponse.data.access);
      localStorage.setItem("refresh_token", loginResponse.data.refresh);

      window.dispatchEvent(new Event("auth-changed"));

      navigate("/", { replace: true });
    } catch (error) {
      const errorData = error.response?.data;

      if (errorData) {
        const firstError = Object.values(errorData).flat()[0];
        setError(firstError || "Registration failed. Please try again.");
      } else {
        setError("Unable to connect to server. Please try again.");
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f5ef] px-4 py-6 sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-48px)] max-w-5xl items-center justify-center">
        <div className="grid w-full overflow-hidden rounded-3xl bg-white shadow-xl lg:grid-cols-2">
          {/* LEFT PANEL */}

          <div className="relative hidden min-h-650px flex-col justify-between overflow-hidden bg-[#28231f] p-9 text-white lg:flex">
            <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full border border-white/10" />

            <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full border border-white/10" />

            <Link to="/" className="relative z-10 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e87842]">
                <ShoppingBag size={23} />
              </div>

              <span className="text-xl font-bold">
                {storeName}
                <span className="text-[#e87842]">.</span>
              </span>
            </Link>

            <div className="relative z-10">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs text-orange-200">
                <Sparkles size={15} />
                Start Your Journey
              </div>

              <h1 className="text-4xl font-bold leading-tight">
                Great Things
                <br />
                Start With
                <br />
                <span className="text-[#e87842]">One Account.</span>
              </h1>

              <p className="mt-4 max-w-sm text-sm leading-7 text-white/60">
                Create your account and discover a smarter, simpler and more
                enjoyable shopping experience.
              </p>

              <div className="mt-7 space-y-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-[#e87842]">
                    <Package size={20} />
                  </div>

                  <div>
                    <p className="text-sm font-semibold">Easy Order Tracking</p>
                    <p className="text-xs text-white/50">
                      Track your purchases easily.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-[#e87842]">
                    <Heart size={20} />
                  </div>

                  <div>
                    <p className="text-sm font-semibold">Personal Wishlist</p>
                    <p className="text-xs text-white/50">
                      Save products you love.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-[#e87842]">
                    <ShieldCheck size={20} />
                  </div>

                  <div>
                    <p className="text-sm font-semibold">Secure Shopping</p>
                    <p className="text-xs text-white/50">
                      Enjoy a better experience.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <p className="relative z-10 text-xs text-white/40">
              © {new Date().getFullYear()} {storeName}. All rights reserved.
            </p>
          </div>

          {/* RIGHT PANEL */}

          <div className="flex items-center justify-center px-6 py-8 sm:px-10 lg:px-11">
            <div className="w-full max-w-sm">
              {/* Mobile Logo */}

              <Link to="/" className="mb-6 flex items-center gap-2 lg:hidden">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e87842] text-white">
                  <ShoppingBag size={21} />
                </div>

                <span className="text-xl font-bold text-[#28231f]">
                  {storeName}
                  <span className="text-[#e87842]">.</span>
                </span>
              </Link>

              {/* Heading */}

              <div className="mb-6">
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#fff0e7] text-[#e87842]">
                  <User size={23} />
                </div>

                <p className="mb-2 text-xs font-bold uppercase tracking-[3px] text-[#e87842]">
                  Create Account
                </p>

                <h2 className="text-3xl font-bold text-[#28231f]">
                  Join {storeName}
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                  Create your account and get started today.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Full Name */}

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-[#28231f]">
                    Full Name
                  </label>

                  <div className="relative">
                    <User
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      className="w-full rounded-xl border border-gray-200 bg-[#faf9f7] py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#e87842] focus:bg-white focus:ring-4 focus:ring-orange-100"
                    />
                  </div>
                </div>

                {/* Email */}

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-[#28231f]">
                    Email Address
                  </label>

                  <div className="relative">
                    <Mail
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-gray-200 bg-[#faf9f7] py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#e87842] focus:bg-white focus:ring-4 focus:ring-orange-100"
                    />
                  </div>
                </div>

                {/* Password */}

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-[#28231f]">
                    Password
                  </label>

                  <div className="relative">
                    <Lock
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Create a password"
                      className="w-full rounded-xl border border-gray-200 bg-[#faf9f7] py-3 pl-11 pr-12 text-sm outline-none transition focus:border-[#e87842] focus:bg-white focus:ring-4 focus:ring-orange-100"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#e87842]"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-[#28231f]">
                    Confirm Password
                  </label>

                  <div className="relative">
                    <Lock
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Confirm your password"
                      className="w-full rounded-xl border border-gray-200 bg-[#faf9f7] py-3 pl-11 pr-12 text-sm outline-none transition focus:border-[#e87842] focus:bg-white focus:ring-4 focus:ring-orange-100"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#e87842]"
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>
                </div>

                {/* Error */}

                {error && (
                  <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">
                    {error}
                  </p>
                )}

                {/* Terms */}

                <p className="text-xs leading-5 text-gray-500">
                  By creating an account, you agree to our{" "}
                  <Link to="/terms" className="font-semibold text-[#e87842]">
                    Terms & Conditions
                  </Link>{" "}
                  and{" "}
                  <Link to="/privacy" className="font-semibold text-[#e87842]">
                    Privacy Policy
                  </Link>
                  .
                </p>

                {/* Submit */}

                <button
                  type="submit"
                  className="group flex w-full items-center justify-center gap-3 rounded-xl bg-[#e87842] py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-200 transition hover:-translate-y-0.5 hover:bg-[#d96632]"
                >
                  Create Account
                  <ArrowRight
                    size={18}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </button>
              </form>

              {/* Login Link */}

              <div className="mt-6 text-center text-sm text-gray-500">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="font-bold text-[#e87842] hover:underline"
                >
                  Sign In
                </Link>
              </div>

              <p className="mt-6 text-center text-xs text-gray-400">
                © {new Date().getFullYear()} {storeName}. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;
