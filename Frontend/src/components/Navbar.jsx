import { useEffect, useRef, useState } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";

import {
  Search,
  Heart,
  ShoppingBag,
  Menu,
  X,
  UserRound,
  ChevronDown,
  LogOut,
  User,
  Package,
  LockKeyhole,
  LogIn,
  UserPlus,
  ShieldCheck,
} from "lucide-react";

import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import api from "../api/axios";

const navLinks = [
  { name: "Home", path: "/" },
  { name: "Shop", path: "/products" },
  { name: "Categories", path: "/categories" },
  { name: "About", path: "/about" },
];

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const [storeName, setStoreName] = useState("SnapMart");

  const [isLoggedIn, setIsLoggedIn] = useState(
    Boolean(localStorage.getItem("access_token")),
  );

  const [isAdmin, setIsAdmin] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const profileRef = useRef(null);

  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();

  // Store name load and update
  useEffect(() => {
    const loadStoreName = () => {
      try {
        const savedSettings = localStorage.getItem("snapmart-settings");

        if (savedSettings) {
          const parsedSettings = JSON.parse(savedSettings);
          setStoreName(parsedSettings.storeName?.trim() || "SnapMart");
        } else {
          setStoreName("SnapMart");
        }
      } catch (error) {
        console.error("Store settings error:", error);
        setStoreName("SnapMart");
      }
    };

    loadStoreName();

    window.addEventListener("snapmart-data-updated", loadStoreName);
    window.addEventListener("storage", loadStoreName);

    return () => {
      window.removeEventListener("snapmart-data-updated", loadStoreName);
      window.removeEventListener("storage", loadStoreName);
    };
  }, []);

  // Authentication state update
  useEffect(() => {
    const updateAuthState = () => {
      setIsLoggedIn(Boolean(localStorage.getItem("access_token")));
    };

    updateAuthState();

    window.addEventListener("storage", updateAuthState);
    window.addEventListener("auth-changed", updateAuthState);

    return () => {
      window.removeEventListener("storage", updateAuthState);
      window.removeEventListener("auth-changed", updateAuthState);
    };
  }, []);

  // Verify admin role
  useEffect(() => {
    let isMounted = true;

    const verifyAdmin = async () => {
      if (!isLoggedIn) {
        setIsAdmin(false);
        return;
      }

      try {
        const response = await api.get("profile/");

        if (!isMounted) return;

        setIsAdmin(
          Boolean(response.data.is_staff || response.data.is_superuser),
        );
      } catch (error) {
        if (!isMounted) return;

        console.error("Admin role verification failed:", error);
        setIsAdmin(false);
      }
    };

    verifyAdmin();

    return () => {
      isMounted = false;
    };
  }, [isLoggedIn]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  // Close menus when route changes
  useEffect(() => {
    setIsMenuOpen(false);
    setIsProfileOpen(false);
  }, [location.pathname]);

  // Logout functionality
  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");

    setIsLoggedIn(false);
    setIsAdmin(false);
    setIsProfileOpen(false);
    setIsMenuOpen(false);

    window.dispatchEvent(new Event("auth-changed"));

    navigate("/login");
  };

  // Common navigation link styling
  const getNavLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors duration-200 ${
      isActive ? "text-black" : "text-gray-500 hover:text-black"
    }`;

  return (
    <header className="sticky top-0 z-100 w-full border-b border-gray-100 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Main Navbar */}
        <div className="flex h-18 items-center justify-between">
          {/* Logo */}
          <NavLink to="/" className="shrink-0">
            <h1 className="text-2xl font-bold tracking-tight text-black">
              {storeName}
              <span className="text-gray-400">.</span>
            </h1>
          </NavLink>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-8 md:flex">
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                className={getNavLinkClass}
              >
                {link.name}
              </NavLink>
            ))}
          </nav>

          {/* Right Side Actions */}
          <div className="flex items-center gap-3 sm:gap-5">
            {/* Search */}
            <button
              type="button"
              onClick={() => navigate("/products")}
              className="text-gray-600 transition hover:text-black"
              aria-label="Search products"
            >
              <Search size={21} />
            </button>

            {/* Wishlist */}
            <button
              type="button"
              onClick={() => navigate("/wishlist")}
              className="relative text-gray-600 transition hover:text-black"
              aria-label="Wishlist"
            >
              <Heart size={21} />

              {wishlistCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-black px-1 text-[10px] text-white">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Cart */}
            <button
              type="button"
              onClick={() => navigate("/cart")}
              className="relative text-gray-600 transition hover:text-black"
              aria-label="Shopping cart"
            >
              <ShoppingBag size={21} />

              {cartCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-black px-1 text-[10px] text-white">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Account Dropdown */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setIsProfileOpen((prev) => !prev)}
                className="flex items-center gap-1 text-gray-600 transition hover:text-black"
                aria-label="Account menu"
                aria-expanded={isProfileOpen}
              >
                <UserRound size={22} />

                <ChevronDown
                  size={15}
                  className={`hidden transition-transform sm:block ${
                    isProfileOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* Dropdown */}
              {isProfileOpen && (
                <div className="absolute right-0 top-full z-100 mt-3 w-56 overflow-hidden rounded-xl border border-gray-100 bg-white py-2 shadow-xl">
                  {isLoggedIn ? (
                    <>
                      <div className="border-b border-gray-100 px-4 py-3">
                        <p className="text-sm font-semibold text-gray-900">
                          My Account
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          Manage your account
                        </p>
                      </div>

                      {isAdmin && (
                        <NavLink
                          to="/admin"
                          className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-900 transition hover:bg-gray-50"
                        >
                          <ShieldCheck size={17} />
                          Admin Panel
                        </NavLink>
                      )}

                      <NavLink
                        to="/profile"
                        className="flex items-center gap-3 px-4 py-3 text-sm text-gray-600 transition hover:bg-gray-50 hover:text-black"
                      >
                        <User size={17} />
                        My Profile
                      </NavLink>

                      <NavLink
                        to="/my-orders"
                        className="flex items-center gap-3 px-4 py-3 text-sm text-gray-600 transition hover:bg-gray-50 hover:text-black"
                      >
                        <Package size={17} />
                        My Orders
                      </NavLink>

                      <NavLink
                        to="/change-password"
                        className="flex items-center gap-3 px-4 py-3 text-sm text-gray-600 transition hover:bg-gray-50 hover:text-black"
                      >
                        <LockKeyhole size={17} />
                        Change Password
                      </NavLink>

                      <div className="my-1 border-t border-gray-100" />

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 px-4 py-3 text-sm text-red-600 transition hover:bg-red-50"
                      >
                        <LogOut size={17} />
                        Logout
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="border-b border-gray-100 px-4 py-3">
                        <p className="text-sm font-semibold text-gray-900">
                          Welcome!
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          Login to your account
                        </p>
                      </div>

                      <NavLink
                        to="/login"
                        className="flex items-center gap-3 px-4 py-3 text-sm text-gray-600 transition hover:bg-gray-50 hover:text-black"
                      >
                        <LogIn size={17} />
                        Login
                      </NavLink>

                      <NavLink
                        to="/signup"
                        className="flex items-center gap-3 px-4 py-3 text-sm text-gray-600 transition hover:bg-gray-50 hover:text-black"
                      >
                        <UserPlus size={17} />
                        Create Account
                      </NavLink>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setIsMenuOpen((prev) => !prev)}
              className="text-gray-700 md:hidden"
              aria-label="Toggle navigation menu"
            >
              {isMenuOpen ? <X size={23} /> : <Menu size={23} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="border-t border-gray-100 py-4 md:hidden">
            <nav className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-3 text-sm font-medium transition ${
                      isActive
                        ? "bg-gray-100 text-black"
                        : "text-gray-600 hover:bg-gray-50 hover:text-black"
                    }`
                  }
                >
                  {link.name}
                </NavLink>
              ))}
            </nav>

            {/* Mobile Account Links */}
            <div className="mt-3 border-t border-gray-100 pt-3">
              <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
                Account
              </p>

              {isLoggedIn ? (
                <>
                  {isAdmin && (
                    <NavLink
                      to="/admin"
                      className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-gray-900 hover:bg-gray-50"
                    >
                      <ShieldCheck size={17} />
                      Admin Panel
                    </NavLink>
                  )}

                  <NavLink
                    to="/profile"
                    className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-gray-600 hover:bg-gray-50"
                  >
                    <User size={17} />
                    My Profile
                  </NavLink>

                  <NavLink
                    to="/my-orders"
                    className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-gray-600 hover:bg-gray-50"
                  >
                    <Package size={17} />
                    My Orders
                  </NavLink>

                  <NavLink
                    to="/change-password"
                    className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-gray-600 hover:bg-gray-50"
                  >
                    <LockKeyhole size={17} />
                    Change Password
                  </NavLink>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-red-600 hover:bg-red-50"
                  >
                    <LogOut size={17} />
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <NavLink
                    to="/login"
                    className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-gray-600 hover:bg-gray-50"
                  >
                    <LogIn size={17} />
                    Login
                  </NavLink>

                  <NavLink
                    to="/signup"
                    className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-gray-600 hover:bg-gray-50"
                  >
                    <UserPlus size={17} />
                    Create Account
                  </NavLink>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

export default Navbar;
