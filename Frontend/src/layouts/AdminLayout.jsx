import { Outlet, NavLink, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Users,
  Tags,
  TicketPercent,
  Settings,
  LogOut,
  Menu,
  X,
  Store,
  ChevronRight,
  CreditCard,
} from "lucide-react";

import { useEffect, useState } from "react";

// Get Store Name from LocalStorage
const getStoreName = () => {
  try {
    const savedSettings = localStorage.getItem("snapmart-settings");

    if (savedSettings) {
      const settings = JSON.parse(savedSettings);

      return settings.storeName?.trim() || "SnapMart";
    }
  } catch (error) {
    console.error("Error loading store settings:", error);
  }

  return "SnapMart";
};

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [storeName, setStoreName] = useState(getStoreName);

  const navigate = useNavigate();

  // Update Store Name whenever Admin Settings change
  useEffect(() => {
    const updateStoreName = () => {
      setStoreName(getStoreName());
    };

    window.addEventListener("snapmart-data-updated", updateStoreName);
    window.addEventListener("storage", updateStoreName);

    return () => {
      window.removeEventListener("snapmart-data-updated", updateStoreName);
      window.removeEventListener("storage", updateStoreName);
    };
  }, []);

  const menuItems = [
    {
      title: "Dashboard",
      path: "/admin",
      icon: LayoutDashboard,
    },
    {
      title: "Products",
      path: "/admin/products",
      icon: Package,
    },
    {
      title: "Categories",
      path: "/admin/categories",
      icon: Tags,
    },
    {
      title: "Orders",
      path: "/admin/orders",
      icon: ShoppingBag,
    },

    {
      title: "Payments",
      path: "/admin/payments",
      icon: CreditCard,
    },

    {
      title: "Customers",
      path: "/admin/customers",
      icon: Users,
    },
    {
      title: "Coupons",
      path: "/admin/coupons",
      icon: TicketPercent,
    },
    {
      title: "Settings",
      path: "/admin/settings",
      icon: Settings,
    },
  ];

  const handleLogout = () => {
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        ></div>
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-72 flex-col bg-gray-950 text-white transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="flex h-20 items-center justify-between border-b border-gray-800 px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="shrink-0 rounded-lg bg-orange-500 p-2">
              <Store size={22} />
            </div>

            <div className="min-w-0">
              <h2 className="wrap-break-word text-xl font-bold">{storeName}</h2>

              <p className="text-xs text-gray-400">Admin Panel</p>
            </div>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="shrink-0 text-gray-400 hover:text-white lg:hidden"
          >
            <X size={22} />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-6">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
            Main Menu
          </p>

          <nav className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/admin"}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-lg px-4 py-3 text-sm font-medium transition ${
                      isActive
                        ? "bg-orange-500 text-white"
                        : "text-gray-400 hover:bg-gray-800 hover:text-white"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <div className="flex items-center gap-3">
                        <Icon size={19} />
                        {item.title}
                      </div>

                      {isActive && <ChevronRight size={17} />}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Admin Profile */}
        <div className="border-t border-gray-800 p-4">
          <div className="mb-4 flex items-center gap-3 rounded-lg bg-gray-900 p-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-500 font-bold">
              A
            </div>

            <div>
              <p className="text-sm font-semibold">Admin User</p>

              <p className="text-xs text-gray-400">Administrator</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-gray-400 transition hover:bg-red-500/10 hover:text-red-400"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="min-h-screen lg:ml-72">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-gray-200 bg-white px-5 md:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden"
            >
              <Menu size={23} />
            </button>

            <div className="min-w-0">
              <h2 className="text-lg font-bold text-gray-900">Admin Panel</h2>

              <p className="hidden text-xs text-gray-500 sm:block">
                Manage your {storeName} store
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-gray-800">Admin User</p>

              <p className="text-xs text-gray-500">Store Administrator</p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 font-bold text-orange-600">
              A
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
