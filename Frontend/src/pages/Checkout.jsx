import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  MapPin,
  CreditCard,
  Truck,
  ShieldCheck,
  ArrowLeft,
  CheckCircle,
  TicketPercent,
  X,
  Receipt,
  Plus,
  Home,
  Briefcase,
  Edit3,
  LoaderCircle,
} from "lucide-react";

import { useCart } from "../context/CartContext";
import { getAddresses, getProfile, addAddress } from "../api/accountApi";
import { createOrder, validateCoupon } from "../api/orderApi";

const SETTINGS_KEY = "snapmart-settings";

const defaultSettings = {
  currency: "INR",
  currencySymbol: "₹",
  estimatedDelivery: "5",
};

const initialAddressForm = {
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

const getStoreSettings = () => {
  try {
    const savedSettings = localStorage.getItem(SETTINGS_KEY);

    if (!savedSettings) return defaultSettings;

    return {
      ...defaultSettings,
      ...JSON.parse(savedSettings),
    };
  } catch (error) {
    console.error("Error loading store settings:", error);
    return defaultSettings;
  }
};

const formatPrice = (amount, symbol = "₹") => {
  return `${symbol}${Number(amount || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const getErrorMessage = (error) => {
  const data = error.response?.data;

  if (typeof data?.detail === "string") {
    return data.detail;
  }

  if (typeof data?.message === "string") {
    return data.message;
  }

  if (typeof data?.error === "string") {
    return data.error;
  }

  if (data && typeof data === "object") {
    for (const value of Object.values(data)) {
      if (typeof value === "string") return value;

      if (Array.isArray(value) && value.length > 0) {
        return String(value[0]);
      }
    }
  }

  return error.message || "Something went wrong. Please try again.";
};

const Checkout = () => {
  const navigate = useNavigate();

  const { cartItems, cartTotal, clearCart } = useCart();

  const [storeSettings, setStoreSettings] = useState(getStoreSettings);

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");

  const [addressLoading, setAddressLoading] = useState(true);
  const [addressError, setAddressError] = useState("");

  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addressSaving, setAddressSaving] = useState(false);
  const [addressMessage, setAddressMessage] = useState("");

  const [addressForm, setAddressForm] = useState(initialAddressForm);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });

  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [orderSubmitting, setOrderSubmitting] = useState(false);
  const [orderError, setOrderError] = useState("");

  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState("");
  const [couponMessage, setCouponMessage] = useState("");

  const currencySymbol = storeSettings.currencySymbol || "₹";

  const estimatedDelivery = Math.max(
    1,
    Number(storeSettings.estimatedDelivery) || 5,
  );

  const estimatedSubtotal = Number(cartTotal || 0);

  const subtotal = appliedCoupon
    ? Number(appliedCoupon.subtotal)
    : estimatedSubtotal;

  const deliveryCharge = appliedCoupon
    ? Number(appliedCoupon.shipping_charge)
    : estimatedSubtotal >= 999
      ? 0
      : 99;

  const discount = appliedCoupon ? Number(appliedCoupon.discount) : 0;

  const taxAmount = appliedCoupon ? Number(appliedCoupon.tax_amount) : 0;

  const total = appliedCoupon
    ? Number(appliedCoupon.total_amount)
    : estimatedSubtotal + deliveryCharge;

  useEffect(() => {
    const updateSettings = () => {
      setStoreSettings(getStoreSettings());
    };

    window.addEventListener("snapmart-data-updated", updateSettings);
    window.addEventListener("storage", updateSettings);

    return () => {
      window.removeEventListener("snapmart-data-updated", updateSettings);
      window.removeEventListener("storage", updateSettings);
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadCheckoutData = async () => {
      try {
        setAddressLoading(true);
        setAddressError("");

        const [addressResponse, profileResponse] = await Promise.all([
          getAddresses(),
          getProfile(),
        ]);

        if (!isMounted) return;

        const savedAddresses = Array.isArray(addressResponse.data)
          ? addressResponse.data
          : [];

        const profile = profileResponse.data;

        setAddresses(savedAddresses);

        setFormData((previous) => ({
          ...previous,
          email: profile.email || "",
        }));

        if (savedAddresses.length > 0) {
          const defaultAddress =
            savedAddresses.find((address) => address.is_default) ||
            savedAddresses[0];

          setSelectedAddressId(String(defaultAddress.id));

          setFormData((previous) => ({
            ...previous,
            fullName: defaultAddress.full_name || "",
            phone: defaultAddress.phone_number || "",
            address: defaultAddress.address_line || "",
            city: defaultAddress.city || "",
            state: defaultAddress.state || "",
            pincode: defaultAddress.pincode || "",
          }));
        }
      } catch (error) {
        console.error("Error loading checkout data:", error);

        if (isMounted) {
          setAddressError(getErrorMessage(error));
        }
      } finally {
        if (isMounted) {
          setAddressLoading(false);
        }
      }
    };

    loadCheckoutData();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleAddressSelect = (address) => {
    setSelectedAddressId(String(address.id));

    setFormData((previous) => ({
      ...previous,
      fullName: address.full_name || "",
      phone: address.phone_number || "",
      address: address.address_line || "",
      city: address.city || "",
      state: address.state || "",
      pincode: address.pincode || "",
    }));

    setOrderError("");
  };

  const handleAddressFormChange = (e) => {
    const { name, value, type, checked } = e.target;

    setAddressForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();

    setAddressMessage("");

    const requiredFields = [
      "full_name",
      "phone_number",
      "address_line",
      "city",
      "state",
      "pincode",
    ];

    const hasMissingField = requiredFields.some(
      (field) => !String(addressForm[field] || "").trim(),
    );

    if (hasMissingField) {
      setAddressMessage("Please fill in all required address fields.");
      return;
    }

    if (!/^[0-9]{10}$/.test(addressForm.phone_number)) {
      setAddressMessage("Please enter a valid 10-digit phone number.");
      return;
    }

    if (!/^[0-9]{6}$/.test(addressForm.pincode)) {
      setAddressMessage("Please enter a valid 6-digit PIN code.");
      return;
    }

    try {
      setAddressSaving(true);

      const response = await addAddress(addressForm);
      const newAddress = response.data;

      setAddresses((previous) => {
        const updatedAddresses = previous.map((address) => ({
          ...address,
          is_default: newAddress.is_default ? false : address.is_default,
        }));

        return [...updatedAddresses, newAddress];
      });

      handleAddressSelect(newAddress);

      setAddressForm(initialAddressForm);
      setShowAddressForm(false);
      setAddressMessage("Address added successfully!");
    } catch (error) {
      console.error("Error adding address:", error);
      setAddressMessage(getErrorMessage(error));
    } finally {
      setAddressSaving(false);
    }
  };

  const handleApplyCoupon = async () => {
    const code = couponCode.trim();

    if (!code) {
      setCouponError("Please enter a coupon code.");
      setCouponMessage("");
      return;
    }

    if (cartItems.length === 0) {
      setCouponError("Your cart is empty.");
      setCouponMessage("");
      return;
    }

    try {
      setCouponLoading(true);
      setCouponError("");
      setCouponMessage("");

      const response = await validateCoupon({
        code,
        items: cartItems.map((item) => ({
          product_id: Number(item.id),
          quantity: Number(item.quantity),
        })),
      });

      setAppliedCoupon(response);

      setCouponCode(response?.coupon?.code || code.toUpperCase());

      setCouponMessage(response?.message || "Coupon applied successfully.");
    } catch (error) {
      setAppliedCoupon(null);
      setCouponError(getErrorMessage(error));
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode("");
    setCouponError("");
    setCouponMessage("Coupon removed.");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (orderSubmitting) return;

    setOrderError("");

    if (cartItems.length === 0) {
      setOrderError("Your cart is empty.");
      return;
    }

    if (!selectedAddressId) {
      setOrderError("Please select a delivery address.");
      return;
    }

    if (!formData.email) {
      setOrderError("Customer email is missing. Please check your profile.");
      return;
    }

    const orderPayload = {
      address_id: Number(selectedAddressId),
      payment_method: paymentMethod,

      ...(appliedCoupon?.coupon?.code
        ? { coupon_code: appliedCoupon.coupon.code }
        : {}),

      items: cartItems.map((item) => ({
        product_id: Number(item.id),
        quantity: Number(item.quantity),
      })),
    };

    const invalidItems = orderPayload.items.some(
      (item) =>
        !Number.isInteger(item.product_id) ||
        item.product_id <= 0 ||
        !Number.isInteger(item.quantity) ||
        item.quantity <= 0,
    );

    if (invalidItems) {
      setOrderError(
        "Your cart contains an invalid product. Please refresh the page.",
      );
      return;
    }

    try {
      setOrderSubmitting(true);

      const response = await createOrder(orderPayload);

      const savedOrder = response?.order;

      if (!savedOrder?.order_number) {
        throw new Error("Invalid order response received from server.");
      }

      const order = {
        orderId: savedOrder.order_number,
        orderNumber: savedOrder.order_number,
        backendId: savedOrder.id,

        items: (savedOrder.items || []).map((item) => ({
          id: item.product_id,
          name: item.product_name,
          image: item.product_image,
          price: Number(item.unit_price),
          quantity: Number(item.quantity),
          lineTotal: Number(item.line_total),
        })),

        customer: {
          fullName: savedOrder.full_name,
          email: formData.email,
          phone: savedOrder.phone_number,
          address: savedOrder.address_line,
          landmark: savedOrder.landmark || "",
          city: savedOrder.city,
          state: savedOrder.state,
          pincode: savedOrder.pincode,
          addressType: savedOrder.address_type,
        },

        paymentMethod: savedOrder.payment_method,
        paymentStatus: savedOrder.payment_status,

        subtotal: Number(savedOrder.subtotal),
        deliveryCharge: Number(savedOrder.shipping_charge),
        coupon: savedOrder.coupon_code || null,
        discount: Number(savedOrder.discount),
        taxAmount: Number(savedOrder.tax_amount),
        total: Number(savedOrder.total_amount),

        currency: storeSettings.currency || "INR",
        currencySymbol,
        estimatedDelivery,

        status: savedOrder.status,
        createdAt: savedOrder.created_at,
      };

      if (savedOrder.payment_method === "online") {
        if (!response?.payment?.id) {
          throw new Error(
            "Payment information was not returned by the server.",
          );
        }

        clearCart();

        navigate("/mock-payment", {
          state: {
            order,
            payment: response.payment,
          },
        });
      } else {
        clearCart();

        navigate("/order-success", {
          state: {
            order,
            payment: response?.payment || null,
          },
        });
      }
    } catch (error) {
      console.error("Error placing order:", error);
      setOrderError(getErrorMessage(error));
    } finally {
      setOrderSubmitting(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-5 text-center">
        <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-orange-100">
          <MapPin size={35} className="text-orange-500" />
        </div>

        <h2 className="text-3xl font-bold text-gray-900">Your Cart is Empty</h2>

        <p className="mt-3 text-gray-500">
          Add some products before proceeding to checkout.
        </p>

        <Link
          to="/products"
          className="mt-6 rounded-xl bg-gray-900 px-7 py-3 font-semibold text-white transition hover:bg-orange-500"
        >
          Explore Products
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#faf8f5] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
            Checkout
          </h1>

          <p className="mt-2 text-gray-500">
            Select your delivery address and complete your order.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            <div className="space-y-7 lg:col-span-2">
              <div className="rounded-2xl border border-gray-100 bg-white p-6 sm:p-8">
                <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-100 text-orange-500">
                      <MapPin size={22} />
                    </div>

                    <div>
                      <h2 className="text-xl font-bold text-gray-900">
                        Delivery Address
                      </h2>

                      <p className="text-sm text-gray-500">
                        Select where you want your order delivered.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setShowAddressForm(!showAddressForm);
                      setAddressMessage("");
                    }}
                    className="flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
                  >
                    {showAddressForm ? <X size={17} /> : <Plus size={17} />}

                    {showAddressForm ? "Cancel" : "Add Address"}
                  </button>
                </div>

                {addressLoading ? (
                  <div className="flex items-center justify-center gap-3 py-12 text-gray-500">
                    <LoaderCircle size={22} className="animate-spin" />
                    Loading your saved addresses...
                  </div>
                ) : addressError ? (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-600">
                    {addressError}

                    <button
                      type="button"
                      onClick={() => window.location.reload()}
                      className="ml-2 font-semibold underline"
                    >
                      Retry
                    </button>
                  </div>
                ) : (
                  <>
                    {addresses.length > 0 ? (
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {addresses.map((address) => {
                          const isSelected =
                            String(address.id) === selectedAddressId;

                          return (
                            <button
                              type="button"
                              key={address.id}
                              onClick={() => handleAddressSelect(address)}
                              className={`rounded-xl border p-5 text-left transition ${
                                isSelected
                                  ? "border-orange-400 bg-orange-50 ring-2 ring-orange-100"
                                  : "border-gray-200 hover:border-orange-300"
                              }`}
                            >
                              <div className="mb-4 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  {address.address_type === "Home" ? (
                                    <Home
                                      size={19}
                                      className="text-orange-500"
                                    />
                                  ) : address.address_type === "Office" ? (
                                    <Briefcase
                                      size={19}
                                      className="text-orange-500"
                                    />
                                  ) : (
                                    <MapPin
                                      size={19}
                                      className="text-orange-500"
                                    />
                                  )}

                                  <span className="font-semibold text-gray-900">
                                    {address.address_type}
                                  </span>
                                </div>

                                {isSelected && (
                                  <CheckCircle
                                    size={20}
                                    className="text-orange-500"
                                  />
                                )}
                              </div>

                              <p className="font-semibold text-gray-900">
                                {address.full_name}
                              </p>

                              <p className="mt-2 text-sm leading-6 text-gray-500">
                                {address.address_line}
                                {address.landmark && `, ${address.landmark}`}
                                <br />
                                {address.city}, {address.state} -{" "}
                                {address.pincode}
                              </p>

                              <p className="mt-3 text-sm text-gray-600">
                                Phone: {address.phone_number}
                              </p>

                              {address.is_default && (
                                <span className="mt-3 inline-block rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                                  Default Address
                                </span>
                              )}

                              <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-orange-600">
                                <CheckCircle size={15} />
                                {isSelected ? "Selected" : "Select Address"}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="rounded-xl border border-dashed border-gray-300 px-5 py-10 text-center">
                        <MapPin size={35} className="mx-auto text-gray-400" />

                        <h3 className="mt-4 font-semibold text-gray-900">
                          No saved addresses found
                        </h3>

                        <p className="mt-2 text-sm text-gray-500">
                          Add a delivery address to continue.
                        </p>

                        <button
                          type="button"
                          onClick={() => setShowAddressForm(true)}
                          className="mt-5 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600"
                        >
                          Add Your First Address
                        </button>
                      </div>
                    )}
                  </>
                )}

                {showAddressForm && (
                  <div className="mt-7 rounded-xl border border-orange-100 bg-orange-50/40 p-5 sm:p-6">
                    <h3 className="mb-5 text-lg font-bold text-gray-900">
                      Add New Address
                    </h3>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                          Full Name
                        </label>

                        <input
                          type="text"
                          name="full_name"
                          value={addressForm.full_name}
                          onChange={handleAddressFormChange}
                          required
                          placeholder="Enter full name"
                          className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-orange-400"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                          Phone Number
                        </label>

                        <input
                          type="tel"
                          name="phone_number"
                          value={addressForm.phone_number}
                          onChange={handleAddressFormChange}
                          required
                          pattern="[0-9]{10}"
                          maxLength={10}
                          placeholder="10 digit mobile number"
                          className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-orange-400"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                          Address Type
                        </label>

                        <select
                          name="address_type"
                          value={addressForm.address_type}
                          onChange={handleAddressFormChange}
                          className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-orange-400"
                        >
                          <option value="Home">Home</option>
                          <option value="Office">Office</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                          Complete Address
                        </label>

                        <textarea
                          name="address_line"
                          value={addressForm.address_line}
                          onChange={handleAddressFormChange}
                          required
                          rows="3"
                          placeholder="House number, street, area..."
                          className="w-full resize-none rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-orange-400"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                          Landmark (Optional)
                        </label>

                        <input
                          type="text"
                          name="landmark"
                          value={addressForm.landmark}
                          onChange={handleAddressFormChange}
                          placeholder="Nearby landmark"
                          className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-orange-400"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                          City
                        </label>

                        <input
                          type="text"
                          name="city"
                          value={addressForm.city}
                          onChange={handleAddressFormChange}
                          required
                          placeholder="Enter city"
                          className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-orange-400"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                          State
                        </label>

                        <input
                          type="text"
                          name="state"
                          value={addressForm.state}
                          onChange={handleAddressFormChange}
                          required
                          placeholder="Enter state"
                          className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-orange-400"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                          PIN Code
                        </label>

                        <input
                          type="text"
                          name="pincode"
                          value={addressForm.pincode}
                          onChange={handleAddressFormChange}
                          required
                          pattern="[0-9]{6}"
                          maxLength={6}
                          placeholder="6 digit PIN code"
                          className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-orange-400"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="flex items-center gap-3 text-sm text-gray-700">
                          <input
                            type="checkbox"
                            name="is_default"
                            checked={addressForm.is_default}
                            onChange={handleAddressFormChange}
                            className="h-4 w-4 accent-orange-500"
                          />
                          Make this my default address
                        </label>
                      </div>
                    </div>

                    {addressMessage && (
                      <p className="mt-4 text-sm font-medium text-red-600">
                        {addressMessage}
                      </p>
                    )}

                    <button
                      type="button"
                      onClick={handleAddAddress}
                      disabled={addressSaving}
                      className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gray-900 py-3 font-semibold text-white transition hover:bg-orange-500 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {addressSaving && (
                        <LoaderCircle size={18} className="animate-spin" />
                      )}
                      Save Address
                    </button>
                  </div>
                )}

                {addressMessage && !showAddressForm && (
                  <p className="mt-4 text-sm font-medium text-green-600">
                    {addressMessage}
                  </p>
                )}

                <div className="mt-5">
                  <Link
                    to="/addresses"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-orange-500 hover:text-orange-600"
                  >
                    <Edit3 size={16} />
                    Manage My Addresses
                  </Link>
                </div>
              </div>

              <div className="rounded-2xl border border-gray-100 bg-white p-6 sm:p-8">
                <h2 className="mb-5 text-xl font-bold text-gray-900">
                  Contact Information
                </h2>

                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Email Address
                </label>

                <input
                  type="email"
                  value={formData.email}
                  readOnly
                  required
                  placeholder="Your registered email"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-600 outline-none"
                />

                <p className="mt-2 text-xs text-gray-500">
                  Your registered email address will be used for order
                  communication.
                </p>
              </div>

              <div className="rounded-2xl border border-gray-100 bg-white p-6 sm:p-8">
                <div className="mb-7 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-100 text-orange-500">
                    <CreditCard size={22} />
                  </div>

                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      Payment Method
                    </h2>

                    <p className="text-sm text-gray-500">
                      Choose how you want to pay.
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <label
                    className={`flex cursor-pointer items-center gap-4 rounded-xl border p-4 transition ${
                      paymentMethod === "cod"
                        ? "border-orange-400 bg-orange-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value="cod"
                      checked={paymentMethod === "cod"}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="accent-orange-500"
                    />

                    <Truck size={22} className="text-gray-600" />

                    <div>
                      <p className="font-semibold text-gray-900">
                        Cash on Delivery
                      </p>

                      <p className="text-sm text-gray-500">
                        Pay when your order arrives.
                      </p>
                    </div>
                  </label>

                  <label
                    className={`flex cursor-pointer items-center gap-4 rounded-xl border p-4 transition ${
                      paymentMethod === "online"
                        ? "border-orange-400 bg-orange-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value="online"
                      checked={paymentMethod === "online"}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="accent-orange-500"
                    />

                    <CreditCard size={22} className="text-gray-600" />

                    <div>
                      <p className="font-semibold text-gray-900">
                        Online Payment
                      </p>

                      <p className="text-sm text-gray-500">
                        UPI, Debit Card, Credit Card and more.
                      </p>
                    </div>
                  </label>

                  {paymentMethod === "online" && (
                    <p className="rounded-lg border border-orange-200 bg-orange-50 p-3 text-sm text-orange-700">
                      Demo Payment — No Real Money Involved. You will be taken
                      to a simulated payment screen where you can test a
                      successful or failed payment.
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="lg:col-span-1">
              <div className="sticky top-28 rounded-2xl border border-gray-100 bg-white p-6">
                <h2 className="mb-6 text-xl font-bold text-gray-900">
                  Order Summary
                </h2>

                <div className="space-y-5 border-b border-gray-100 pb-6">
                  {cartItems.map((item) => (
                    <div key={item.id} className="flex justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-gray-800">
                          {item.name}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          Quantity: {item.quantity}
                        </p>
                      </div>

                      <p className="whitespace-nowrap text-sm font-semibold text-gray-900">
                        {formatPrice(
                          item.price * item.quantity,
                          currencySymbol,
                        )}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="border-b border-gray-100 py-6">
                  <div className="mb-3 flex items-center gap-2">
                    <TicketPercent size={20} className="text-orange-500" />
                    <h3 className="font-semibold text-gray-900">
                      Apply Coupon
                    </h3>
                  </div>

                  {appliedCoupon ? (
                    <div className="rounded-xl border border-green-200 bg-green-50 p-3">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-semibold text-green-700">
                            {appliedCoupon.coupon?.code || couponCode}
                          </p>

                          <p className="mt-1 text-xs text-green-600">
                            {couponMessage || "Coupon applied successfully."}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={handleRemoveCoupon}
                          className="text-sm font-semibold text-red-600 hover:text-red-700"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={couponCode}
                        onChange={(e) => {
                          setCouponCode(e.target.value.toUpperCase());
                          setCouponError("");
                          setCouponMessage("");
                        }}
                        placeholder="Enter coupon code"
                        className="min-w-0 flex-1 rounded-xl border border-gray-200 px-3 py-2.5 text-sm uppercase outline-none transition focus:border-orange-400"
                      />

                      <button
                        type="button"
                        onClick={handleApplyCoupon}
                        disabled={couponLoading || !couponCode.trim()}
                        className="rounded-xl bg-gray-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-500 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {couponLoading ? "Applying..." : "Apply"}
                      </button>
                    </div>
                  )}

                  {couponError && (
                    <p className="mt-2 text-xs text-red-600">{couponError}</p>
                  )}

                  {couponMessage && !appliedCoupon && !couponError && (
                    <p className="mt-2 text-xs text-green-600">
                      {couponMessage}
                    </p>
                  )}
                </div>

                <div className="space-y-4 border-b border-gray-100 py-6">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>

                    <span className="font-semibold text-gray-900">
                      {formatPrice(subtotal, currencySymbol)}
                    </span>
                  </div>

                  {discount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Coupon Discount</span>

                      <span className="font-semibold">
                        -{formatPrice(discount, currencySymbol)}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between text-gray-600">
                    <span>Delivery</span>

                    <span
                      className={`font-semibold ${
                        deliveryCharge === 0
                          ? "text-green-600"
                          : "text-gray-900"
                      }`}
                    >
                      {deliveryCharge === 0
                        ? "FREE"
                        : formatPrice(deliveryCharge, currencySymbol)}
                    </span>
                  </div>

                  <div className="flex justify-between text-gray-600">
                    <span className="flex items-center gap-2">
                      <Receipt size={16} />
                      Tax
                    </span>

                    <span className="font-semibold text-gray-900">
                      {formatPrice(taxAmount, currencySymbol)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between py-6">
                  <span className="font-bold text-gray-900">Total Amount</span>

                  <span className="text-2xl font-bold text-orange-500">
                    {formatPrice(total, currencySymbol)}
                  </span>
                </div>

                {orderError && (
                  <p className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                    {orderError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={
                    addressLoading ||
                    addresses.length === 0 ||
                    !selectedAddressId ||
                    orderSubmitting
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 py-3.5 font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {orderSubmitting && (
                    <LoaderCircle size={18} className="animate-spin" />
                  )}

                  {orderSubmitting ? "Placing Order..." : "Place Order"}
                </button>

                <div className="mt-5 flex items-center justify-center gap-2 text-xs text-gray-500">
                  <ShieldCheck size={17} className="text-green-600" />
                  Safe and Secure Checkout
                </div>

                <Link
                  to="/cart"
                  className="mt-6 flex items-center justify-center gap-2 text-sm text-gray-500 hover:text-orange-500"
                >
                  <ArrowLeft size={16} />
                  Back to Cart
                </Link>
              </div>
            </div>
          </div>
        </form>

        <div className="mt-8 flex items-center gap-3 rounded-xl border border-orange-100 bg-orange-50 p-4">
          <CheckCircle size={20} className="shrink-0 text-orange-500" />

          <p className="text-sm text-gray-600">
            Estimated delivery: <strong>{estimatedDelivery} days</strong>. Your
            order will be saved securely to your account after the server
            confirms it.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
