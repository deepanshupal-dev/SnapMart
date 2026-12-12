import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../api/accountApi";

import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

function Login() {
  const [storeName, setStoreName] = useState("SnapMart");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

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
  };
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await loginUser(formData);

      localStorage.setItem("access_token", response.data.access);
      localStorage.setItem("refresh_token", response.data.refresh);

      window.dispatchEvent(new Event("auth-changed"));

      navigate("/", { replace: true });
    } catch (error) {
      const errorData = error.response?.data;

      if (errorData) {
        const firstError = Object.values(errorData).flat()[0];
        alert(firstError || "Invalid email or password.");
      } else {
        alert("Unable to connect to server. Please try again.");
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f5ef] px-4 py-6 sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-48px)] max-w-5xl items-center justify-center">
        <div className="grid w-full overflow-hidden rounded-3xl bg-white shadow-xl lg:grid-cols-2">
          {/* LEFT PANEL */}

          <div className="relative hidden min-h-590px flex-col justify-between overflow-hidden bg-[#28231f] p-9 text-white lg:flex">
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
                Welcome Back
              </div>

              <h1 className="text-4xl font-bold leading-tight">
                Shopping Made
                <br />
                <span className="text-[#e87842]">Simple & Better.</span>
              </h1>

              <p className="mt-4 max-w-sm text-sm leading-7 text-white/60">
                Sign in to explore your favourite products, manage orders and
                enjoy a seamless shopping experience.
              </p>

              <div className="mt-8 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-[#e87842]">
                  <ShieldCheck size={21} />
                </div>

                <div>
                  <p className="text-sm font-semibold">Safe & Secure</p>
                  <p className="text-xs text-white/50">
                    Your shopping experience matters.
                  </p>
                </div>
              </div>
            </div>

            <p className="relative z-10 text-xs text-white/40">
              © {new Date().getFullYear()} {storeName}. All rights reserved.
            </p>
          </div>

          {/* RIGHT PANEL */}

          <div className="flex items-center justify-center px-6 py-9 sm:px-10 lg:px-12">
            <div className="w-full max-w-sm">
              <Link to="/" className="mb-7 flex items-center gap-2 lg:hidden">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e87842] text-white">
                  <ShoppingBag size={21} />
                </div>

                <span className="text-xl font-bold text-[#28231f]">
                  {storeName}
                  <span className="text-[#e87842]">.</span>
                </span>
              </Link>

              <div className="mb-7">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#fff0e7] text-[#e87842]">
                  <Lock size={23} />
                </div>

                <p className="mb-2 text-xs font-bold uppercase tracking-[3px] text-[#e87842]">
                  Welcome Back
                </p>

                <h2 className="text-3xl font-bold text-[#28231f]">Sign In</h2>

                <p className="mt-2 text-sm text-gray-500">
                  Enter your details to access your account.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Email */}

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#28231f]">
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
                      required
                      className="w-full rounded-xl border border-gray-200 bg-[#faf9f7] py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#e87842] focus:bg-white focus:ring-4 focus:ring-orange-100"
                    />
                  </div>
                </div>

                {/* Password */}

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#28231f]">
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
                      placeholder="Enter your password"
                      required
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

                {/* Remember & Forgot */}

                <div className="flex items-center justify-between text-sm">
                  <label className="flex items-center gap-2 text-gray-500">
                    <input type="checkbox" className="accent-[#e87842]" />
                    Remember me
                  </label>

                  <Link
                    to="/forgot-password"
                    className="font-semibold text-[#e87842] hover:underline"
                  >
                    Forgot Password?
                  </Link>
                </div>

                {/* Submit */}

                <button
                  type="submit"
                  className="group flex w-full items-center justify-center gap-3 rounded-xl bg-[#e87842] py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-200 transition hover:-translate-y-0.5 hover:bg-[#d96632]"
                >
                  Sign In
                  <ArrowRight
                    size={18}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </button>
              </form>

              <div className="mt-7 text-center text-sm text-gray-500">
                Don't have an account?{" "}
                <Link
                  to="/signup"
                  className="font-bold text-[#e87842] hover:underline"
                >
                  Create Account
                </Link>
              </div>

              <p className="mt-7 text-center text-xs text-gray-400">
                © {new Date().getFullYear()} {storeName}. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
