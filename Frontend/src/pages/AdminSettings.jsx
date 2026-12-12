import { useEffect, useState } from "react";

import {
  Store,
  Mail,
  Phone,
  MapPin,
  Truck,
  Receipt,
  Save,
  CheckCircle,
  Globe,
  IndianRupee,
} from "lucide-react";

import { getStoreSettings, updateStoreSettings } from "../api/storeApi";

const SETTINGS_KEY = "snapmart-settings";

const currencySymbols = {
  INR: "₹",
  USD: "$",
  EUR: "€",
};

const initialSettings = {
  storeName: "SnapMart",
  storeEmail: "support@snapmart.com",
  storePhone: "9876543210",
  storeAddress: "Sector 45, Gurgaon, Haryana",
  currency: "INR",
  currencySymbol: "₹",
  freeShippingLimit: "999",
  shippingCharge: "99",
  estimatedDelivery: "5",
  taxRate: "0",
  storeStatus: "Open",
  maintenanceMessage: "We will be back soon!",
};

const mapBackendToFrontend = (data) => ({
  storeName: data.store_name || "",
  storeEmail: data.store_email || "",
  storePhone: data.store_phone || "",
  storeAddress: data.store_address || "",
  currency: data.currency || "INR",
  currencySymbol: currencySymbols[data.currency] || "₹",
  freeShippingLimit: String(data.free_shipping_minimum ?? 999),
  shippingCharge: String(data.default_shipping_charge ?? 99),
  estimatedDelivery: String(data.estimated_delivery_days ?? 5),
  taxRate: String(data.tax_percentage ?? 0),
  storeStatus: data.maintenance_mode ? "Maintenance" : "Open",
  maintenanceMessage: data.maintenance_message || "We will be back soon!",
});

const mapFrontendToBackend = (settings) => ({
  store_name: settings.storeName.trim(),
  store_email: settings.storeEmail.trim(),
  store_phone: settings.storePhone.trim(),
  store_address: settings.storeAddress.trim(),
  currency: settings.currency,
  free_shipping_minimum: settings.freeShippingLimit,
  default_shipping_charge: settings.shippingCharge,
  estimated_delivery_days: Number(settings.estimatedDelivery),
  tax_percentage: settings.taxRate,
  maintenance_mode: settings.storeStatus === "Maintenance",
  maintenance_message: settings.maintenanceMessage.trim(),
});

function AdminSettings() {
  const [settings, setSettings] = useState(initialSettings);

  const [activeTab, setActiveTab] = useState("store");

  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Load settings from backend
  useEffect(() => {
    const loadSettings = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getStoreSettings();

        const formattedSettings = mapBackendToFrontend(data);

        setSettings(formattedSettings);

        // Keep compatibility with existing frontend components
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(formattedSettings));

        window.dispatchEvent(new Event("snapmart-data-updated"));
      } catch (error) {
        console.error("Error loading store settings:", error);

        setError(
          error.response?.data?.detail ||
            "Unable to load store settings. Please check your backend connection.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadSettings();
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setSettings((prev) => ({
      ...prev,
      [name]: value,

      ...(name === "currency" && {
        currencySymbol: currencySymbols[value] || "₹",
      }),
    }));

    setSaved(false);
    setError("");
  };

  // Validate and save settings
  const handleSave = async (e) => {
    e.preventDefault();

    if (
      !settings.storeName.trim() ||
      !settings.storeEmail.trim() ||
      !settings.storePhone.trim()
    ) {
      setError("Please fill all required store information.");
      return;
    }

    const shippingCharge = Number(settings.shippingCharge);
    const freeShippingLimit = Number(settings.freeShippingLimit);
    const estimatedDelivery = Number(settings.estimatedDelivery);
    const taxRate = Number(settings.taxRate);

    if (
      !Number.isFinite(shippingCharge) ||
      !Number.isFinite(freeShippingLimit) ||
      !Number.isFinite(estimatedDelivery) ||
      !Number.isFinite(taxRate) ||
      shippingCharge < 0 ||
      freeShippingLimit < 0 ||
      estimatedDelivery < 1 ||
      taxRate < 0 ||
      taxRate > 100
    ) {
      setError("Please enter valid shipping and tax values.");
      return;
    }

    try {
      setSaving(true);
      setSaved(false);
      setError("");

      const payload = mapFrontendToBackend(settings);

      const response = await updateStoreSettings(payload);

      const updatedSettings = mapBackendToFrontend(response.settings);

      setSettings(updatedSettings);

      // Maintain compatibility with existing components
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(updatedSettings));

      window.dispatchEvent(new Event("snapmart-data-updated"));

      setSaved(true);
    } catch (error) {
      console.error("Error saving store settings:", error);

      const errorData = error.response?.data;

      if (errorData && typeof errorData === "object") {
        const firstError = Object.values(errorData)
          .flat()
          .find((value) => typeof value === "string");

        setError(firstError || "Unable to save settings. Please try again.");
      } else {
        setError(
          "Unable to save settings. Please check your connection and try again.",
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    {
      id: "store",
      label: "Store Information",
      icon: Store,
    },
    {
      id: "shipping",
      label: "Shipping",
      icon: Truck,
    },
    {
      id: "tax",
      label: "Tax Settings",
      icon: Receipt,
    },
  ];

  const inputClass =
    "w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition";

  const labelClass = "block text-sm font-semibold text-gray-700 mb-2";

  if (loading) {
    return (
      <div className="flex min-h-80 items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-orange-100 border-t-orange-500" />

          <p className="mt-4 text-sm font-medium text-gray-500">
            Loading store settings...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
          Settings
        </h1>

        <p className="text-gray-500 mt-1">
          Manage your store configuration and preferences.
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Settings Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-3">
          <div className="bg-white border border-gray-100 shadow-sm rounded-2xl p-3 space-y-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left font-medium transition ${
                    activeTab === tab.id
                      ? "bg-orange-50 text-orange-600"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <Icon size={19} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-9">
          <form
            onSubmit={handleSave}
            className="bg-white border border-gray-100 shadow-sm rounded-2xl"
          >
            {/* Store Information */}
            {activeTab === "store" && (
              <div className="p-5 md:p-7 space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Store Information
                  </h2>

                  <p className="text-sm text-gray-500 mt-1">
                    Update your store's basic information.
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label className={labelClass}>Store Name</label>

                    <div className="relative">
                      <Store
                        size={18}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                      />

                      <input
                        type="text"
                        name="storeName"
                        value={settings.storeName}
                        onChange={handleChange}
                        required
                        className={`${inputClass} pl-10`}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>Store Email</label>

                    <div className="relative">
                      <Mail
                        size={18}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                      />

                      <input
                        type="email"
                        name="storeEmail"
                        value={settings.storeEmail}
                        onChange={handleChange}
                        required
                        className={`${inputClass} pl-10`}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>Contact Number</label>

                    <div className="relative">
                      <Phone
                        size={18}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                      />

                      <input
                        type="tel"
                        name="storePhone"
                        value={settings.storePhone}
                        onChange={handleChange}
                        required
                        className={`${inputClass} pl-10`}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>Currency</label>

                    <select
                      name="currency"
                      value={settings.currency}
                      onChange={handleChange}
                      className={inputClass}
                    >
                      <option value="INR">INR - Indian Rupee</option>

                      <option value="USD">USD - US Dollar</option>

                      <option value="EUR">EUR - Euro</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className={labelClass}>Store Address</label>

                    <div className="relative">
                      <MapPin
                        size={18}
                        className="absolute left-3 top-4 text-gray-400"
                      />

                      <textarea
                        name="storeAddress"
                        value={settings.storeAddress}
                        onChange={handleChange}
                        rows="3"
                        className={`${inputClass} pl-10 resize-none`}
                      />
                    </div>
                  </div>
                </div>

                {/* Store Status */}
                <div className="border-t border-gray-100 pt-6">
                  <h3 className="font-bold text-gray-900 mb-4">Store Status</h3>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gray-50 rounded-xl p-4">
                    <div>
                      <p className="font-semibold text-gray-800">
                        Online Store
                      </p>

                      <p className="text-sm text-gray-500 mt-1">
                        Configure your store's availability status.
                      </p>
                    </div>

                    <select
                      name="storeStatus"
                      value={settings.storeStatus}
                      onChange={handleChange}
                      className="px-4 py-2.5 border border-gray-200 rounded-xl outline-none focus:border-orange-400 bg-white"
                    >
                      <option value="Open">Open</option>

                      <option value="Maintenance">Maintenance</option>
                    </select>
                  </div>

                  {settings.storeStatus === "Maintenance" && (
                    <div className="mt-4">
                      <label className={labelClass}>Maintenance Message</label>

                      <textarea
                        name="maintenanceMessage"
                        value={settings.maintenanceMessage}
                        onChange={handleChange}
                        rows="3"
                        className={inputClass}
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Shipping Settings */}
            {activeTab === "shipping" && (
              <div className="p-5 md:p-7 space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Shipping Settings
                  </h2>

                  <p className="text-sm text-gray-500 mt-1">
                    Configure delivery charges and estimated delivery time.
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label className={labelClass}>
                      Free Shipping Above ({settings.currencySymbol})
                    </label>

                    <div className="relative">
                      <IndianRupee
                        size={18}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                      />

                      <input
                        type="number"
                        name="freeShippingLimit"
                        min="0"
                        step="0.01"
                        value={settings.freeShippingLimit}
                        onChange={handleChange}
                        className={`${inputClass} pl-10`}
                      />
                    </div>

                    <p className="text-xs text-gray-500 mt-2">
                      Orders above this amount get free shipping.
                    </p>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Standard Shipping Charge ({settings.currencySymbol})
                    </label>

                    <div className="relative">
                      <IndianRupee
                        size={18}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                      />

                      <input
                        type="number"
                        name="shippingCharge"
                        min="0"
                        step="0.01"
                        value={settings.shippingCharge}
                        onChange={handleChange}
                        className={`${inputClass} pl-10`}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Estimated Delivery (Days)
                    </label>

                    <div className="relative">
                      <Truck
                        size={18}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                      />

                      <input
                        type="number"
                        name="estimatedDelivery"
                        min="1"
                        value={settings.estimatedDelivery}
                        onChange={handleChange}
                        className={`${inputClass} pl-10`}
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-orange-50 border border-orange-100 rounded-xl p-4">
                  <div className="flex gap-3">
                    <Truck size={21} className="text-orange-500 shrink-0" />

                    <div>
                      <h3 className="font-semibold text-gray-800">
                        Shipping Preview
                      </h3>

                      <p className="text-sm text-gray-600 mt-1">
                        Orders below {settings.currencySymbol}
                        {Number(settings.freeShippingLimit).toLocaleString(
                          "en-IN",
                        )}{" "}
                        will have a shipping charge of {settings.currencySymbol}
                        {Number(settings.shippingCharge).toLocaleString(
                          "en-IN",
                        )}
                        .
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tax Settings */}
            {activeTab === "tax" && (
              <div className="p-5 md:p-7 space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Tax Settings
                  </h2>

                  <p className="text-sm text-gray-500 mt-1">
                    Configure the tax percentage for your store.
                  </p>
                </div>

                <div className="max-w-md">
                  <label className={labelClass}>Tax Rate (%)</label>

                  <div className="relative">
                    <Receipt
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      type="number"
                      name="taxRate"
                      min="0"
                      max="100"
                      step="0.01"
                      value={settings.taxRate}
                      onChange={handleChange}
                      className={`${inputClass} pl-10`}
                    />
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
                  <div className="flex gap-3">
                    <Globe size={21} className="text-blue-600 shrink-0" />

                    <div>
                      <h3 className="font-semibold text-gray-800">
                        Tax Information
                      </h3>

                      <p className="text-sm text-gray-600 mt-1">
                        Current configured tax rate is {settings.taxRate}%. The
                        backend uses this configured rate when calculating order
                        totals.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Save Button */}
            <div className="p-5 md:px-7 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                {saved && (
                  <p className="flex items-center gap-2 text-sm text-green-600 font-medium">
                    <CheckCircle size={17} />
                    Settings saved successfully!
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={saving}
                className="flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60 text-white px-6 py-3 rounded-xl font-semibold transition"
              >
                <Save size={18} />

                {saving ? "Saving..." : "Save Settings"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AdminSettings;
