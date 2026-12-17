import { useState, useEffect, useRef } from "react";
import { getProfile, updateProfile } from "../api/accountApi";
import { Link } from "react-router-dom";

import {
  User,
  Mail,
  Phone,
  MapPin,
  Camera,
  Edit3,
  Save,
  X,
  Package,
  Heart,
  ShoppingBag,
  ShieldCheck,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

const initialUser = {
  fullName: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  profileImage: null,
};

const Profile = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [user, setUser] = useState(initialUser);
  const [formData, setFormData] = useState(initialUser);

  const [imagePreview, setImagePreview] = useState(null);
  const [message, setMessage] = useState({
    type: "",
    text: "",
  });

  const fileInputRef = useRef(null);

  // Fetch profile from backend
  const fetchProfile = async () => {
    try {
      const response = await getProfile();
      const profile = response.data;

      const userData = {
        fullName:
          `${profile.first_name || ""} ${profile.last_name || ""}`.trim(),
        email: profile.email || "",
        phone: profile.phone_number || "",
        address: "",
        city: "",
        state: "",
        pincode: "",
        profileImage: profile.profile_image || null,
      };

      setUser(userData);
      setFormData(userData);

      return true;
    } catch (error) {
      console.error(
        "Profile Fetch Error:",
        error.response?.data || error.message,
      );

      return false;
    }
  };

  useEffect(() => {
    const loadProfile = async () => {
      setIsLoading(true);

      const success = await fetchProfile();

      if (!success) {
        setMessage({
          type: "error",
          text: "Unable to load profile. Please try again.",
        });
      }

      setIsLoading(false);
    };

    loadProfile();

    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle profile image selection
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage({
        type: "error",
        text: "Please select a valid image file.",
      });

      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage({
        type: "error",
        text: "Image size should not exceed 5 MB.",
      });

      e.target.value = "";
      return;
    }

    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    const previewURL = URL.createObjectURL(file);

    setImagePreview(previewURL);

    setFormData((prev) => ({
      ...prev,
      profileImage: file,
    }));

    setIsEditing(true);

    setMessage({
      type: "",
      text: "",
    });
  };

  // Save profile changes
  const handleSave = async (e) => {
    e.preventDefault();

    if (isSaving) return;

    setMessage({
      type: "",
      text: "",
    });

    const fullName = formData.fullName.trim();

    if (!fullName) {
      setMessage({
        type: "error",
        text: "Full name is required.",
      });
      return;
    }

    if (formData.phone && !/^[0-9]{10}$/.test(formData.phone)) {
      setMessage({
        type: "error",
        text: "Phone number must contain exactly 10 digits.",
      });
      return;
    }

    try {
      setIsSaving(true);

      console.log("Profile update started");

      const nameParts = fullName.split(/\s+/);

      const profileData = new FormData();

      profileData.append("first_name", nameParts[0] || "");
      profileData.append("last_name", nameParts.slice(1).join(" "));
      profileData.append("phone_number", formData.phone || "");

      if (formData.profileImage instanceof File) {
        profileData.append("profile_image", formData.profileImage);
      }

      console.log("Sending profile PATCH request");

      await updateProfile(profileData);

      // Fetch updated data from backend
      const success = await fetchProfile();

      if (!success) {
        throw new Error(
          "Profile was submitted, but updated data could not be loaded.",
        );
      }

      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }

      setImagePreview(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      setIsEditing(false);

      setMessage({
        type: "success",
        text: "Profile updated successfully!",
      });
    } catch (error) {
      console.error(
        "Profile Update Error:",
        error.response?.data || error.message,
      );

      const errorData = error.response?.data;

      let errorMessage = error.message || "Unable to update profile.";

      if (errorData && typeof errorData === "object") {
        errorMessage = Object.entries(errorData)
          .map(([field, messages]) => {
            const text = Array.isArray(messages)
              ? messages.join(", ")
              : String(messages);

            return `${field}: ${text}`;
          })
          .join(" | ");
      }

      setMessage({
        type: "error",
        text: errorMessage,
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Cancel editing
  const handleCancel = () => {
    setFormData(user);

    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setImagePreview(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    setIsEditing(false);

    setMessage({
      type: "",
      text: "",
    });
  };

  // Enable editing
  const handleEdit = () => {
    setFormData(user);
    setIsEditing(true);

    setMessage({
      type: "",
      text: "",
    });
  };

  const API_ORIGIN = import.meta.env.PROD
    ? "https://snapmart-api-idsa.onrender.com"
    : "http://127.0.0.1:8000";

  const profileImageSrc = (() => {
    if (imagePreview) return imagePreview;
    if (!user.profileImage) return null;

    const imagePath = user.profileImage.replace(
      /^http:\/\/127\.0\.0\.1:8000/,
      "",
    );

    if (imagePath.startsWith("http")) return imagePath;

    return `${API_ORIGIN}${imagePath}`;
  })();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#faf8f5]">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-orange-200 border-t-orange-500" />

          <p className="text-sm font-medium text-gray-500">
            Loading your profile...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#faf8f5] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
            My Profile
          </h1>

          <p className="mt-2 text-gray-500">
            Manage your personal information and account settings.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Profile Card */}

          <div className="space-y-6 lg:col-span-1">
            <div className="rounded-2xl border border-gray-100 bg-white p-7 text-center">
              <div className="relative mx-auto mb-5 h-28 w-28">
                <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-orange-100 text-orange-500">
                  {profileImageSrc ? (
                    <img
                      src={profileImageSrc}
                      alt="Profile"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User size={55} />
                  )}
                </div>

                <label
                  htmlFor="profileImage"
                  className="absolute bottom-0 right-0 cursor-pointer rounded-full border-4 border-white bg-orange-500 p-2 text-white transition hover:bg-orange-600"
                >
                  <Camera size={16} />
                </label>

                <input
                  ref={fileInputRef}
                  type="file"
                  id="profileImage"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </div>

              <h2 className="text-xl font-bold text-gray-900">
                {user.fullName}
              </h2>

              <p className="mt-1 text-sm text-gray-500">{user.email}</p>

              <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-green-50 px-4 py-2 text-xs font-semibold text-green-600">
                <ShieldCheck size={15} />
                Active Account
              </div>

              <div className="mt-7 space-y-4 border-t border-gray-100 pt-6 text-left">
                <Link
                  to="/my-orders"
                  className="flex items-center gap-3 text-gray-600 transition hover:text-orange-500"
                >
                  <Package size={19} />
                  <span className="text-sm font-medium">My Orders</span>
                </Link>

                <Link
                  to="/wishlist"
                  className="flex items-center gap-3 text-gray-600 transition hover:text-orange-500"
                >
                  <Heart size={19} />
                  <span className="text-sm font-medium">My Wishlist</span>
                </Link>

                <Link
                  to="/cart"
                  className="flex items-center gap-3 text-gray-600 transition hover:text-orange-500"
                >
                  <ShoppingBag size={19} />
                  <span className="text-sm font-medium">My Cart</span>
                </Link>

                <Link
                  to="/addresses"
                  className="flex items-center gap-3 text-gray-600 transition hover:text-orange-500"
                >
                  <MapPin size={19} />
                  <span className="text-sm font-medium">My Addresses</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Personal Information */}

          <div className="lg:col-span-2">
            <div className="rounded-2xl border border-gray-100 bg-white p-6 sm:p-8">
              <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Personal Information
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Update your personal details.
                  </p>
                </div>

                {!isEditing && (
                  <button
                    type="button"
                    onClick={handleEdit}
                    className="flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 font-semibold text-white transition hover:bg-orange-600"
                  >
                    <Edit3 size={17} />
                    Edit Profile
                  </button>
                )}
              </div>

              {/* Success and error messages */}

              {message.text && (
                <div
                  className={`mb-6 flex items-start gap-3 rounded-xl p-4 text-sm ${
                    message.type === "success"
                      ? "border border-green-200 bg-green-50 text-green-700"
                      : "border border-red-200 bg-red-50 text-red-700"
                  }`}
                >
                  {message.type === "success" ? (
                    <CheckCircle size={19} className="shrink-0" />
                  ) : (
                    <AlertCircle size={19} className="shrink-0" />
                  )}

                  <p className="wrap-break-word">{message.text}</p>
                </div>
              )}

              <form onSubmit={handleSave} noValidate>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  {/* Full Name */}

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Full Name
                    </label>

                    <div className="relative">
                      <User
                        size={18}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                      />

                      <input
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleChange}
                        disabled={!isEditing || isSaving}
                        className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 outline-none focus:border-orange-400 disabled:bg-gray-50 disabled:text-gray-500"
                      />
                    </div>
                  </div>

                  {/* Email */}

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Email Address
                    </label>

                    <div className="relative">
                      <Mail
                        size={18}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                      />

                      <input
                        type="email"
                        value={user.email}
                        disabled
                        className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-gray-500 outline-none"
                      />
                    </div>

                    <p className="mt-1 text-xs text-gray-400">
                      Email cannot be changed here.
                    </p>
                  </div>

                  {/* Phone Number */}

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Phone Number
                    </label>

                    <div className="relative">
                      <Phone
                        size={18}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                      />

                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        disabled={!isEditing || isSaving}
                        maxLength={10}
                        className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 outline-none focus:border-orange-400 disabled:bg-gray-50 disabled:text-gray-500"
                      />
                    </div>
                  </div>

                  {/* Address */}

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Address
                    </label>

                    <div className="relative">
                      <MapPin
                        size={18}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                      />

                      <input
                        type="text"
                        value={user.address}
                        disabled
                        placeholder="Not available"
                        className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-gray-500 outline-none"
                      />
                    </div>
                  </div>

                  {/* City */}

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      City
                    </label>

                    <input
                      type="text"
                      value={user.city}
                      disabled
                      placeholder="Not available"
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-500 outline-none"
                    />
                  </div>

                  {/* State */}

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      State
                    </label>

                    <input
                      type="text"
                      value={user.state}
                      disabled
                      placeholder="Not available"
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-500 outline-none"
                    />
                  </div>

                  {/* PIN Code */}

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      PIN Code
                    </label>

                    <input
                      type="text"
                      value={user.pincode}
                      disabled
                      placeholder="Not available"
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-500 outline-none"
                    />
                  </div>
                </div>

                {isEditing && (
                  <div className="mt-8 flex flex-col gap-3 border-t border-gray-100 pt-6 sm:flex-row">
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-7 py-3 font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isSaving ? (
                        <>
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save size={18} />
                          Save Changes
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleCancel}
                      disabled={isSaving}
                      className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-7 py-3 font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-60"
                    >
                      <X size={18} />
                      Cancel
                    </button>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
