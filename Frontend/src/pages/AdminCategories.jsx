import { useEffect, useState } from "react";

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Tag,
  Shirt,
  Laptop,
  Watch,
  Footprints,
  Package,
} from "lucide-react";

import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../api/categoryApi";

const iconOptions = [
  { name: "Laptop", icon: Laptop },
  { name: "Shirt", icon: Shirt },
  { name: "Footprints", icon: Footprints },
  { name: "Watch", icon: Watch },
  { name: "Package", icon: Package },
];

const defaultCategoryDetails = {
  electronics: {
    description: "Electronic gadgets and accessories",
    icon: "Laptop",
    color: "bg-blue-100 text-blue-600",
  },
  fashion: {
    description: "Clothing and fashion essentials",
    icon: "Shirt",
    color: "bg-pink-100 text-pink-600",
  },
  shoes: {
    description: "Casual and sports footwear",
    icon: "Footprints",
    color: "bg-orange-100 text-orange-600",
  },
  accessories: {
    description: "Watches, bags and other accessories",
    icon: "Watch",
    color: "bg-purple-100 text-purple-600",
  },
};

const defaultColor = "bg-gray-100 text-gray-600";

const getCategoryKey = (name) => name.trim().toLowerCase();

const getApiError = (error) => {
  const data = error.response?.data;

  if (!data) {
    return "Something went wrong. Please try again.";
  }

  if (typeof data === "string") {
    return data;
  }

  if (data.error) {
    return data.error;
  }

  const firstError = Object.values(data)[0];

  if (Array.isArray(firstError)) {
    return firstError[0];
  }

  if (typeof firstError === "string") {
    return firstError;
  }

  return "Unable to complete your request.";
};

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);

  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);

  const [editingCategory, setEditingCategory] = useState(null);

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    icon: "Package",
  });

  // Load categories from backend
  const fetchCategories = async () => {
    try {
      setError("");

      const data = await getCategories();

      const categoryList = Array.isArray(data) ? data : data.results || [];

      const formattedCategories = categoryList.map((category) => {
        const defaults =
          defaultCategoryDetails[getCategoryKey(category.name)] || {};

        return {
          ...category,
          icon: category.icon || defaults.icon || "Package",
          color: category.color || defaults.color || defaultColor,
          products_count: Number(category.products_count || 0),
        };
      });

      setCategories(formattedCategories);
    } catch (err) {
      console.error("Error loading categories:", err);
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Calculate product count
  const getProductCount = (category) => {
    return Number(category.products_count || 0);
  };

  // Search categories
  const filteredCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(search.toLowerCase()),
  );

  // Open add modal
  const openAddModal = () => {
    setEditingCategory(null);

    setFormData({
      name: "",
      description: "",
      icon: "Package",
    });

    setError("");
    setModalOpen(true);
  };

  // Open edit modal
  const openEditModal = (category) => {
    setEditingCategory(category);

    setFormData({
      name: category.name,
      description: category.description || "",
      icon: category.icon || "Package",
    });

    setError("");
    setModalOpen(true);
  };

  // Handle form input
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Add or update category
  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmedName = formData.name.trim();

    if (!trimmedName) {
      setError("Please enter category name.");
      return;
    }

    const alreadyExists = categories.some(
      (category) =>
        getCategoryKey(category.name) === getCategoryKey(trimmedName) &&
        category.id !== editingCategory?.id,
    );

    if (alreadyExists) {
      setError("This category already exists.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const defaults =
        defaultCategoryDetails[getCategoryKey(trimmedName)] || {};

      const categoryData = {
        name: trimmedName,
        description: formData.description.trim(),
        icon: formData.icon,
        color: editingCategory?.color || defaults.color || defaultColor,
      };

      if (editingCategory) {
        await updateCategory(editingCategory.id, categoryData);
      } else {
        await createCategory(categoryData);
      }

      setModalOpen(false);

      await fetchCategories();
    } catch (err) {
      console.error("Error saving category:", err);
      setError(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  // Delete category
  const handleDelete = async (category) => {
    const productCount = getProductCount(category);

    if (productCount > 0) {
      alert(
        `This category contains ${productCount} product(s). Move those products to another category before deleting it.`,
      );

      return;
    }

    const confirmDelete = window.confirm(
      `Are you sure you want to delete "${category.name}"?`,
    );

    if (!confirmDelete) return;

    try {
      setError("");

      await deleteCategory(category.id);

      await fetchCategories();
    } catch (err) {
      console.error("Error deleting category:", err);
      alert(getApiError(err));
    }
  };

  // Get category icon
  const getIcon = (iconName) => {
    const selectedIcon = iconOptions.find((item) => item.name === iconName);

    const Icon = selectedIcon?.icon || Tag;

    return <Icon size={25} />;
  };

  // Total products across categories
  const totalProducts = categories.reduce(
    (total, category) => total + getProductCount(category),
    0,
  );

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 md:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-1 text-sm font-medium text-orange-600">
            Store Management
          </p>

          <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
            Categories
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Organize and manage your store categories.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 rounded-lg bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600"
        >
          <Plus size={19} />
          Add Category
        </button>
      </div>

      {/* Statistics */}
      <div className="mb-7 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Total Categories</p>

            <Tag className="text-orange-500" size={23} />
          </div>

          <h2 className="mt-2 text-2xl font-bold text-gray-900">
            {categories.length}
          </h2>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Products in Categories</p>

            <Package className="text-blue-500" size={23} />
          </div>

          <h2 className="mt-2 text-2xl font-bold text-gray-900">
            {totalProducts}
          </h2>
        </div>
      </div>

      {/* Search */}
      <div className="mb-6 rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="relative max-w-md">
          <Search
            size={19}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            placeholder="Search categories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-orange-500"
          />
        </div>
      </div>

      {/* Loading */}
      {loading ? (
        <div className="rounded-xl border border-gray-100 bg-white py-16 text-center">
          <p className="text-sm text-gray-500">Loading categories...</p>
        </div>
      ) : error && categories.length === 0 ? (
        <div className="rounded-xl border border-red-100 bg-white py-16 text-center">
          <p className="font-semibold text-red-600">
            Unable to load categories
          </p>

          <p className="mt-2 text-sm text-gray-500">{error}</p>

          <button
            onClick={fetchCategories}
            className="mt-4 rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600"
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          {/* Category Cards */}
          {filteredCategories.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filteredCategories.map((category) => {
                const productCount = getProductCount(category);

                return (
                  <div
                    key={category.id}
                    className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                  >
                    <div className="mb-5 flex items-start justify-between">
                      <div
                        className={`rounded-xl p-4 ${category.color || defaultColor}`}
                      >
                        {getIcon(category.icon)}
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => openEditModal(category)}
                          className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                          title="Edit Category"
                        >
                          <Pencil size={18} />
                        </button>

                        <button
                          onClick={() => handleDelete(category)}
                          className="rounded-lg p-2 text-red-500 transition hover:bg-red-50"
                          title="Delete Category"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>

                    <h2 className="text-lg font-bold text-gray-900">
                      {category.name}
                    </h2>

                    <p className="mt-2 min-h-10 text-sm leading-5 text-gray-500">
                      {category.description}
                    </p>

                    <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
                      <span className="text-sm text-gray-500">
                        Total Products
                      </span>

                      <span className="rounded-full bg-orange-50 px-3 py-1 text-sm font-bold text-orange-600">
                        {productCount}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-gray-100 bg-white py-16 text-center">
              <Tag size={38} className="mx-auto mb-3 text-gray-300" />

              <h3 className="font-semibold text-gray-700">
                No Categories Found
              </h3>

              <p className="mt-1 text-sm text-gray-400">
                Try searching with another category name.
              </p>
            </div>
          )}
        </>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {editingCategory ? "Edit Category" : "Add New Category"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Enter category details below.
                </p>
              </div>

              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-5">
              {error && (
                <div className="rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Category Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter category name"
                  required
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Description
                </label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Write category description..."
                  rows="3"
                  className="w-full resize-none rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Category Icon
                </label>

                <select
                  name="icon"
                  value={formData.icon}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-orange-500"
                >
                  {iconOptions.map((item) => (
                    <option key={item.name} value={item.name}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                  className="rounded-lg border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingCategory
                      ? "Update Category"
                      : "Save Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCategories;
