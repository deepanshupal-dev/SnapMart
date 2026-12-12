import { useEffect, useState } from "react";

import {
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} from "../api/accountApi";

import {
  MapPin,
  Plus,
  Home,
  BriefcaseBusiness,
  MapPinned,
  Edit3,
  Trash2,
  Star,
  X,
  Save,
  CheckCircle,
  AlertCircle,
  Loader2,
  Phone,
  User,
} from "lucide-react";

const initialFormData = {
  full_name: "",
  phone_number: "",
  address_line: "",
  landmark: "",
  city: "",
  state: "",
  pincode: "",
  address_type: "Home",
  is_default: false,
};

const Addresses = () => {
  const [addresses, setAddresses] = useState([]);

  const [formData, setFormData] = useState(initialFormData);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [deletingId, setDeletingId] = useState(null);
  const [settingDefaultId, setSettingDefaultId] = useState(null);

  const [message, setMessage] = useState({
    type: "",
    text: "",
  });

  // Format API errors
  const getErrorMessage = (error) => {
    const errorData = error.response?.data;

    if (errorData && typeof errorData === "object") {
      return Object.entries(errorData)
        .map(([field, messages]) => {
          const text = Array.isArray(messages)
            ? messages.join(", ")
            : String(messages);

          return `${field}: ${text}`;
        })
        .join(" | ");
    }

    return error.message || "Something went wrong. Please try again.";
  };

  // Fetch all addresses
  const fetchAddresses = async () => {
    try {
      const response = await getAddresses();

      setAddresses(response.data);
    } catch (error) {
      console.error(
        "Address Fetch Error:",
        error.response?.data || error.message,
      );

      setMessage({
        type: "error",
        text: getErrorMessage(error),
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Open add address form
  const handleAddAddress = () => {
    setFormData(initialFormData);
    setEditingId(null);
    setShowForm(true);

    setMessage({
      type: "",
      text: "",
    });
  };

  // Open edit address form
  const handleEditAddress = (address) => {
    setFormData({
      full_name: address.full_name,
      phone_number: address.phone_number,
      address_line: address.address_line,
      landmark: address.landmark || "",
      city: address.city,
      state: address.state,
      pincode: address.pincode,
      address_type: address.address_type,
      is_default: address.is_default,
    });

    setEditingId(address.id);
    setShowForm(true);

    setMessage({
      type: "",
      text: "",
    });
  };

  // Close form
  const handleCloseForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(initialFormData);
  };

  // Validate address form
  const validateForm = () => {
    if (!formData.full_name.trim()) {
      return "Full name is required.";
    }

    if (!/^[0-9]{10}$/.test(formData.phone_number)) {
      return "Phone number must contain exactly 10 digits.";
    }

    if (!formData.address_line.trim()) {
      return "Address is required.";
    }

    if (!formData.city.trim()) {
      return "City is required.";
    }

    if (!formData.state.trim()) {
      return "State is required.";
    }

    if (!/^[0-9]{6}$/.test(formData.pincode)) {
      return "Please enter a valid 6-digit PIN code.";
    }

    return null;
  };

  // Save address
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSaving) return;

    setMessage({
      type: "",
      text: "",
    });

    const validationError = validateForm();

    if (validationError) {
      setMessage({
        type: "error",
        text: validationError,
      });

      return;
    }

    try {
      setIsSaving(true);

      const addressData = {
        ...formData,
        full_name: formData.full_name.trim(),
        address_line: formData.address_line.trim(),
        landmark: formData.landmark.trim(),
        city: formData.city.trim(),
        state: formData.state.trim(),
      };

      if (editingId) {
        await updateAddress(editingId, addressData);
      } else {
        await addAddress(addressData);
      }

      await fetchAddresses();

      handleCloseForm();

      setMessage({
        type: "success",
        text: editingId
          ? "Address updated successfully!"
          : "Address added successfully!",
      });
    } catch (error) {
      console.error(
        "Address Save Error:",
        error.response?.data || error.message,
      );

      setMessage({
        type: "error",
        text: getErrorMessage(error),
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Delete address
  const handleDeleteAddress = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this address?",
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);

      await deleteAddress(id);

      await fetchAddresses();

      setMessage({
        type: "success",
        text: "Address deleted successfully!",
      });
    } catch (error) {
      console.error(
        "Address Delete Error:",
        error.response?.data || error.message,
      );

      setMessage({
        type: "error",
        text: getErrorMessage(error),
      });
    } finally {
      setDeletingId(null);
    }
  };

  // Set default address
  const handleSetDefault = async (id) => {
    try {
      setSettingDefaultId(id);

      await setDefaultAddress(id);

      await fetchAddresses();

      setMessage({
        type: "success",
        text: "Default address updated successfully!",
      });
    } catch (error) {
      console.error(
        "Default Address Error:",
        error.response?.data || error.message,
      );

      setMessage({
        type: "error",
        text: getErrorMessage(error),
      });
    } finally {
      setSettingDefaultId(null);
    }
  };

  // Address type icon
  const getAddressIcon = (type) => {
    if (type === "Home") return <Home size={20} />;

    if (type === "Office") return <BriefcaseBusiness size={20} />;

    return <MapPinned size={20} />;
  };

  // Loading screen
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#faf8f5]">
        <div className="text-center">
          <Loader2 size={38} className="mx-auto animate-spin text-orange-500" />

          <p className="mt-4 text-sm font-medium text-gray-500">
            Loading your addresses...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#faf8f5] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Page Header */}

        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 flex items-center gap-2 text-orange-500">
              <MapPin size={20} />

              <span className="text-sm font-semibold">ADDRESS BOOK</span>
            </div>

            <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
              My Addresses
            </h1>

            <p className="mt-2 text-gray-500">
              Manage your saved delivery addresses.
            </p>
          </div>

          <button
            type="button"
            onClick={handleAddAddress}
            className="flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white transition hover:bg-orange-600"
          >
            <Plus size={19} />
            Add New Address
          </button>
        </div>

        {/* Success and Error Messages */}

        {message.text && (
          <div
            className={`mb-6 flex items-start gap-3 rounded-xl border p-4 text-sm ${
              message.type === "success"
                ? "border-green-200 bg-green-50 text-green-700"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {message.type === "success" ? (
              <CheckCircle size={19} className="shrink-0" />
            ) : (
              <AlertCircle size={19} className="shrink-0" />
            )}

            <p className="wrap-break-word">{message.text}</p>

            <button
              type="button"
              onClick={() =>
                setMessage({
                  type: "",
                  text: "",
                })
              }
              className="ml-auto shrink-0"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* Add / Edit Address Form */}

        {showForm && (
          <div className="mb-10 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-gray-100 p-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {editingId ? "Edit Address" : "Add New Address"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Enter your delivery information.
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseForm}
                disabled={isSaving}
                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                {/* Full Name */}

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Full Name *
                  </label>

                  <div className="relative">
                    <User
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      type="text"
                      name="full_name"
                      value={formData.full_name}
                      onChange={handleChange}
                      placeholder="Enter full name"
                      className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 outline-none transition focus:border-orange-400"
                    />
                  </div>
                </div>

                {/* Phone Number */}

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Phone Number *
                  </label>

                  <div className="relative">
                    <Phone
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      type="tel"
                      name="phone_number"
                      value={formData.phone_number}
                      onChange={handleChange}
                      maxLength={10}
                      placeholder="10-digit mobile number"
                      className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 outline-none transition focus:border-orange-400"
                    />
                  </div>
                </div>

                {/* Address Line */}

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Complete Address *
                  </label>

                  <textarea
                    name="address_line"
                    value={formData.address_line}
                    onChange={handleChange}
                    rows={3}
                    placeholder="House number, street, area..."
                    className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-orange-400"
                  />
                </div>

                {/* Landmark */}

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Landmark
                  </label>

                  <input
                    type="text"
                    name="landmark"
                    value={formData.landmark}
                    onChange={handleChange}
                    placeholder="Nearby famous place (optional)"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-orange-400"
                  />
                </div>

                {/* City */}

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    City *
                  </label>

                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="Enter city"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-orange-400"
                  />
                </div>

                {/* State */}

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    State *
                  </label>

                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    placeholder="Enter state"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-orange-400"
                  />
                </div>

                {/* PIN Code */}

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    PIN Code *
                  </label>

                  <input
                    type="text"
                    name="pincode"
                    value={formData.pincode}
                    onChange={handleChange}
                    maxLength={6}
                    placeholder="6-digit PIN code"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-orange-400"
                  />
                </div>

                {/* Address Type */}

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Address Type *
                  </label>

                  <select
                    name="address_type"
                    value={formData.address_type}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none transition focus:border-orange-400"
                  >
                    <option value="Home">Home</option>
                    <option value="Office">Office</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              {/* Default Address */}

              <div className="mt-6 flex items-start gap-3 rounded-xl bg-orange-50 p-4">
                <input
                  type="checkbox"
                  id="is_default"
                  name="is_default"
                  checked={formData.is_default}
                  disabled={
                    editingId &&
                    addresses.find((address) => address.id === editingId)
                      ?.is_default
                  }
                  onChange={handleChange}
                  className="mt-1 h-4 w-4 accent-orange-500"
                />

                <label htmlFor="is_default" className="cursor-pointer">
                  <span className="block text-sm font-semibold text-gray-800">
                    Make this my default address
                  </span>

                  <span className="mt-1 block text-xs text-gray-500">
                    Use this address as your primary delivery address.
                  </span>
                </label>
              </div>

              {/* Form Buttons */}

              <div className="mt-8 flex flex-col gap-3 border-t border-gray-100 pt-6 sm:flex-row">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-7 py-3 font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSaving ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={18} />
                      {editingId ? "Update Address" : "Save Address"}
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleCloseForm}
                  disabled={isSaving}
                  className="rounded-xl border border-gray-200 px-7 py-3 font-semibold text-gray-700 transition hover:bg-gray-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Saved Addresses */}

        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Saved Addresses</h2>

            <p className="mt-1 text-sm text-gray-500">
              {addresses.length} saved{" "}
              {addresses.length === 1 ? "address" : "addresses"}
            </p>
          </div>
        </div>

        {addresses.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-orange-50 text-orange-500">
              <MapPin size={35} />
            </div>

            <h3 className="mt-6 text-xl font-bold text-gray-900">
              No addresses saved yet
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
              Add your delivery address to make your shopping experience faster
              and easier.
            </p>

            <button
              type="button"
              onClick={handleAddAddress}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white transition hover:bg-orange-600"
            >
              <Plus size={18} />
              Add Your First Address
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {addresses.map((address) => (
              <div
                key={address.id}
                className={`rounded-2xl border bg-white p-6 transition hover:shadow-md ${
                  address.is_default
                    ? "border-orange-300 shadow-sm"
                    : "border-gray-100"
                }`}
              >
                {/* Address Header */}

                <div className="mb-5 flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
                      {getAddressIcon(address.address_type)}
                    </div>

                    <div>
                      <h3 className="font-bold text-gray-900">
                        {address.address_type}
                      </h3>

                      <p className="text-xs text-gray-400">Delivery Address</p>
                    </div>
                  </div>

                  {address.is_default && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-600">
                      <Star size={13} fill="currentColor" />
                      Default
                    </span>
                  )}
                </div>

                {/* Address Details */}

                <div className="space-y-3 border-b border-gray-100 pb-5">
                  <div className="flex items-center gap-2">
                    <User size={16} className="shrink-0 text-gray-400" />

                    <p className="font-semibold text-gray-800">
                      {address.full_name}
                    </p>
                  </div>

                  <div className="flex items-start gap-2">
                    <MapPin size={16} className="mt-1 shrink-0 text-gray-400" />

                    <div className="text-sm leading-6 text-gray-600">
                      <p>{address.address_line}</p>

                      {address.landmark && <p>{address.landmark}</p>}

                      <p>
                        {address.city}, {address.state} - {address.pincode}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Phone size={16} className="shrink-0 text-gray-400" />

                    <p className="text-sm text-gray-600">
                      {address.phone_number}
                    </p>
                  </div>
                </div>

                {/* Address Actions */}

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleEditAddress(address)}
                    className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-sm font-semibold text-gray-600 transition hover:border-orange-300 hover:text-orange-500"
                  >
                    <Edit3 size={15} />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteAddress(address.id)}
                    disabled={deletingId === address.id}
                    className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-sm font-semibold text-red-500 transition hover:border-red-200 hover:bg-red-50 disabled:opacity-50"
                  >
                    {deletingId === address.id ? (
                      <Loader2 size={15} className="animate-spin" />
                    ) : (
                      <Trash2 size={15} />
                    )}
                    Delete
                  </button>

                  {!address.is_default && (
                    <button
                      type="button"
                      onClick={() => handleSetDefault(address.id)}
                      disabled={settingDefaultId === address.id}
                      className="ml-auto flex items-center gap-1.5 rounded-lg bg-orange-50 px-3 py-2 text-sm font-semibold text-orange-600 transition hover:bg-orange-100 disabled:opacity-50"
                    >
                      {settingDefaultId === address.id ? (
                        <Loader2 size={15} className="animate-spin" />
                      ) : (
                        <Star size={15} />
                      )}
                      Set Default
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Addresses;
