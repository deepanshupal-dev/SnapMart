import { useEffect, useMemo, useState } from "react";

import {
  Search,
  TicketPercent,
  Plus,
  Pencil,
  Trash2,
  X,
  IndianRupee,
  CheckCircle,
  Clock,
  Ban,
  Copy,
} from "lucide-react";

const STORAGE_KEY = "snapmart-coupons";

const emptyForm = {
  code: "",
  discountType: "Percentage",
  discountValue: "",
  minOrder: "",
  maxDiscount: "",
  usageLimit: "",
  startDate: "",
  expiryDate: "",
  status: "Active",
};

const getToday = () => {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

// Read coupons from localStorage
const getInitialCoupons = () => {
  try {
    const savedCoupons = localStorage.getItem(STORAGE_KEY);

    if (!savedCoupons) return [];

    const parsedCoupons = JSON.parse(savedCoupons);

    return Array.isArray(parsedCoupons) ? parsedCoupons : [];
  } catch (error) {
    console.error("Unable to load coupons:", error);
    return [];
  }
};

// Save coupons to localStorage
const saveCoupons = (coupons) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(coupons));

  // Notify other components about updated data
  window.dispatchEvent(new Event("snapmart-data-updated"));
};

// Calculate actual coupon status
const getEffectiveStatus = (coupon) => {
  if (coupon.status === "Inactive") {
    return "Inactive";
  }

  const today = getToday();

  if (coupon.expiryDate < today || coupon.usedCount >= coupon.usageLimit) {
    return "Expired";
  }

  return "Active";
};

function AdminCoupons() {
  const [coupons, setCoupons] = useState(getInitialCoupons);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  // Keep localStorage updated whenever coupons change
  useEffect(() => {
    saveCoupons(coupons);
  }, [coupons]);

  // Listen for updates from other components or browser tabs
  useEffect(() => {
    const handleStorageUpdate = () => {
      setCoupons(getInitialCoupons());
    };

    window.addEventListener("snapmart-data-updated", handleStorageUpdate);

    window.addEventListener("storage", handleStorageUpdate);

    return () => {
      window.removeEventListener("snapmart-data-updated", handleStorageUpdate);

      window.removeEventListener("storage", handleStorageUpdate);
    };
  }, []);

  // Get effective status for each coupon
  const couponsWithStatus = useMemo(() => {
    return coupons.map((coupon) => ({
      ...coupon,
      displayStatus: getEffectiveStatus(coupon),
    }));
  }, [coupons]);

  // Search and filter
  const filteredCoupons = useMemo(() => {
    return couponsWithStatus.filter((coupon) => {
      const searchMatch = coupon.code
        .toLowerCase()
        .includes(search.toLowerCase());

      const statusMatch =
        statusFilter === "All" || coupon.displayStatus === statusFilter;

      return searchMatch && statusMatch;
    });
  }, [couponsWithStatus, search, statusFilter]);

  // Statistics
  const activeCoupons = couponsWithStatus.filter(
    (coupon) => coupon.displayStatus === "Active",
  ).length;

  const expiredCoupons = couponsWithStatus.filter(
    (coupon) => coupon.displayStatus === "Expired",
  ).length;

  const totalUsage = coupons.reduce(
    (total, coupon) => total + Number(coupon.usedCount || 0),
    0,
  );

  // Open create modal
  const openAddModal = () => {
    setEditingCoupon(null);
    setFormData(emptyForm);
    setShowModal(true);
  };

  // Open edit modal
  const openEditModal = (coupon) => {
    setEditingCoupon(coupon);

    setFormData({
      ...coupon,
      discountValue: String(coupon.discountValue),
      minOrder: String(coupon.minOrder),
      maxDiscount: String(coupon.maxDiscount),
      usageLimit: String(coupon.usageLimit),
    });

    setShowModal(true);
  };

  // Close modal
  const closeModal = () => {
    setShowModal(false);
    setEditingCoupon(null);
    setFormData(emptyForm);
  };

  // Handle form input
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: name === "code" ? value.toUpperCase() : value,
    }));
  };

  // Add or update coupon
  const handleSubmit = (e) => {
    e.preventDefault();

    const code = formData.code.trim().toUpperCase();

    if (!/^[A-Z0-9_-]+$/.test(code)) {
      alert("Coupon code can contain only letters, numbers, _ and -.");
      return;
    }

    const discountValue = Number(formData.discountValue);
    const minOrder = Number(formData.minOrder);
    const maxDiscount = Number(formData.maxDiscount);
    const usageLimit = Number(formData.usageLimit);

    if (
      !Number.isFinite(discountValue) ||
      discountValue <= 0 ||
      !Number.isFinite(minOrder) ||
      minOrder < 0 ||
      !Number.isFinite(usageLimit) ||
      usageLimit <= 0
    ) {
      alert("Please enter valid coupon values.");
      return;
    }

    if (formData.discountType === "Percentage" && discountValue > 100) {
      alert("Percentage discount cannot exceed 100%.");
      return;
    }

    if (
      formData.discountType === "Percentage" &&
      (!Number.isFinite(maxDiscount) || maxDiscount <= 0)
    ) {
      alert("Please enter a valid maximum discount.");
      return;
    }

    if (!formData.startDate || !formData.expiryDate) {
      alert("Please select coupon dates.");
      return;
    }

    if (formData.expiryDate < formData.startDate) {
      alert("Expiry date cannot be before start date.");
      return;
    }

    if (formData.startDate < getToday() && !editingCoupon) {
      alert("Start date cannot be in the past.");
      return;
    }

    if (editingCoupon && usageLimit < editingCoupon.usedCount) {
      alert("Usage limit cannot be less than the coupon's existing usage.");
      return;
    }

    // Check duplicate coupon code
    const duplicate = coupons.some(
      (coupon) =>
        coupon.code.toUpperCase() === code && coupon.id !== editingCoupon?.id,
    );

    if (duplicate) {
      alert("This coupon code already exists.");
      return;
    }

    const couponData = {
      ...formData,
      code,
      discountValue,
      minOrder,
      maxDiscount:
        formData.discountType === "Percentage" ? maxDiscount : discountValue,
      usageLimit,
    };

    if (editingCoupon) {
      setCoupons((prev) =>
        prev.map((coupon) =>
          coupon.id === editingCoupon.id
            ? {
                ...coupon,
                ...couponData,
              }
            : coupon,
        ),
      );
    } else {
      setCoupons((prev) => [
        {
          id: Date.now(),
          ...couponData,
          usedCount: 0,
        },
        ...prev,
      ]);
    }

    closeModal();
  };

  // Delete coupon
  const handleDelete = (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this coupon?",
    );

    if (!confirmDelete) return;

    setCoupons((prev) => prev.filter((coupon) => coupon.id !== id));
  };

  // Toggle Active / Inactive
  const toggleStatus = (id) => {
    setCoupons((prev) =>
      prev.map((coupon) => {
        if (coupon.id !== id) return coupon;

        const currentStatus = getEffectiveStatus(coupon);

        if (currentStatus === "Expired") {
          alert(
            "This coupon has expired or reached its usage limit. Create a new coupon instead.",
          );

          return coupon;
        }

        return {
          ...coupon,
          status: coupon.status === "Active" ? "Inactive" : "Active",
        };
      }),
    );
  };

  // Copy coupon code
  const copyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      alert("Coupon code copied!");
    } catch {
      alert("Unable to copy coupon code.");
    }
  };

  // Status styles
  const getStatusStyle = (status) => {
    if (status === "Active") {
      return "bg-green-100 text-green-700";
    }

    if (status === "Expired") {
      return "bg-red-100 text-red-700";
    }

    return "bg-gray-100 text-gray-600";
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
            Coupons
          </h1>

          <p className="text-gray-500 mt-1">
            Create and manage your store discount coupons.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-5 py-3 rounded-xl font-semibold transition"
        >
          <Plus size={19} />
          Create Coupon
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-gray-500">Total Coupons</p>
              <h2 className="text-2xl font-bold mt-2">{coupons.length}</h2>
            </div>

            <div className="p-3 rounded-xl bg-blue-100 text-blue-600">
              <TicketPercent size={23} />
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-gray-500">Active Coupons</p>
              <h2 className="text-2xl font-bold mt-2">{activeCoupons}</h2>
            </div>

            <div className="p-3 rounded-xl bg-green-100 text-green-600">
              <CheckCircle size={23} />
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-gray-500">Expired Coupons</p>
              <h2 className="text-2xl font-bold mt-2">{expiredCoupons}</h2>
            </div>

            <div className="p-3 rounded-xl bg-red-100 text-red-600">
              <Clock size={23} />
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-gray-500">Total Usage</p>
              <h2 className="text-2xl font-bold mt-2">{totalUsage}</h2>
            </div>

            <div className="p-3 rounded-xl bg-purple-100 text-purple-600">
              <IndianRupee size={23} />
            </div>
          </div>
        </div>
      </div>

      {/* Coupons Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-gray-900">All Coupons</h2>

            <p className="text-sm text-gray-500 mt-1">
              {filteredCoupons.length} coupons found
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                placeholder="Search coupon..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full sm:w-64 pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl outline-none focus:border-orange-400"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2.5 border border-gray-200 rounded-xl outline-none focus:border-orange-400"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="Expired">Expired</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-237.5 text-left">
            <thead className="bg-gray-50 text-gray-500 text-sm">
              <tr>
                <th className="px-6 py-4">Coupon Code</th>
                <th className="px-6 py-4">Discount</th>
                <th className="px-6 py-4">Min. Order</th>
                <th className="px-6 py-4">Usage</th>
                <th className="px-6 py-4">Expiry Date</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredCoupons.map((coupon) => (
                <tr key={coupon.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-gray-800">
                        {coupon.code}
                      </span>

                      <button
                        onClick={() => copyCode(coupon.code)}
                        className="text-gray-400 hover:text-orange-500"
                        title="Copy Code"
                      >
                        <Copy size={15} />
                      </button>
                    </div>
                  </td>

                  <td className="px-6 py-4 font-semibold text-orange-600">
                    {coupon.discountType === "Percentage"
                      ? `${coupon.discountValue}% OFF`
                      : `₹${coupon.discountValue} OFF`}
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-600">
                    ₹{coupon.minOrder.toLocaleString("en-IN")}
                  </td>

                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-700">
                      {coupon.usedCount} / {coupon.usageLimit}
                    </div>

                    <div className="w-24 h-1.5 bg-gray-100 rounded-full mt-2 overflow-hidden">
                      <div
                        className="h-full bg-orange-500 rounded-full"
                        style={{
                          width: `${Math.min(
                            (coupon.usedCount / coupon.usageLimit) * 100,
                            100,
                          )}%`,
                        }}
                      />
                    </div>
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-600">
                    {new Date(
                      `${coupon.expiryDate}T00:00:00`,
                    ).toLocaleDateString("en-IN")}
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold ${getStatusStyle(
                        coupon.displayStatus,
                      )}`}
                    >
                      {coupon.displayStatus}
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openEditModal(coupon)}
                        className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100"
                        title="Edit Coupon"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        onClick={() => toggleStatus(coupon.id)}
                        className="p-2 rounded-lg bg-orange-50 text-orange-600 hover:bg-orange-100"
                        title="Change Status"
                      >
                        <Ban size={17} />
                      </button>

                      <button
                        onClick={() => handleDelete(coupon.id)}
                        className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                        title="Delete Coupon"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredCoupons.length === 0 && (
                <tr>
                  <td colSpan="7" className="text-center py-12 text-gray-500">
                    <TicketPercent
                      size={35}
                      className="mx-auto text-gray-300 mb-3"
                    />
                    No coupons found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-100 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-xl">
            <div className="p-5 border-b border-gray-100 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {editingCoupon ? "Edit Coupon" : "Create New Coupon"}
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  Enter the coupon details below.
                </p>
              </div>

              <button
                onClick={closeModal}
                className="p-2 rounded-lg hover:bg-gray-100"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                {/* Coupon Code */}
                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Coupon Code
                  </label>

                  <input
                    type="text"
                    name="code"
                    value={formData.code}
                    onChange={handleChange}
                    placeholder="e.g. WELCOME20"
                    required
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:border-orange-400 uppercase"
                  />
                </div>

                {/* Discount Type */}
                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Discount Type
                  </label>

                  <select
                    name="discountType"
                    value={formData.discountType}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:border-orange-400"
                  >
                    <option value="Percentage">Percentage</option>
                    <option value="Fixed">Fixed Amount</option>
                  </select>
                </div>

                {/* Discount Value */}
                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Discount Value
                  </label>

                  <input
                    type="number"
                    name="discountValue"
                    value={formData.discountValue}
                    onChange={handleChange}
                    min="1"
                    max={
                      formData.discountType === "Percentage" ? "100" : undefined
                    }
                    placeholder={
                      formData.discountType === "Percentage"
                        ? "Enter percentage"
                        : "Enter amount"
                    }
                    required
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:border-orange-400"
                  />
                </div>

                {/* Minimum Order */}
                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Minimum Order Amount (₹)
                  </label>

                  <input
                    type="number"
                    name="minOrder"
                    value={formData.minOrder}
                    onChange={handleChange}
                    min="0"
                    required
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:border-orange-400"
                  />
                </div>

                {/* Maximum Discount */}
                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Maximum Discount (₹)
                  </label>

                  <input
                    type="number"
                    name="maxDiscount"
                    value={formData.maxDiscount}
                    onChange={handleChange}
                    min="1"
                    disabled={formData.discountType === "Fixed"}
                    required={formData.discountType === "Percentage"}
                    placeholder="e.g. 500"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:border-orange-400 disabled:bg-gray-100"
                  />
                </div>

                {/* Usage Limit */}
                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Usage Limit
                  </label>

                  <input
                    type="number"
                    name="usageLimit"
                    value={formData.usageLimit}
                    onChange={handleChange}
                    min="1"
                    required
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:border-orange-400"
                  />
                </div>

                {/* Start Date */}
                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Start Date
                  </label>

                  <input
                    type="date"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleChange}
                    min={getToday()}
                    required
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:border-orange-400"
                  />
                </div>

                {/* Expiry Date */}
                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Expiry Date
                  </label>

                  <input
                    type="date"
                    name="expiryDate"
                    value={formData.expiryDate}
                    onChange={handleChange}
                    min={formData.startDate || getToday()}
                    required
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:border-orange-400"
                  />
                </div>

                {/* Status */}
                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Coupon Status
                  </label>

                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:border-orange-400"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-5 py-2.5 border border-gray-200 rounded-xl hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="px-5 py-2.5 bg-orange-500 text-white rounded-xl hover:bg-orange-600 font-semibold"
                >
                  {editingCoupon ? "Update Coupon" : "Create Coupon"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminCoupons;
